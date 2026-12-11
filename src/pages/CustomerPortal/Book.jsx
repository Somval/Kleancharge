import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore, HUBS, FEE, RATE, EMERGENCY_FEE, SERVICES, naira, fmt, startOf } from '../../context/StoreContext.jsx'
import { Radio, Row, today, STEPS } from './shared.jsx'
import '../../styles/book.css'

const PERIODS = { Morning: ['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM'], Afternoon: ['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'], Evening: ['5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'] }
const Chip = ({ on, children, ...p }) => <button type="button" className={'bk-chip' + (on ? ' on' : '')} aria-pressed={on} {...p}>{children}</button>

export function Book() {
  const { vehicles, addVehicle, addBooking, addAddress, addresses = [], plan } = useStore(); const nav = useNavigate(); const [qs] = useSearchParams()
  const first = qs.get('service') === 'emergency' ? 'emergency' : ''
  const [i, setI] = useState(first ? 1 : 0); const [pay, setPay] = useState(false); const [method, setMethod] = useState(''); const [done, setDone] = useState(null)
  const [nv, setNv] = useState({ model: '', plate: '' }); const [save, setSave] = useState(false); const [period, setPeriod] = useState('Morning')
  const [f, setF] = useState({ vehicleId: vehicles[0]?.id || '', hub: '', address: '', access: '', when: '', date: '', slot: '', kwh: 30, coverage: plan ? 'plan' : 'pay', notes: '', service: first, ...(first ? { when: 'now' } : {}) })
  const set = (patch) => setF((p) => ({ ...p, ...patch }))
  const v = vehicles.find((x) => x.id === f.vehicleId)
  const now = f.when === 'now', usePlan = f.coverage === 'plan', emg = f.service === 'emergency'
  const cost = f.kwh * RATE, rush = emg ? EMERGENCY_FEE : 0, total = cost + FEE + rush
  const short = usePlan && (!plan || plan.left < f.kwh)
  const timeOk = f.when && !short && (now || (f.date && f.slot && startOf(f) > Date.now()))
  const ok = [f.service, v, f.hub && f.address.trim(), timeOk, true, true][i]
  const when = emg ? 'Emergency · dispatched immediately' : now ? 'Today, as soon as possible' : f.date && f.slot ? `${fmt(f.date)} at ${f.slot}` : ''

  const confirm = () => {
    if (save && !addresses.some((a) => a.address === f.address)) addAddress({ address: f.address, access: f.access })
    const at = now ? { date: today(), slot: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) } : {}
    setDone(addBooking({ ...f, ...at, amount: usePlan ? 0 : total, vehicle: `${v.model} · ${v.plate}` }))
  }
  const next = () => { if (i < 5) setI(i + 1); else if (usePlan) confirm(); else setPay(true) }

  if (done) return (<div className="bk card pad bk-done">
    <i>✓</i><h1>{emg ? 'Help is on the way' : usePlan ? 'Booking Confirmed!' : 'Payment Successful'}</h1><p>{emg ? 'Your emergency request has been sent. The nearest unit is being dispatched to you.' : 'Your EV charging session has been booked.'}</p>
    <Row l="Booking Reference" v={done.ref} /><Row l="Vehicle" v={done.vehicle} /><Row l="Location" v={done.address} /><Row l="Charging Amount" v={done.kwh + ' kWh'} />
    {!usePlan && <Row l="Total Paid" v={naira(done.amount)} />}
    <button className="btn btn-green" onClick={() => nav('/app/bookings/' + done.id)}>View Booking Details</button>
    <Link to="/app" className="btn btn-ghost-d">Back to Home</Link>
  </div>)

  if (pay) return (<div className="bk">
    <div className="ph"><div><h1>Complete Payment</h1><p>Review your booking and pay to confirm it.</p></div></div>
    <div className="card pad"><Row l="Vehicle" v={`${v.model} · ${v.plate}`} /><Row l="KleanCharge Centre" v={f.hub} /><Row l="Date & Time" v={when} />
      <div className="est"><Row l={`Charging Cost (${f.kwh} kWh)`} v={naira(cost)} /><Row l="Service Fee" v={naira(FEE)} />{emg && <Row l="Emergency Priority Fee" v={naira(EMERGENCY_FEE)} />}<Row l="Total Payable" v={naira(total)} /></div>
      <h4>Choose Payment Method</h4>{['Pay with Card', 'Bank Transfer'].map((m) => <Radio key={m} on={method === m} onClick={() => setMethod(m)}><b>{m}</b></Radio>)}</div>
    <div className="actions"><button className="btn btn-ghost-d" onClick={() => setPay(false)}>Back</button><button className="btn btn-green" disabled={!method} onClick={confirm}>Pay {naira(total)}</button></div>
  </div>)

  const review = [[0, 'Service', f.service && SERVICES[f.service].name + ' charging'], [3, 'Request Type', when], [2, 'KleanCharge Center', f.hub], [1, 'Vehicle', v && `${v.model} · ${v.plate}`], [2, 'Location', f.address], [3, 'Charging Amount', f.kwh + ' kWh'], [3, 'Charge With', usePlan ? 'My Plan' : 'Pay Per Use'], [4, 'Additional Instructions', f.notes || 'None']]

  return (<div className="bk">
    <ol className="stepper">{STEPS.map((s0, k) => { const s = k === 3 && emg ? 'Dispatch' : s0; return <li key={s} className={k === i ? 'on' : k < i ? 'done' : ''}><span>{k < i ? '✓' : k + 1}</span>{s}</li> })}</ol>
    <div className="ph"><div><h1>{emg ? 'Emergency Charge' : 'Book a Charging Session'}</h1><p>{emg ? 'Stuck and out of charge? We will send the nearest unit to you.' : 'Request EV charging at your location, on a schedule or in an emergency.'}</p></div></div>
    <div className="card pad">
      {i === 0 && <><h3>Select Service Type</h3>
        <Radio on={f.service === 'ondemand'} onClick={() => set({ service: 'ondemand', when: 'later' })}><b>On-Demand Charging</b><small>Schedule a date and time slot. Best for planned charging at home, the office or your depot.</small></Radio>
        <Radio on={emg} onClick={() => set({ service: 'emergency', when: 'now', date: '', slot: '' })}><b>Emergency Charging <em className="bk-urgent">Right now</em></b><small>Stuck on the road or in a car park? We dispatch the nearest unit immediately.</small></Radio>
        {plan && <p className="note">Your {plan.name} plan covers both services. {plan.left} kWh left this month.</p>}</>}
      {i === 1 && <><h3>Select Vehicle</h3>{vehicles.map((x) => <Radio key={x.id} on={f.vehicleId === x.id} onClick={() => set({ vehicleId: x.id })}><b>{x.model}</b><small>{x.plate}</small></Radio>)}
        <div className="inline"><input placeholder="Model e.g. Tesla Model 3" value={nv.model} onChange={(e) => setNv({ ...nv, model: e.target.value })} /><input placeholder="Plate e.g. ABC-123XY" value={nv.plate} onChange={(e) => setNv({ ...nv, plate: e.target.value })} />
          <button className="btn btn-ghost-d sm" disabled={!nv.model || !nv.plate} onClick={() => { set({ vehicleId: addVehicle(nv) }); setNv({ model: '', plate: '' }) }}>+ Add Vehicle</button></div></>}
      {i === 2 && <><h3>Select KleanCharge Area</h3>{HUBS.map((h) => <Radio key={h} on={f.hub === h} onClick={() => set({ hub: h })}><b>{h}</b></Radio>)}
        {addresses.length > 0 && <><h4>Saved Addresses</h4>{addresses.map((a) => <Radio key={a.id} on={f.address === a.address} onClick={() => set({ address: a.address, access: a.access })}><b>{a.address}</b></Radio>)}</>}
        <div className="form"><label>Address *<input value={f.address} onChange={(e) => set({ address: e.target.value })} placeholder="Enter your full address" /></label>
          <label>Access Notes (optional)<textarea rows="2" value={f.access} onChange={(e) => set({ access: e.target.value })} placeholder="e.g. gate code, parking level, landmark" /></label></div>
        <label className="bk-save"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} /> Save as a new address</label></>}
      {i === 3 && <><h3>{emg ? 'Emergency Dispatch' : 'Choose Service Time'}</h3>
        {emg ? <div className="bk-sos"><b>Dispatched immediately</b><p>We assign the closest available unit as soon as you confirm. Keep your phone on so the driver can reach you, and stay with your vehicle.</p></div> : <>
          <div className="form"><label>Select Date<input type="date" min={today()} value={f.date} onChange={(e) => set({ date: e.target.value, slot: '' })} /></label></div>
          <h4>Select Time Slot</h4><div className="bk-grid">{Object.keys(PERIODS).map((p) => <Chip key={p} on={period === p} onClick={() => setPeriod(p)}>{p}</Chip>)}</div>
          <div className="bk-grid">{PERIODS[period].map((t) => <Chip key={t} on={f.slot === t} disabled={!f.date || startOf({ date: f.date, slot: t }) <= Date.now()} onClick={() => set({ slot: t })}>{t}</Chip>)}</div></>}
        <h4>Charge with</h4><div className="bk-grid"><Chip on={usePlan} disabled={!plan} onClick={() => set({ coverage: 'plan' })}>Use My Plan{plan ? ` · ${plan.left} kWh left` : ' · no plan'}</Chip><Chip on={!usePlan} onClick={() => set({ coverage: 'pay' })}>Pay per use</Chip></div>
        <h4>How much charge do you need?</h4><div className="bk-grid">{[10, 20, 30, 40].map((k) => <Chip key={k} on={f.kwh === k} onClick={() => set({ kwh: k })}>{k} kWh</Chip>)}</div>
        {emg && !usePlan && <p className="note">Pay-per-use emergency requests include a {naira(EMERGENCY_FEE)} priority fee. Plan members pay no extra fee.</p>}
        {short && <p className="note">Your plan doesn’t have {f.kwh} kWh left. Choose less or pay per use.</p>}</>}
      {i === 4 && <><h3>{emg ? 'What happened?' : 'Additional Instructions'} <small>Optional</small></h3><div className="form"><label>Special instructions<textarea rows="5" maxLength="500" value={f.notes} onChange={(e) => set({ notes: e.target.value })} placeholder={emg ? 'e.g. battery at 2%, hazard lights on, left lane' : 'e.g. charging port is at the rear right side'} /></label></div></>}
      {i === 5 && <><h3>Review Booking</h3>{review.map(([step, l, val]) => <div className="bk-rev" key={l}><Row l={l} v={val} /><button type="button" onClick={() => setI(step)}>Edit</button></div>)}
        {!usePlan && <div className="est"><Row l="Estimated Charge" v={naira(total)} /></div>}</>}
    </div>
    <div className="actions">{i > 0 && <button className="btn btn-ghost-d" onClick={() => setI(i - 1)}>Back</button>}<button className="btn btn-green" disabled={!ok} onClick={next}>{i === 5 ? 'Confirm Booking' : 'Continue'}</button></div>
  </div>)
}
