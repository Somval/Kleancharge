import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function AdminBookings() {
  const A = useAdmin(); const [q, setQ] = useState(''), [st, setSt] = useState(''), [hub, setHub] = useState(''), [when, setWhen] = useState(''), [svc, setSvc] = useState(''), [sel, setSel] = useState(null), [why, setWhy] = useState(null)
  const today = iso(0)
  const list = A.bookings.filter((b) => (!st || b.status === st) && (!hub || b.hub === hub) && (!svc || (b.service || 'ondemand') === svc) && (!when || (when === 'today' ? b.date === today : when === 'up' ? b.date > today : b.date < today)) && (!q || (b.ref + b.vehicle + A.custName(b.customerId)).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => (b.service === 'emergency' && !['Completed', 'Cancelled'].includes(b.status)) - (a.service === 'emergency' && !['Completed', 'Cancelled'].includes(a.status)) || slotKey(b).localeCompare(slotKey(a)))
  const b = A.bookings.find((x) => x.id === sel), c = b && A.customers.find((x) => x.id === b.customerId), cur = b ? STAGES.indexOf(b.status) : 0
  return (<>
    <Head t="Bookings" p={`${list.length} of ${A.bookings.length} bookings`} />
    <Toolbar q={q} setQ={setQ}><Sel v={st} set={setSt} all="All statuses" opts={[...STAGES, 'Cancelled']} /><Sel v={hub} set={setHub} all="All hubs" opts={HUBS} /><Sel v={svc} set={setSvc} all="All services" opts={[{ v: 'ondemand', l: 'On-demand' }, { v: 'emergency', l: 'Emergency' }]} /><Sel v={when} set={setWhen} all="Any date" opts={[{ v: 'today', l: 'Today' }, { v: 'up', l: 'Upcoming' }, { v: 'past', l: 'Past' }]} /></Toolbar>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.1fr 1.2fr 1.3fr 1.1fr .9fr 1fr 24px' }}><div className="tr th"><span>Reference</span><span>Customer</span><span>When</span><span>Hub</span><span>Coverage</span><span>Status</span><span /></div>
      {list.slice(0, 60).map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.ref}{x.service === 'emergency' && <em className="sos-tag">Emergency</em>}</b><small>{x.vehicle}</small></span><span>{A.custName(x.customerId)}</span><span>{fmt(x.date)}<small>{x.slot}</small></span><span>{x.hub.replace('KleanCharge – ', '')}</span><span>{x.coverage === 'plan' ? 'Plan' : naira(x.amount)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
      {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No bookings match these filters</b></div>}</div></section>
    {b && <Drawer title={b.ref} sub={A.custName(b.customerId)} onClose={() => setSel(null)}>
      <Pill s={b.status} />
      <ol className="stages sm">{STAGES.map((s, i) => <li key={s} className={b.status !== 'Cancelled' && i <= cur ? 'on' : ''}>{s}</li>)}</ol>
      <Field l="Service" v={b.service === 'emergency' ? 'Emergency (priority dispatch)' : 'On-demand (scheduled)'} /><Field l="Customer" v={`${c?.name} · ${c?.type}${c?.category ? ' (' + c.category + ')' : ''}`} /><Field l="Vehicle" v={b.vehicle} /><Field l="Location" v={`${b.hub}, ${b.address}`} /><Field l="Date & time" v={`${fmt(b.date)}, ${b.slot}`} /><Field l="Energy / coverage" v={`${b.kwh} kWh · ${b.coverage === 'plan' ? 'Plan allowance' : naira(b.amount) + ' pay per use'}`} />
      <label className="fl">Assigned driver<Sel v={b.driverId || ''} set={(v) => A.assign(b.id, v)} all="Unassigned" opts={A.drivers.filter((d) => d.hub === b.hub).map((d) => ({ v: d.id, l: d.name + (d.offDuty ? ' (off duty)' : '') }))} /></label>
      <div className="actions">{cur < 4 && b.status !== 'Cancelled' && <button className="btn btn-green" disabled={b.status === 'Confirmed' && !b.driverId} onClick={() => A.advance(b.id)}>{b.status === 'Confirmed' && !b.driverId ? 'Assign a driver first' : `Mark as ${STAGES[cur + 1]}`}</button>}
        {!['Cancelled', 'Completed'].includes(b.status) && <button className="btn btn-ghost-d" onClick={() => setWhy('')}>Cancel booking</button>}</div>
    </Drawer>}
    {why !== null && <Modal2 onClose={() => setWhy(null)}><h3>Cancel {b.ref}?</h3><p>{b.coverage === 'pay' ? `A ${naira(b.amount)} refund request will be created.` : 'The kWh will be restored to the customer\'s plan.'}</p><Sel v={why} set={setWhy} all="Select a reason" opts={['Vehicle unavailable', 'Driver unavailable', 'Customer request', 'Other']} /><button className="btn btn-green" disabled={!why} onClick={() => { A.cancel(b.id, why); setWhy(null) }}>Confirm cancellation</button></Modal2>}
  </>)
}
