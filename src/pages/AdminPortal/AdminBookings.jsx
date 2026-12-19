import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { SLOTS, STAGES, naira, fmt, startOf } from '../../context/StoreContext.jsx'
import { iso, slotKey } from '../../data/adminSeed.js'
import { Pill, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

// Pending = paid but no driver yet. Confirmed = driver assigned. Active = on the way or charging.
const TABS = { All: () => true, Pending: (b) => b.status === 'Confirmed', Confirmed: (b) => b.status === 'Assigned', Active: (b) => ['En Route', 'In Service'].includes(b.status), Completed: (b) => b.status === 'Completed', Cancelled: (b) => b.status === 'Cancelled' }

export function AdminBookings() {
  const A = useAdmin(), today = iso(0)
  const [tab, setTab] = useState('All'), [q, setQ] = useState(''), [hub, setHub] = useState(''), [when, setWhen] = useState(''), [svc, setSvc] = useState(''), [sel, setSel] = useState(null), [why, setWhy] = useState(null), [rs, setRs] = useState(null)
  const urgent = (b) => b.service === 'emergency' && !['Completed', 'Cancelled'].includes(b.status)
  const list = A.bookings.filter((b) => TABS[tab](b) && (!hub || b.hub === hub) && (!svc || (b.service || 'ondemand') === svc) && (!when || (when === 'today' ? b.date === today : when === 'up' ? b.date > today : b.date < today)) && (!q || (b.ref + b.vehicle + A.custName(b.customerId)).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => urgent(b) - urgent(a) || slotKey(b).localeCompare(slotKey(a)))
  const b = A.bookings.find((x) => x.id === sel), c = b && A.customers.find((x) => x.id === b.customerId), cur = b ? STAGES.indexOf(b.status) : 0
  const canMove = b && b.service !== 'emergency' && ['Confirmed', 'Assigned'].includes(b.status)
  const cap = b && (A.hubs.find((h) => h.name === b.hub)?.capacity || 1)
  const full = (s) => A.bookings.filter((x) => x.id !== b.id && x.hub === b.hub && x.date === rs.date && x.slot === s && x.status !== 'Cancelled').length >= cap
  const blocked = (s) => !rs.date || startOf({ date: rs.date, slot: s }) <= Date.now() || full(s)
  const closeAll = () => { setSel(null); setRs(null); setWhy(null) }
  return (<>
    <Head t="Booking management" p={`${list.length} of ${A.bookings.length} bookings`} />
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{Object.keys(TABS).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t} ({A.bookings.filter(TABS[t]).length})</button>)}</div>
    <Toolbar q={q} setQ={setQ}><Sel v={hub} set={setHub} all="All stations" opts={A.hubs.map((h) => h.name)} /><Sel v={svc} set={setSvc} all="All services" opts={[{ v: 'ondemand', l: 'On-demand' }, { v: 'emergency', l: 'Emergency' }]} /><Sel v={when} set={setWhen} all="Any date" opts={[{ v: 'today', l: 'Today' }, { v: 'up', l: 'Upcoming' }, { v: 'past', l: 'Past' }]} /></Toolbar>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.1fr 1.2fr 1.3fr 1.1fr .9fr 1fr 24px' }}><div className="tr th"><span>Reference</span><span>Customer</span><span>When</span><span>Station</span><span>Coverage</span><span>Status</span><span /></div>
      {list.slice(0, 60).map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.ref}{x.service === 'emergency' && <em className="sos-tag">Emergency</em>}</b><small>{x.vehicle}</small></span><span>{A.custName(x.customerId)}</span><span>{fmt(x.date)}<small>{x.slot}{x.reschedules?.length ? ' · rescheduled' : ''}</small></span><span>{x.hub.replace('KleanCharge – ', '')}</span><span>{x.coverage === 'plan' ? 'Plan' : naira(x.amount)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
      {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No bookings match these filters</b></div>}</div></section>
    {b && <Drawer title={b.ref} sub={A.custName(b.customerId)} onClose={closeAll}>
      <Pill s={b.status} />
      <ol className="stages sm">{STAGES.map((s, i) => <li key={s} className={b.status !== 'Cancelled' && i <= cur ? 'on' : ''}>{s}</li>)}</ol>
      <h4 className="h4">Booking details</h4>
      <Field l="Service" v={b.service === 'emergency' ? 'Emergency (priority dispatch)' : 'On-demand (scheduled)'} /><Field l="Customer" v={`${c?.name} · ${c?.type}${c?.category ? ' (' + c.category + ')' : ''}`} /><Field l="Phone" v={c?.phone || '—'} /><Field l="Vehicle" v={b.vehicle} /><Field l="Location" v={`${b.hub}, ${b.address}`} /><Field l="Date & time" v={`${fmt(b.date)}, ${b.slot}`} /><Field l="Energy" v={b.kwh + ' kWh'} /><Field l="Payment" v={b.coverage === 'plan' ? 'Plan allowance' : `${naira(b.amount)} pay per use${b.method ? ' · ' + b.method : ''}`} />
      {b.reschedules?.length > 0 && <Field l="Rescheduled" v={`${b.reschedules.length}× · first booked for ${fmt(b.reschedules[0].date)}, ${b.reschedules[0].slot}`} />}
      <label className="fl">Assigned driver<Sel v={b.driverId || ''} set={(v) => A.assign(b.id, v)} all="Unassigned" opts={A.drivers.filter((d) => d.hub === b.hub && d.status === 'Active' && d.verified).map((d) => ({ v: d.id, l: d.name + (d.offDuty ? ' (off duty)' : '') }))} /></label>
      <div className="actions">{cur < 4 && b.status !== 'Cancelled' && <button className="btn btn-green" disabled={b.status === 'Confirmed' && !b.driverId} onClick={() => A.advance(b.id)}>{b.status === 'Confirmed' && !b.driverId ? 'Assign a driver first' : `Mark as ${STAGES[cur + 1]}`}</button>}
        {canMove && <button className="btn btn-ghost-d" onClick={() => setRs({ date: b.date, slot: b.slot })}>Reschedule</button>}
        {!['Cancelled', 'Completed'].includes(b.status) && <button className="btn btn-ghost-d" onClick={() => setWhy('')}>Cancel booking</button>}</div>
    </Drawer>}
    {rs && b && <Modal2 onClose={() => setRs(null)}><h3>Reschedule {b.ref}</h3><p>Currently {fmt(b.date)}, {b.slot} at {b.hub}.</p>
      <div className="form"><label>New date<input type="date" min={today} value={rs.date} onChange={(e) => setRs({ date: e.target.value, slot: '' })} /></label>
        <label>New time<select value={rs.slot} onChange={(e) => setRs({ ...rs, slot: e.target.value })}><option value="">Select time</option>{SLOTS.map((s) => <option key={s} value={s} disabled={blocked(s)}>{s}{rs.date && full(s) ? ' (full)' : ''}</option>)}</select></label></div>
      <button className="btn btn-green" disabled={!rs.slot || (rs.date === b.date && rs.slot === b.slot)} onClick={() => { A.reschedule(b.id, rs.date, rs.slot); setRs(null) }}>Confirm new time</button></Modal2>}
    {why !== null && b && <Modal2 onClose={() => setWhy(null)}><h3>Cancel {b.ref}?</h3><p>{b.coverage === 'pay' ? `A ${naira(b.amount)} refund request will be created.` : "The kWh will be restored to the customer's plan."}</p><Sel v={why} set={setWhy} all="Select a reason" opts={['Vehicle unavailable', 'Driver unavailable', 'Customer request', 'Other']} /><button className="btn btn-green" disabled={!why} onClick={() => { A.cancel(b.id, why); setWhy(null) }}>Confirm cancellation</button></Modal2>}
  </>)
}
