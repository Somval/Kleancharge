import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira } from '../../context/StoreContext.jsx'
import { Pill, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All disputes', 'Charging', 'Payment', 'Booking', 'Refund', 'Pending investigations', 'Resolved', 'History']
const TYPES = ['Charging', 'Payment', 'Booking', 'Refund']
const OUTCOMES = ["In the customer's favour", "Partly in the customer's favour", 'Not upheld', 'Withdrawn']
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function Case({ d, onClose, onResolve }) {
  const A = useAdmin(), [note, setNote] = useState('')
  const b = A.bookings.find((x) => x.id === d.bookingId)
  const pays = A.payments.filter((p) => p.bookingId === d.bookingId), ses = A.sessions.filter((s) => s.bookingId === d.bookingId), rfs = A.refunds.filter((r) => r.bookingId === d.bookingId)
  return (<Drawer title={d.title} sub={`${d.ref} · ${A.custName(d.customerId)}`} onClose={onClose}>
    <div className="dtop"><Pill s={d.status} /><span>{d.type} dispute</span></div>
    <Field l="Raised" v={time(d.createdAt)} /><Field l="Booking" v={b?.ref || '—'} /><Field l="Amount in dispute" v={d.amount ? naira(d.amount) : '—'} />
    <label className="fl">Assigned to<Sel v={d.assignee} set={(v) => A.setDispute(d.id, { assignee: v }, 'Assigned', v)} all="Unassigned" opts={A.assignees} /></label>
    <h4 className="h4">What the customer says</h4><p style={{ whiteSpace: 'pre-line' }}>{d.description}</p>
    {b && <><h4 className="h4">Evidence from the records</h4>
      <div className="mini"><b>Booking {b.ref}</b><span>{b.status} · {b.kwh} kWh · {b.hub.replace('KleanCharge – ', '')}</span><span>{b.coverage === 'plan' ? 'Plan' : naira(b.amount)}</span></div>
      {pays.map((p) => <div className="mini" key={p.id}><b>Payment {p.ref}</b><span>{p.method} · {naira(p.amount)}</span><Pill s={p.status} /></div>)}
      {ses.map((s) => <div className="mini" key={s.id}><b>Session {s.chargerCode}</b><span>{s.kwhDelivered} of {s.kwhRequested} kWh delivered</span><Pill s={s.status} /></div>)}
      {rfs.map((r) => <div className="mini" key={r.id}><b>Refund</b><span>{naira(r.amount)}</span><Pill s={r.status} /></div>)}
      {!pays.length && !ses.length && !rfs.length && <p className="note">No payments, sessions or refunds are recorded for this booking.</p>}</>}
    {d.status === 'Resolved' && <><h4 className="h4">Resolution</h4><Field l="Outcome" v={d.outcome} />{d.remedy !== 'None' && <Field l="Remedy" v={`${d.remedy}, ${naira(d.remedyAmount)}`} />}<Field l="Decision note" v={d.resolution} /></>}
    <h4 className="h4">Investigation notes</h4>
    {d.status !== 'Resolved' && <form className="inline" onSubmit={(e) => { e.preventDefault(); A.addDisputeNote(d.id, note.trim()); setNote('') }}><input placeholder="Add a finding" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-ghost-d sm" disabled={!note.trim()}>Add</button></form>}
    {d.notes.map((n, k) => <div className="mini" key={k}><b>{n.text}</b><span>{time(n.at)}</span></div>)}{!d.notes.length && <p>No notes yet.</p>}
    <div className="actions">{d.status === 'Open' && <button className="btn btn-green" onClick={() => A.setDispute(d.id, { status: 'Investigating' }, 'Investigation started')}>Start investigation</button>}
      {d.status !== 'Resolved' && <button className="btn btn-green" onClick={onResolve}>Resolve dispute</button>}
      {d.status === 'Resolved' && <button className="btn btn-ghost-d" onClick={() => A.setDispute(d.id, { status: 'Investigating', outcome: '' }, 'Reopened')}>Reopen</button>}</div>
    <h4 className="h4">Timeline</h4>{[...d.history].reverse().map((h, k) => <div className="mini" key={k}><b>{h.event}</b><span>{h.note}</span><span>{time(h.at)}</span></div>)}
  </Drawer>)
}

export function Disputes() {
  const A = useAdmin()
  const [tab, setTab] = useState('All disputes'), [q, setQ] = useState(''), [sel, setSel] = useState(null), [form, setForm] = useState(null), [res, setRes] = useState(null)
  const open = (d) => d.status !== 'Resolved'
  const match = { 'All disputes': () => true, Charging: (d) => d.type === 'Charging', Payment: (d) => d.type === 'Payment', Booking: (d) => d.type === 'Booking', Refund: (d) => d.type === 'Refund', 'Pending investigations': open, Resolved: (d) => d.status === 'Resolved' }
  const list = A.disputes.filter((d) => (match[tab] || match['All disputes'])(d) && (!q || (d.ref + d.title + A.custName(d.customerId)).toLowerCase().includes(q.toLowerCase())))
  const events = A.disputes.flatMap((d) => d.history.map((h) => ({ ...h, d }))).sort((a, b) => b.at - a.at)
  const d = A.disputes.find((x) => x.id === sel), at = A.disputes.filter(open)
  const mine = form ? A.bookings.filter((b) => b.customerId === form.customerId) : []
  const money = res && res.remedy !== 'None', refundOk = !!d?.bookingId
  return (<>
    <Head t="Complaint & dispute management" p={`${at.length} unresolved · ${naira(at.reduce((s, x) => s + (x.amount || 0), 0))} in dispute`}><button className="btn btn-green sm" onClick={() => setForm({ customerId: A.customers[0]?.id || '', type: 'Charging', bookingId: '', title: '', description: '', amount: '' })}>Raise dispute</button></Head>
    <div className="kpi4">{[['New', A.disputes.filter((x) => x.status === 'Open').length], ['Under investigation', A.disputes.filter((x) => x.status === 'Investigating').length], ['Resolved', A.disputes.filter((x) => x.status === 'Resolved').length], ['In customer\'s favour', A.disputes.filter((x) => x.outcome.includes('favour')).length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
    <div className="bk-grid tabs4" role="tablist" style={{ margin: '1rem 0' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{match[t] ? ` (${A.disputes.filter(match[t]).length})` : ''}</button>)}</div>
    {match[tab] ? <><Toolbar q={q} setQ={setQ} />
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.8fr 1.2fr 1fr 1fr 1fr 24px' }}><div className="tr th"><span>Dispute</span><span>Customer</span><span>Type</span><span>Amount</span><span>Status</span><span /></div>
        {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.title}</b><small>{x.ref} · {time(x.createdAt)}</small></span><span>{A.custName(x.customerId)}</span><span>{x.type}</span><span>{x.amount ? naira(x.amount) : '—'}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="bell" size={28} /><b>No disputes here</b></div>}</div></section></>
    : <section className="panel"><h3>Dispute history</h3><ul className="feed">{events.map((e, k) => <li key={k}><i /><div><b>{e.event}</b> · {e.d.ref} · {A.custName(e.d.customerId)}{e.note ? ` · ${e.note}` : ''}<small>{time(e.at)}</small></div></li>)}</ul>{!events.length && <p>No dispute activity yet.</p>}</section>}
    {d && <Case key={d.id + d.status + d.history.length} d={d} onClose={() => setSel(null)} onResolve={() => setRes({ outcome: OUTCOMES[0], remedy: 'None', amount: d.amount || '', note: '' })} />}
    {res && d && <Modal2 onClose={() => setRes(null)}><h3>Resolve {d.ref}</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.resolveDispute(d.id, { ...res, amount: +res.amount || 0, note: res.note.trim() }); setRes(null) }}>
        <label>Outcome<Sel v={res.outcome} set={(v) => setRes({ ...res, outcome: v, remedy: v.includes('favour') ? res.remedy : 'None' })} opts={OUTCOMES} /></label>
        {res.outcome.includes('favour') && <><label>Remedy<Sel v={res.remedy} set={(v) => setRes({ ...res, remedy: v })} opts={[{ v: 'None', l: 'No payout' }, ...(refundOk ? [{ v: 'Refund request', l: 'Refund request (goes to Refunds)' }] : []), { v: 'Wallet credit', l: 'Credit customer wallet now' }]} /></label>
          {money && <label>Amount (₦)<input required type="number" min="1" value={res.amount} onChange={(e) => setRes({ ...res, amount: e.target.value })} /></label>}</>}
        <label>Decision note<textarea required rows="3" value={res.note} onChange={(e) => setRes({ ...res, note: e.target.value })} /></label>
        <button className="btn btn-green" disabled={!res.note.trim() || (money && !(+res.amount > 0))}>Resolve dispute</button></form></Modal2>}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Raise a dispute</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.addDispute({ ...form, title: form.title.trim(), description: form.description.trim(), amount: +form.amount || 0 }); setForm(null); setTab('All disputes') }}>
        <label>Customer<Sel v={form.customerId} set={(v) => setForm({ ...form, customerId: v, bookingId: '' })} opts={A.customers.map((x) => ({ v: x.id, l: x.name }))} /></label>
        <label>Type<Sel v={form.type} set={(v) => setForm({ ...form, type: v })} opts={TYPES} /></label>
        <label>Booking (optional)<Sel v={form.bookingId} set={(v) => setForm({ ...form, bookingId: v })} all="None" opts={mine.map((b) => ({ v: b.id, l: `${b.ref} · ${b.status}` }))} /></label>
        <label>Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>Amount in dispute (₦, optional)<input type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
        <label>What happened?<textarea required rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <button className="btn btn-green">Raise dispute</button></form></Modal2>}
  </>)
}
