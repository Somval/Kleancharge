import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from './ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from './store.jsx'

const Radio = ({ on, onClick, children }) => <button type="button" className={'radio' + (on ? ' on' : '')} onClick={onClick}><span>{children}</span><i /></button>
const Modal = ({ onClose, children }) => <div className="modal-bg"><div className="modal"><button className="x" onClick={onClose} aria-label="Close">×</button>{children}</div></div>
const Row = ({ l, v }) => <div className="row"><small>{l}</small><b>{v}</b></div>
const today = () => new Date().toISOString().slice(0, 10)
const openSlots = (date) => SLOTS.filter((s) => !date || startOf({ date, slot: s }) > Date.now())

const NAV = [['/app', 'grid', 'Overview'], ['/app/book', 'bolt', 'Book'], ['/app/bookings', 'calendar', 'Bookings'], ['/app/vehicles', 'car', 'Vehicles'], ['/app/plans', 'layers', 'Plan']]
const Status = ({ s }) => <span className={'st st-' + s.toLowerCase().replace(' ', '')}>{s}</span>

export function PortalLayout() {
  const { user, logout } = useStore(); const nav = useNavigate()
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="app">
      <header className="topbar"><Logo /><div className="tb-r"><Link to="/contact" className="ib" aria-label="Support"><Icon n="headset" /></Link><div className="me"><span>{user.name[0]}</span><b>{user.name.split(' ')[0]}</b></div><button className="ib" aria-label="Log out" onClick={() => { logout(); nav('/') }}><Icon n="logout" /></button></div></header>
      <aside className="side"><nav>{NAV.map(([to, ic, l]) => <NavLink key={to} to={to} end={to === '/app'}><Icon n={ic} /><span>{l}</span></NavLink>)}</nav><Link to="/contact" className="side-help"><Icon n="headset" size={18} /> Need help?</Link></aside>
      <main className="pmain"><Outlet /></main>
    </div>
  )
}

const BookingRows = ({ list }) => list.length ? (
  <div className="tbl"><div className="tr th"><span>Reference</span><span>Vehicle</span><span>When</span><span>Status</span><span /></div>
    {list.map((b) => <Link key={b.id} to={'/app/bookings/' + b.id} className="tr"><span><b>{b.ref}</b><small>{b.hub}</small></span><span>{b.vehicle}</span><span>{fmt(b.date)}<small>{b.slot}</small></span><span><Status s={b.status} /></span><span><Icon n="arrow" size={16} /></span></Link>)}</div>
) : <div className="empty"><Icon n="calendar" size={30} /><b>No bookings here yet</b><Link to="/app/book" className="btn btn-green sm">Book a session</Link></div>

export function Dashboard() {
  const { user, plan, bookings } = useStore()
  const live = bookings.filter((b) => !['Cancelled', 'Completed'].includes(b.status)).sort((a, b) => startOf(a) - startOf(b))
  const next = live[0]; const hr = new Date().getHours()
  return (<>
    <div className="ph"><div><h1>{hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'}, {user.name.split(' ')[0]}</h1><p>Here's your charging overview.</p></div><Link to="/app/book" className="btn btn-green"><Icon n="plus" size={16} /> Book a session</Link></div>
    <div className="kpis">
      <div className="kpi">{plan ? <><Ring pct={(plan.left / plan.kwh) * 100} size={96} label={plan.left} sub="kWh" /><div><small>{plan.name} plan</small><b>{plan.left} of {plan.kwh} kWh left</b><span>Renews {plan.renews}</span></div></> : <div><small>Billing</small><b>Pay per use</b><Link to="/app/plans" className="lnk">Choose a plan →</Link></div>}</div>
      <div className="kpi col"><small>Next booking</small>{next ? <><b>{fmt(next.date)}</b><span>{next.slot} · {next.hub}</span><Status s={next.status} /></> : <><b>None scheduled</b><Link to="/app/book" className="lnk">Book now →</Link></>}</div>
      <div className="kpi col"><small>Sessions</small><b>{bookings.length} total</b><span>{live.length} upcoming</span></div>
    </div>
    <div className="dgrid">
      <section className="panel"><div className="panel-h"><h3>Upcoming bookings</h3><Link to="/app/bookings" className="lnk">View all</Link></div><BookingRows list={live.slice(0, 5)} /></section>
      <div className="stack">
        <section className="panel"><h3>Quick actions</h3>{[['/app/vehicles', 'car', 'Manage vehicles'], ['/app/plans', 'layers', 'View plans'], ['/contact', 'headset', 'Contact support']].map(([to, ic, l]) => <Link key={l} to={to} className="qa-row"><Icon n={ic} size={18} />{l}<Icon n="arrow" size={14} /></Link>)}</section>
        <section className="panel"><h3>Announcements</h3>{(getAnnouncements().length ? getAnnouncements() : [{ id: 0, title: 'New Charging Station Live!', body: 'You can now charge at our new location in Iyana Iyesi, Ota.' }]).slice(0, 3).map((a) => <div className="ann" key={a.id}><Icon n="bell" size={18} /><div><b>{a.title}</b><p>{a.body}</p></div></div>)}</section>
      </div>
    </div>
  </>)
}

const STEPS = ['Service', 'Vehicle', 'Location', 'Time', 'Notes', 'Review']
export function Book() {
  const { vehicles, addVehicle, addBooking, plan } = useStore(); const nav = useNavigate()
  const [i, setI] = useState(0); const [nv, setNv] = useState({ model: '', plate: '' })
  const [f, setF] = useState({ vehicleId: vehicles[0]?.id || '', hub: '', address: '', access: '', date: '', slot: '', notes: '' })
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const v = vehicles.find((x) => x.id === f.vehicleId)
  const ok = [true, f.vehicleId, f.hub && f.address.trim(), f.date && f.slot, true, true][i]
  return (<div className="bookgrid"><div>
    <div className="ph"><div><h1>Book a charging session</h1><p>We bring the charge to you.</p></div></div>
    <ol className="stepper">{STEPS.map((s, k) => <li key={s} className={k === i ? 'on' : k < i ? 'done' : ''}><span>{k + 1}</span>{s}</li>)}</ol>
    <div className="card pad">
      {i === 0 && <><h3>Select Service Type</h3><Radio on onClick={() => {}}><b>EV Charging</b><small>Charge your electric vehicle at your preferred location.</small></Radio></>}
      {i === 1 && <><h3>Select Vehicle</h3>{vehicles.map((x) => <Radio key={x.id} on={f.vehicleId === x.id} onClick={() => set('vehicleId', x.id)}><b>{x.model}</b><small>{x.plate}</small></Radio>)}
        <div className="inline"><input placeholder="Model e.g. BYD Atto 3" value={nv.model} onChange={(e) => setNv({ ...nv, model: e.target.value })} /><input placeholder="Plate e.g. DEF-456-EV" value={nv.plate} onChange={(e) => setNv({ ...nv, plate: e.target.value })} />
          <button className="btn btn-ghost-d sm" disabled={!nv.model || !nv.plate} onClick={() => { set('vehicleId', addVehicle(nv)); setNv({ model: '', plate: '' }) }}>+ Add Vehicle</button></div></>}
      {i === 2 && <><h3>Select KleanCharge Location</h3>{HUBS.map((h) => <Radio key={h} on={f.hub === h} onClick={() => set('hub', h)}><b>{h}</b></Radio>)}
        <div className="form"><label>Address *<input value={f.address} onChange={(e) => set('address', e.target.value)} placeholder="Enter your full address" /></label>
          <label>Access instructions (optional)<textarea rows="3" value={f.access} onChange={(e) => set('access', e.target.value)} placeholder="e.g. Gate code, parking spot, landmark..." /></label></div></>}
      {i === 3 && <><h3>Select Booking Time</h3><div className="form"><label>Date<input type="date" min={today()} value={f.date} onChange={(e) => { set('date', e.target.value); set('slot', '') }} /></label></div>
        <h4>Available Time Slots</h4>{f.date ? openSlots(f.date).map((s) => <Radio key={s} on={f.slot === s} onClick={() => set('slot', s)}>{s}</Radio>) : <p className="note">Choose a date first.</p>}</>}
      {i === 4 && <><h3>Notes</h3><div className="form"><label>Anything we should know? (optional)<textarea rows="4" value={f.notes} onChange={(e) => set('notes', e.target.value)} /></label></div></>}
      {i === 5 && <><h3>Review your booking</h3><Row l="Service Type" v="EV Charging" /><Row l="Vehicle" v={`${v?.model} · ${v?.plate}`} /><Row l="Location" v={`${f.hub}, ${f.address}`} /><Row l="Date" v={fmt(f.date)} /><Row l="Time" v={f.slot} />
        <div className="est"><b>Session Estimate</b><Row l="Estimated energy" v={KWH + ' kWh'} /><Row l="Coverage" v={plan ? 'Plan Allowance' : `Pay per use · ${naira(KWH * 1800)}`} /></div></>}
    </div>
    <div className="actions">{i > 0 && <button className="btn btn-ghost-d" onClick={() => setI(i - 1)}>Back</button>}
      <button className="btn btn-green" disabled={!ok} onClick={() => i < 5 ? setI(i + 1) : nav('/app/bookings/' + addBooking({ ...f, vehicle: `${v.model} · ${v.plate}` }).id)}>{i === 5 ? 'Confirm Booking' : 'Continue'}</button></div>
  </div>
  <aside className="panel sticky"><h3>Your session</h3><Row l="Vehicle" v={v ? `${v.model} · ${v.plate}` : '—'} /><Row l="Location" v={f.hub ? `${f.hub}${f.address ? ', ' + f.address : ''}` : '—'} /><Row l="When" v={f.date && f.slot ? `${fmt(f.date)}, ${f.slot}` : '—'} />
    <div className="est"><Row l="Estimated energy" v={KWH + ' kWh'} /><Row l="Coverage" v={plan ? 'Plan allowance' : naira(KWH * 1800) + ' pay per use'} /></div></aside></div>)
}

export function Bookings() {
  const { bookings } = useStore(); const [k, setK] = useState('up')
  const f = { up: (b) => !['Cancelled', 'Completed'].includes(b.status), past: (b) => b.status === 'Completed', can: (b) => b.status === 'Cancelled' }[k]
  return (<><div className="ph"><div><h1>Bookings</h1><p>Manage every charging session.</p></div><Link to="/app/book" className="btn btn-green"><Icon n="plus" size={16} /> New booking</Link></div>
    <div className="seg">{[['up', 'Upcoming'], ['past', 'Completed'], ['can', 'Cancelled']].map(([x, l]) => <button key={x} className={k === x ? 'on' : ''} onClick={() => setK(x)}>{l}</button>)}</div>
    <section className="panel flush"><BookingRows list={bookings.filter(f)} /></section></>)
}

const REASONS = ['Change of plans', 'Booking made by mistake', 'Found another charging option', 'Vehicle unavailable', 'Other']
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

  if (mode === 'cancelled' || mode === 'refunded') return (<div className="card pad center-t"><h2>{mode === 'refunded' ? 'Refund request submitted' : 'Booking cancelled'}</h2><p>{mode === 'refunded' ? `We'll review and process ${naira(b.amount)} to your account.` : `${KWH} kWh has been restored to your plan allowance.`}</p><Link to="/app/bookings" className="btn btn-green">Back to bookings</Link></div>)

  const mod = b.status === 'Confirmed' || b.status === 'Assigned'
  return (<>
    <div className="ph"><div><h1>Booking details</h1><p>{b.ref}</p></div></div>
    <div className={'banner' + (b.status === 'Cancelled' ? ' bad' : '')}><b>{b.status === 'Cancelled' ? 'Booking Cancelled' : 'Booking Confirmed'}</b> {b.status === 'Cancelled' ? `Reason: ${b.reason}` : 'Your charging session has been scheduled.'}</div>
    <div className="card pad"><Row l="Booking Reference" v={b.ref} /><button className="link" onClick={() => navigator.clipboard?.writeText(b.ref)}>Copy</button><Row l="Service Type" v="EV Charging" /><Row l="Vehicle" v={b.vehicle} /><Row l="Charging Location" v={`${b.hub}, ${b.address}`} /><Row l="Booking Date" v={fmt(b.date)} /><Row l="Booking Time" v={b.slot} />
      <div className="est"><b>Session Estimate</b><Row l="Estimated energy" v={KWH + ' kWh'} /><Row l="Coverage" v={b.coverage === 'plan' ? 'Plan Allowance' : `Pay per use · ${naira(b.amount)}`} /></div></div>
    <h3 className="h3">Booking Status</h3>
    <ol className="stages">{STAGES.map((x, k) => <li key={x} className={k <= cur ? 'on' : ''}>{x}</li>)}</ol>
    {mod && <div className="actions"><button className="btn btn-green" onClick={startModify}>Modify Booking</button><button className="btn btn-ghost-d" onClick={() => setMode('cancel')}>Cancel Booking</button></div>}
    {cur >= 0 && cur < 4 && <button className="link" onClick={() => s.updateBooking(b.id, { status: STAGES[cur + 1] })}>Demo: advance status →</button>}
    <Link to="/contact" className="card next">🎧 Contact Support</Link>
  </>)
}

export function Vehicles() {
  const { vehicles, addVehicle, removeVehicle } = useStore(); const [v, setV] = useState({ model: '', plate: '' })
  return (<><div className="ph"><div><h1>Vehicles</h1><p>The EVs you charge with KleanCharge.</p></div></div>
    {vehicles.map((x) => <div key={x.id} className="card next"><b>{x.model}</b><span>{x.plate}<button className="link" onClick={() => removeVehicle(x.id)}>Remove</button></span></div>)}
    {!vehicles.length && <p className="note">No vehicles yet. Add your first EV below.</p>}
    <form className="card pad form" onSubmit={(e) => { e.preventDefault(); addVehicle(v); setV({ model: '', plate: '' }) }}><h3>Add Vehicle</h3>
      <label>Model<input required value={v.model} onChange={(e) => setV({ ...v, model: e.target.value })} placeholder="BYD Atto 3" /></label>
      <label>Plate number<input required value={v.plate} onChange={(e) => setV({ ...v, plate: e.target.value })} placeholder="DEF-456-EV" /></label><button className="btn btn-green">+ Add Vehicle</button></form></>)
}

export function PortalPlans() {
  const { plan, subscribe, unsubscribe } = useStore()
  return (<><div className="ph"><div><h1>Plan</h1><p>Your monthly charging allowance.</p></div></div><p className="note">{plan ? `You're on ${plan.name}. Renews ${plan.renews}.` : 'You are on pay per use. Choose a plan for a monthly kWh allowance.'}</p>
    <div className="grid3 tight">{PLANS.map((p) => <div key={p.name} className={'card pcard' + (plan?.name === p.name ? ' hot' : '')}><h3>{p.name}</h3><strong>{p.kwh} kWh <small>/ month</small></strong>
      <button className="btn btn-green sm" disabled={plan?.name === p.name} onClick={() => subscribe(p.name)}>{plan?.name === p.name ? 'Current plan' : plan ? 'Switch' : 'Subscribe'}</button></div>)}</div>
    {plan && <button className="link" onClick={unsubscribe}>Cancel plan (use pay per use)</button>}</>)
}
