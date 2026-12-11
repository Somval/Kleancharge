import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon, Ring } from '../ui.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../store.jsx'
import { useAdmin } from './store.jsx'
import { iso, ACTIVE, slotKey } from './data.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar } from './Admin.jsx'

const Head = ({ t, p, children }) => <div className="ph"><div><h1>{t}</h1>{p && <p>{p}</p>}</div><div className="ph-r">{children}</div></div>
const Sel = ({ v, set, opts, all }) => <select className="fsel" value={v} onChange={(e) => set(e.target.value)}>{all && <option value="">{all}</option>}{opts.map((o) => <option key={o.v ?? o} value={o.v ?? o}>{o.l ?? o}</option>)}</select>
const day = (iso_) => new Date(iso_ + 'T00:00').toLocaleDateString('en-NG', { weekday: 'short' })

function Bars({ data }) {
  const max = Math.max(...data.map((d) => d.v), 1)
  return <svg viewBox="0 0 420 190" className="chart" role="img" aria-label="Bookings per day">{[0, 1, 2, 3].map((i) => <line key={i} x1="28" x2="420" y1={20 + i * 40} y2={20 + i * 40} className="gl" />)}
    {data.map((d, i) => { const h = (d.v / max) * 120, x = 40 + i * 54; return <g key={i}><rect x={x} y={140 - h} width="34" height={h} rx="8" className={d.today ? 'bar today' : 'bar'} /><text x={x + 17} y={134 - h} className="bv">{d.v}</text><text x={x + 17} y="164" className="bl">{d.l}</text></g> })}</svg>
}
function Donut({ parts }) {
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1; let a = 0; const R = 56, C = 2 * Math.PI * R
  return <div className="donut"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r={R} className="ring-bg" />{parts.map((p) => { const len = (p.v / tot) * C, el = <circle key={p.l} cx="70" cy="70" r={R} fill="none" stroke={p.c} strokeWidth="16" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-a} transform="rotate(-90 70 70)" />; a += len; return el })}<text x="70" y="68" textAnchor="middle" className="dn">{tot}</text><text x="70" y="86" textAnchor="middle" className="ds">bookings</text></svg>
    <ul>{parts.map((p) => <li key={p.l}><i style={{ background: p.c }} />{p.l}<b>{p.v}</b></li>)}</ul></div>
}

export function Overview() {
  const { bookings, refunds, drivers, audit, custName, assign } = useAdmin(); const today = iso(0)
  const k = useMemo(() => {
    const days = [...Array(7)].map((_, i) => { const d = iso(i - 3); return { l: day(d), v: bookings.filter((b) => b.date === d && b.status !== 'Cancelled').length, today: d === today } })
    const rev = bookings.filter((b) => b.status === 'Completed' && b.coverage === 'pay' && b.date >= iso(-30)).reduce((s, b) => s + b.amount, 0)
    const un = bookings.filter((b) => b.status === 'Confirmed' && !b.driverId && b.date >= today).sort((a, b) => slotKey(a).localeCompare(slotKey(b)))
    const st = ['Confirmed', 'Assigned', 'En Route', 'In Service', 'Completed', 'Cancelled'].map((l, i) => ({ l, c: ['#8fd14f', '#4a9a2a', '#e6c35c', '#c9961a', '#2d5a0f', '#d9695a'][i], v: bookings.filter((b) => b.status === l && b.date >= iso(-6)).length }))
    return { days, rev, un, st, tb: bookings.filter((b) => b.date === today && b.status !== 'Cancelled').length, act: bookings.filter((b) => ['En Route', 'In Service'].includes(b.status)).length }
  }, [bookings])
  const pend = refunds.filter((r) => r.status === 'Pending')
  const free = drivers.filter((d) => !d.offDuty && !bookings.some((b) => b.driverId === d.id && ACTIVE.includes(b.status))).length
  return (<>
    <Head t="Operations overview" p={`${fmt(today)} · live snapshot of bookings, drivers and refunds`}><Link to="/admin/bookings" className="btn btn-green sm">Manage bookings</Link></Head>
    <div className="kpi4">
      {[['Bookings today', k.tb, 'calendar', ''], ['Active sessions', k.act, 'bolt', `${free} driver${free === 1 ? '' : 's'} free`], ['Needs a driver', k.un.length, 'truck', k.un.length ? 'Assign now' : 'All covered'], ['Pending refunds', pend.length, 'wallet', naira(pend.reduce((s, r) => s + r.amount, 0))]].map(([l, v, ic, s]) => <div className="kpi col stat" key={l}><span className="si"><Icon n={ic} size={18} /></span><small>{l}</small><b className="big2">{v}</b><span>{s || '\u00a0'}</span></div>)}
    </div>
    <div className="dgrid">
      <section className="panel"><div className="panel-h"><h3>Bookings, 7-day window</h3><span className="muted2">Pay-per-use revenue (30d): <b>{naira(k.rev)}</b></span></div><Bars data={k.days} /></section>
      <section className="panel"><h3>Status mix, last 7 days</h3><Donut parts={k.st} /></section>
    </div>
    <div className="dgrid">
      <section className="panel"><div className="panel-h"><h3>Needs a driver</h3><Link to="/admin/dispatch" className="lnk">Open dispatch</Link></div>
        {k.un.length ? <div className="tbl scroll" style={{ '--cols': '1fr 1.2fr 1.2fr 1.3fr' }}><div className="tr th"><span>Booking</span><span>When</span><span>Hub</span><span>Assign</span></div>
          {k.un.slice(0, 5).map((b) => <div className="tr" key={b.id}><span><b>{b.ref}</b><small>{custName(b.customerId)}</small></span><span>{fmt(b.date)}<small>{b.slot}</small></span><span>{b.hub.replace('KleanCharge – ', '')}</span><span><Sel v="" set={(v) => assign(b.id, v)} all="Select driver" opts={drivers.filter((d) => d.hub === b.hub && !d.offDuty).map((d) => ({ v: d.id, l: d.name }))} /></span></div>)}</div>
          : <div className="empty"><Icon n="check" size={28} /><b>Every upcoming booking has a driver</b></div>}</section>
      <section className="panel"><h3>Recent activity</h3><ul className="feed">{audit.slice(0, 7).map((a, i) => <li key={i}><i /><div>{a.msg}<small>{new Date(a.t).toLocaleString('en-NG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</small></div></li>)}</ul></section>
    </div>
  </>)
}

export function AdminBookings() {
  const A = useAdmin(); const [q, setQ] = useState(''), [st, setSt] = useState(''), [hub, setHub] = useState(''), [when, setWhen] = useState(''), [sel, setSel] = useState(null), [why, setWhy] = useState(null)
  const today = iso(0)
  const list = A.bookings.filter((b) => (!st || b.status === st) && (!hub || b.hub === hub) && (!when || (when === 'today' ? b.date === today : when === 'up' ? b.date > today : b.date < today)) && (!q || (b.ref + b.vehicle + A.custName(b.customerId)).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => slotKey(b).localeCompare(slotKey(a)))
  const b = A.bookings.find((x) => x.id === sel), c = b && A.customers.find((x) => x.id === b.customerId), cur = b ? STAGES.indexOf(b.status) : 0
  return (<>
    <Head t="Bookings" p={`${list.length} of ${A.bookings.length} bookings`} />
    <Toolbar q={q} setQ={setQ}><Sel v={st} set={setSt} all="All statuses" opts={[...STAGES, 'Cancelled']} /><Sel v={hub} set={setHub} all="All hubs" opts={HUBS} /><Sel v={when} set={setWhen} all="Any date" opts={[{ v: 'today', l: 'Today' }, { v: 'up', l: 'Upcoming' }, { v: 'past', l: 'Past' }]} /></Toolbar>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.1fr 1.2fr 1.3fr 1.1fr .9fr 1fr 24px' }}><div className="tr th"><span>Reference</span><span>Customer</span><span>When</span><span>Hub</span><span>Coverage</span><span>Status</span><span /></div>
      {list.slice(0, 60).map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.ref}</b><small>{x.vehicle}</small></span><span>{A.custName(x.customerId)}</span><span>{fmt(x.date)}<small>{x.slot}</small></span><span>{x.hub.replace('KleanCharge – ', '')}</span><span>{x.coverage === 'plan' ? 'Plan' : naira(x.amount)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
      {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No bookings match these filters</b></div>}</div></section>
    {b && <Drawer title={b.ref} sub={A.custName(b.customerId)} onClose={() => setSel(null)}>
      <Pill s={b.status} />
      <ol className="stages sm">{STAGES.map((s, i) => <li key={s} className={b.status !== 'Cancelled' && i <= cur ? 'on' : ''}>{s}</li>)}</ol>
      <Field l="Customer" v={`${c?.name} · ${c?.type}${c?.category ? ' (' + c.category + ')' : ''}`} /><Field l="Vehicle" v={b.vehicle} /><Field l="Location" v={`${b.hub}, ${b.address}`} /><Field l="Date & time" v={`${fmt(b.date)}, ${b.slot}`} /><Field l="Energy / coverage" v={`${b.kwh} kWh · ${b.coverage === 'plan' ? 'Plan allowance' : naira(b.amount) + ' pay per use'}`} />
      <label className="fl">Assigned driver<Sel v={b.driverId || ''} set={(v) => A.assign(b.id, v)} all="Unassigned" opts={A.drivers.filter((d) => d.hub === b.hub).map((d) => ({ v: d.id, l: d.name + (d.offDuty ? ' (off duty)' : '') }))} /></label>
      <div className="actions">{cur < 4 && b.status !== 'Cancelled' && <button className="btn btn-green" disabled={b.status === 'Confirmed' && !b.driverId} onClick={() => A.advance(b.id)}>{b.status === 'Confirmed' && !b.driverId ? 'Assign a driver first' : `Mark as ${STAGES[cur + 1]}`}</button>}
        {!['Cancelled', 'Completed'].includes(b.status) && <button className="btn btn-ghost-d" onClick={() => setWhy('')}>Cancel booking</button>}</div>
    </Drawer>}
    {why !== null && <Modal2 onClose={() => setWhy(null)}><h3>Cancel {b.ref}?</h3><p>{b.coverage === 'pay' ? `A ${naira(b.amount)} refund request will be created.` : 'The kWh will be restored to the customer\'s plan.'}</p><Sel v={why} set={setWhy} all="Select a reason" opts={['Vehicle unavailable', 'Driver unavailable', 'Customer request', 'Other']} /><button className="btn btn-green" disabled={!why} onClick={() => { A.cancel(b.id, why); setWhy(null) }}>Confirm cancellation</button></Modal2>}
  </>)
}

export function Dispatch() {
  const A = useAdmin(); const today = iso(0)
  const un = A.bookings.filter((b) => b.status === 'Confirmed' && !b.driverId && b.date >= today).sort((a, b) => slotKey(a).localeCompare(slotKey(b)))
  return (<>
    <Head t="Dispatch" p="Assign drivers and manage availability" />
    <div className="grid3 tight3">{A.drivers.map((d) => { const job = A.bookings.find((b) => b.driverId === d.id && ACTIVE.includes(b.status)); const s = d.offDuty ? 'Off duty' : job ? 'On job' : 'Available'
      return <div className="card dcard" key={d.id}><div className="dtop"><span className="av">{d.name[0]}</span><div><b>{d.name}</b><small>{d.van} · {d.hub.replace('KleanCharge – ', '')}</small></div><Pill s={s} /></div>
        <p>{job ? <>{job.ref} · {job.status}<br /><small>{job.address}</small></> : d.offDuty ? 'Not taking jobs' : 'Ready for next assignment'}</p>
        <div className="dfoot"><small>{d.phone}</small><label className="tgl">On duty <Toggle on={!d.offDuty} onChange={() => A.toggleDriver(d.id)} label={`${d.name} on duty`} /></label></div></div> })}</div>
    <section className="panel"><div className="panel-h"><h3>Unassigned bookings</h3><span className="muted2">{un.length} waiting</span></div>
      {un.length ? <div className="tbl scroll" style={{ '--cols': '1fr 1.2fr 1.3fr 1.3fr' }}><div className="tr th"><span>Booking</span><span>When</span><span>Location</span><span>Assign</span></div>
        {un.map((b) => <div className="tr" key={b.id}><span><b>{b.ref}</b><small>{A.custName(b.customerId)}</small></span><span>{fmt(b.date)}<small>{b.slot}</small></span><span>{b.hub.replace('KleanCharge – ', '')}<small>{b.address}</small></span><span><Sel v="" set={(v) => A.assign(b.id, v)} all="Select driver" opts={A.drivers.filter((d) => d.hub === b.hub && !d.offDuty).map((d) => ({ v: d.id, l: d.name }))} /></span></div>)}</div>
        : <div className="empty"><Icon n="check" size={28} /><b>Nothing waiting. Great work.</b></div>}</section>
  </>)
}

export function Customers() {
  const A = useAdmin(); const [q, setQ] = useState(''), [ty, setTy] = useState(''), [sel, setSel] = useState(null)
  const list = A.customers.filter((c) => (!ty || c.type === ty) && (!q || (c.name + c.email).toLowerCase().includes(q.toLowerCase())))
  const c = A.customers.find((x) => x.id === sel), bs = c ? A.bookings.filter((b) => b.customerId === c.id) : []
  return (<>
    <Head t="Customers" p={`${A.customers.length} accounts`} />
    <Toolbar q={q} setQ={setQ}><Sel v={ty} set={setTy} all="All types" opts={['Private', 'Fleet']} /></Toolbar>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr 1fr 1fr .8fr .9fr 24px' }}><div className="tr th"><span>Customer</span><span>Type</span><span>Plan</span><span>Bookings</span><span>Status</span><span /></div>
      {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.email}</small></span><span>{x.type}{x.category && <small>{x.category}</small>}</span><span>{x.plan || 'Pay per use'}</span><span>{A.bookings.filter((b) => b.customerId === x.id).length}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}</div></section>
    {c && <Drawer title={c.name} sub={c.email} onClose={() => setSel(null)}><Pill s={c.status} /><Field l="Phone" v={c.phone} /><Field l="Account type" v={c.type + (c.category ? ' · ' + c.category : '')} /><Field l="Plan" v={c.plan || 'Pay per use'} /><Field l="Member since" v={fmt(c.joined)} />
      <h4 className="h4">Recent bookings</h4>{bs.slice(-5).reverse().map((b) => <div className="mini" key={b.id}><b>{b.ref}</b><span>{fmt(b.date)}</span><Pill s={b.status} /></div>)}
      <div className="actions"><button className="btn btn-ghost-d" onClick={() => A.toggleCustomer(c.id)}>{c.status === 'Active' ? 'Suspend account' : 'Reactivate account'}</button></div></Drawer>}
  </>)
}

export function Refunds() {
  const A = useAdmin(); const [t, setT] = useState('Pending'), [rej, setRej] = useState(null), [note, setNote] = useState('')
  const list = A.refunds.filter((r) => r.status === t), tot = list.reduce((s, r) => s + r.amount, 0)
  return (<>
    <Head t="Refund requests" p="Review cancelled pay-per-use bookings" />
    <div className="seg">{['Pending', 'Approved', 'Rejected'].map((x) => <button key={x} className={t === x ? 'on' : ''} onClick={() => setT(x)}>{x} <em>{A.refunds.filter((r) => r.status === x).length}</em></button>)}</div>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.2fr 1.2fr 1fr 1.3fr 1.5fr' }}><div className="tr th"><span>Customer</span><span>Bank account</span><span>Amount</span><span>Reason</span><span>{t === 'Pending' ? 'Decision' : 'Note'}</span></div>
      {list.map((r) => <div className="tr" key={r.id}><span><b>{A.custName(r.customerId)}</b><small>{A.bookings.find((b) => b.id === r.bookingId)?.ref}</small></span><span>{r.acct ? <>{r.bank}<small>•••• {r.acct.slice(-4)} · {r.holder}</small></> : <small>Awaiting bank details</small>}</span><span><b>{naira(r.amount)}</b></span><span>{r.reason}</span>
        <span>{t === 'Pending' ? <span className="btnrow"><button className="btn btn-green sm" disabled={!r.acct} onClick={() => A.decide(r.id, 'Approved')}>Approve</button><button className="btn btn-ghost-d sm" onClick={() => { setRej(r.id); setNote('') }}>Reject</button></span> : r.note || '—'}</span></div>)}
      {!list.length && <div className="empty"><Icon n="wallet" size={28} /><b>No {t.toLowerCase()} refunds</b></div>}</div>{!!list.length && <p className="note pad">Total: <b>{naira(tot)}</b></p>}</section>
    {rej && <Modal2 onClose={() => setRej(null)}><h3>Reject refund</h3><p>Add a note the customer will see.</p><textarea className="ta" rows="3" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-green" disabled={!note.trim()} onClick={() => { A.decide(rej, 'Rejected', note); setRej(null) }}>Reject refund</button></Modal2>}
  </>)
}

export function Pricing() {
  const A = useAdmin()
  return (<>
    <Head t="Plans & pricing" p="Changes here are what customers see (once connected to the API)" />
    <section className="panel"><h3>Subscription plans</h3><div className="tbl scroll" style={{ '--cols': '1fr 1fr 1.3fr .8fr' }}><div className="tr th"><span>Plan</span><span>Monthly kWh</span><span>Monthly price (₦)</span><span>Active</span></div>
      {A.plans.map((p) => <div className="tr" key={p.name}><span><b>{p.name}</b></span><span><input className="num" type="number" min="0" value={p.kwh} onChange={(e) => A.setPlan(p.name, { kwh: +e.target.value })} /></span><span><input className="num" type="number" min="0" value={p.price} placeholder="Set price" onChange={(e) => A.setPlan(p.name, { price: +e.target.value })} /></span><span><Toggle on={p.active} onChange={(v) => A.setPlan(p.name, { active: v })} label={`${p.name} active`} /></span></div>)}</div></section>
    <section className="panel"><h3>Pay per use</h3><label className="fl">Rate per kWh (₦)<input className="num" type="number" min="0" value={A.rate} onChange={(e) => A.setRate(+e.target.value)} /></label><p className="note">A 25 kWh session currently costs <b>{naira(25 * A.rate)}</b>.</p></section>
  </>)
}

export function Hubs() {
  const A = useAdmin(); const today = iso(0)
  return (<><Head t="Hubs & capacity" p="Control where and how much you can serve" />
    <div className="grid3 tight3 two">{A.hubs.map((h) => { const n = A.bookings.filter((b) => b.hub === h.name && b.date === today && b.status !== 'Cancelled').length; const cap = h.capacity * SLOTS.length
      return <div className="card" key={h.id}><div className="dtop"><span className="av"><Icon n="pin" size={18} /></span><div><b>{h.name}</b><small>{A.drivers.filter((d) => d.hub === h.name).length} drivers</small></div><Toggle on={h.active} onChange={(v) => A.setHub(h.id, { active: v })} label={`${h.name} active`} /></div>
        <label className="fl">Sessions per time slot<input className="num" type="number" min="1" max="20" value={h.capacity} onChange={(e) => A.setHub(h.id, { capacity: Math.max(1, +e.target.value) })} /></label>
        <div className="load"><div><small>Today's load</small><b>{n} / {cap}</b></div><div className="bar2"><i style={{ width: Math.min(100, (n / cap) * 100) + '%' }} /></div></div>{!h.active && <p className="err">Hidden from customers: bookings are paused.</p>}</div> })}</div></>)
}

export function Announcements() {
  const A = useAdmin(); const [f, setF] = useState({ title: '', body: '' })
  return (<><Head t="Announcements" p="Published items appear on the customer dashboard" />
    <div className="dgrid"><section className="panel"><h3>New announcement</h3><form className="form" onSubmit={(e) => { e.preventDefault(); A.addAnn(f); setF({ title: '', body: '' }) }}><label>Title<input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label><label>Message<textarea required rows="4" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label><button className="btn btn-green">Publish</button></form></section>
      <section className="panel"><h3>All announcements</h3>{A.announcements.map((a) => <div className="annrow" key={a.id}><div><b>{a.title}</b><p>{a.body}</p><small>{fmt(a.date)}</small></div><div className="annr"><Toggle on={a.published} onChange={() => A.toggleAnn(a.id)} label="Published" /><button className="link" onClick={() => A.delAnn(a.id)}>Delete</button></div></div>)}</section></div>
    <p className="note"><button className="link" onClick={A.reset}>Reset demo data</button></p></>)
}
