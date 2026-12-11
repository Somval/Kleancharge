import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'
import { Radio, Modal, Row, today, openSlots, NAV, Status, BookingRows, STEPS, REASONS } from './shared.jsx'

export function BookingDetails() {
  const { id } = useParams(); const s = useStore(); const b = s.bookings.find((x) => x.id === id)
  const [mode, setMode] = useState('view'); const [modal, setModal] = useState(null); const [d, setD] = useState(null); const [reason, setReason] = useState('')
  if (!b) return <p>Booking not found. <Link to="/app/bookings">Back</Link></p>
  const cur = b.status === 'Cancelled' ? -1 : STAGES.indexOf(b.status)
  const summary = (x) => <><Row l="Booking Reference" v={x.ref || b.ref} /><Row l="Vehicle" v={x.vehicle} /><Row l="Date" v={fmt(x.date)} /><Row l="Time" v={x.slot} /><Row l="Service Location & Address" v={`${x.hub}, ${x.address}`} /></>
  const startModify = () => { setD({ vehicleId: b.vehicleId, hub: b.hub, address: b.address, date: b.date, slot: b.slot }); setMode('modify') }
  const next = () => { const dv = s.vehicles.find((v) => v.id === d.vehicleId); return { ...d, vehicle: dv ? `${dv.model} · ${dv.plate}` : b.vehicle } }

  if (mode === 'modify') return (<><h2>Modify Booking</h2><p className="note">Update your booking details below.</p>
    <div className="card pad form"><label>Vehicle<select value={d.vehicleId} onChange={(e) => setD({ ...d, vehicleId: e.target.value })}>{s.vehicles.map((v) => <option key={v.id} value={v.id}>{v.model} · {v.plate}</option>)}</select></label>
      <label>Date<input type="date" min={today()} value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} /></label>
      <label>Time<select value={d.slot} onChange={(e) => setD({ ...d, slot: e.target.value })}>{SLOTS.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Location<select value={d.hub} onChange={(e) => setD({ ...d, hub: e.target.value })}>{HUBS.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Address<input value={d.address} onChange={(e) => setD({ ...d, address: e.target.value })} /></label></div>
    <div className="keep"><b>Keep in mind</b><ul><li>You can modify your booking up to 2 hours before the scheduled time.</li><li>Changes are subject to availability.</li><li>For changes after the cut-off, please contact Support.</li></ul></div>
    <div className="actions"><button className="btn btn-green" onClick={() => setModal(canModify(b) ? 'confirm' : 'na')}>Save Changes</button><Link className="btn btn-ghost-d" to="/contact">Contact Support</Link><button className="btn btn-ghost-d" onClick={() => setMode('view')}>Back</button></div>
    {modal === 'confirm' && <Modal onClose={() => setModal(null)}><h3>Confirm Changes</h3><p>You're about to update your booking to:</p><div className="sum">{summary(next())}</div><button className="btn btn-green" onClick={() => { s.updateBooking(b.id, next()); setModal('done') }}>Confirm Changes</button></Modal>}
    {modal === 'done' && <Modal onClose={() => { setModal(null); setMode('view') }}><h3>Booking Updated</h3><p>Your booking has been successfully updated.</p><div className="sum">{summary(next())}</div><button className="btn btn-green" onClick={() => { setModal(null); setMode('view') }}>View Booking</button></Modal>}
    {modal === 'na' && <Modal onClose={() => setModal(null)}><h3>Modifications Not Available</h3><p>You can't modify this booking because it's within 2 hours of the scheduled time.</p><div className="keep"><b>Need to make changes?</b> Please contact Support for assistance.</div><Link className="btn btn-green" to="/contact">Contact Support</Link></Modal>}
  </>)

  if (mode === 'cancel') return (<><h2>Cancel Booking</h2><p className="note">We're sorry you need to cancel. Please let us know the reason.</p>
    <div className="card pad"><Row l="Booking Reference" v={b.ref} /><Row l="Date" v={fmt(b.date)} /><Row l="Time" v={b.slot} /><h3>Why are you cancelling?</h3>{REASONS.map((r) => <Radio key={r} on={reason === r} onClick={() => setReason(r)}>{r}</Radio>)}</div>
    <div className="actions"><button className="btn btn-green" disabled={!reason} onClick={() => { s.cancelBooking(b.id, reason); setMode(b.coverage === 'plan' ? 'cancelled' : 'refund') }}>Continue</button><button className="btn btn-ghost-d" onClick={() => setMode('view')}>Back</button></div></>)

  if (mode === 'refund') return (<><h2>Refund Details</h2><p className="note">Your booking has been cancelled. Provide your bank details to receive your refund.</p>
    <form className="card pad form" onSubmit={(e) => { e.preventDefault(); s.updateBooking(b.id, { refund: Object.fromEntries(new FormData(e.target)) }); setMode('refunded') }}>
      <div className="est"><small>Refund Amount</small><b className="big">{naira(b.amount)}</b></div>
      <label>Bank Name *<select name="bank" required><option value="">Select bank</option>{['Access Bank', 'GTBank', 'First Bank', 'UBA', 'Zenith Bank', 'Other'].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Account Number *<input name="acct" pattern="\d{10}" placeholder="Enter 10-digit account number" required /></label>
      <label>Account Name *<input name="name" placeholder="Enter bank account name" required /></label>
      <div className="keep">Your refund will be reviewed and processed to this bank account once approved.</div><button className="btn btn-green">Submit Refund Details</button></form></>)

  if (mode === 'cancelled' || mode === 'refunded') return (<div className="card pad center-t"><h2>{mode === 'refunded' ? 'Refund request submitted' : 'Booking cancelled'}</h2><p>{mode === 'refunded' ? `We'll review and process ${naira(b.amount)} to your account.` : `${b.kwh || KWH} kWh has been restored to your plan allowance.`}</p><Link to="/app/bookings" className="btn btn-green">Back to bookings</Link></div>)

  const mod = b.status === 'Confirmed' || b.status === 'Assigned'
  return (<>
    <div className="ph"><div><h1>Booking details</h1><p>{b.ref}</p></div></div>
    <div className={'banner' + (b.status === 'Cancelled' ? ' bad' : '')}><b>{b.status === 'Cancelled' ? 'Booking Cancelled' : b.service === 'emergency' ? 'Emergency Request Received' : 'Booking Confirmed'}</b> {b.status === 'Cancelled' ? `Reason: ${b.reason}` : b.service === 'emergency' ? 'Your emergency request is being handled. Help is on the way.' : 'Your charging session has been scheduled.'}</div>
    <div className="card pad"><Row l="Booking Reference" v={b.ref} /><button className="link" onClick={() => navigator.clipboard?.writeText(b.ref)}>Copy</button><Row l="Service Type" v={b.service === 'emergency' ? 'Emergency Charging' : 'On-Demand Charging'} /><Row l="Vehicle" v={b.vehicle} /><Row l="Charging Location" v={`${b.hub}, ${b.address}`} /><Row l={b.service === 'emergency' ? 'Requested' : 'Booking Date'} v={fmt(b.date)} /><Row l={b.service === 'emergency' ? 'Request Time' : 'Booking Time'} v={b.slot} />
      <div className="est"><b>Session Estimate</b><Row l="Estimated energy" v={(b.kwh || KWH) + ' kWh'} /><Row l="Coverage" v={b.coverage === 'plan' ? 'Plan Allowance' : `Pay per use · ${naira(b.amount)}`} /></div></div>
    <h3 className="h3">Booking Status</h3>
    <ol className="stages">{STAGES.map((x, k) => <li key={x} className={k <= cur ? 'on' : ''}>{x}</li>)}</ol>
    {mod && <div className="actions">{b.service !== 'emergency' && <button className="btn btn-green" onClick={startModify}>Modify Booking</button>}<button className="btn btn-ghost-d" onClick={() => setMode('cancel')}>Cancel Booking</button></div>}
    {cur >= 0 && cur < 4 && <button className="link" onClick={() => s.updateBooking(b.id, { status: STAGES[cur + 1] })}>Demo: advance status →</button>}
    <Link to="/contact" className="card next">🎧 Contact Support</Link>
  </>)
}
