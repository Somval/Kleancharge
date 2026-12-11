import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'
import { Radio, Modal, Row, today, openSlots, NAV, Status, BookingRows, STEPS, REASONS } from './shared.jsx'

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
