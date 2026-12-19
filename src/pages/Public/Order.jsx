import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, RATE, FEE, EMERGENCY_FEE, naira, fmt, startOf } from '../../context/StoreContext.jsx'
import '../../styles/order.css'

const blank = { service: 'ondemand', name: '', phone: '', email: '', vehicle: '', plate: '', hub: '', address: '', date: '', slot: '', kwh: 30, method: 'Card', promo: '' }
const today = () => new Date().toISOString().slice(0, 10)

export function Order() {
  const A = useAdmin()
  const [f, setF] = useState(blank), [done, setDone] = useState(null), [err, setErr] = useState(false)
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })
  const emg = f.service === 'emergency'
  const q = A.quote({ service: f.service, hub: f.hub, date: f.date, slot: f.slot, kwh: f.kwh, code: f.promo }), total = q.total
  const hubs = A.hubs.filter((h) => h.active).map((h) => h.name)

  const submit = (e) => {
    e.preventDefault()
    if (!emg && startOf(f) <= Date.now()) return setErr(true)
    const at = emg ? { date: today(), slot: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) } : {}
    setDone(A.addOrder({ ...f, ...at, amount: total }))
  }

  if (done) return (<div className="od od-done">
    <h1>{done.method === 'Card' ? 'Payment successful' : 'Order received'}</h1>
    <p>{done.service === 'emergency' ? 'Your emergency request has been sent.' : `You are booked for ${fmt(done.date)}, ${done.slot}.`} Keep this reference:</p>
    <b className="od-ref">{done.ref}</b>
    <p>{done.kwh} kWh · {naira(done.amount)} {done.method === 'Card' ? 'paid' : 'to pay by bank transfer. We confirm your booking once the transfer is received.'}</p>
    <Link to="/" className="btn btn-green">Back to home</Link>
  </div>)

  return (<div className="od">
    <h1>Order a one-time charge</h1>
    <p>No account and no subscription. Pay once for this charge.</p>
    <form onSubmit={submit}>
      <div className="od-two">{[['ondemand', 'On-Demand', 'Pick a date and time'], ['emergency', 'Emergency', 'Send help now']].map(([id, t, d]) =>
        <button type="button" key={id} aria-pressed={f.service === id} className={f.service === id ? 'on' : ''} onClick={() => setF({ ...f, service: id })}><b>{t}</b><small>{d}</small></button>)}</div>
      <label>Full name<input required {...bind('name')} /></label>
      <label>Phone number<input required type="tel" {...bind('phone')} /></label>
      <label>Email (for your receipt)<input required type="email" {...bind('email')} /></label>
      <label>Vehicle model<input required placeholder="e.g. BYD Atto 3" {...bind('vehicle')} /></label>
      <label>Plate number<input required {...bind('plate')} /></label>
      <label>Nearest hub<select required {...bind('hub')}><option value="">Select hub</option>{(hubs.length ? hubs : HUBS).map((h) => <option key={h}>{h}</option>)}</select></label>
      <label className="od-wide">Charging address<input required {...bind('address')} /></label>
      {!emg && <><label>Date<input required type="date" min={today()} {...bind('date')} /></label>
        <label>Time<select required {...bind('slot')}><option value="">Select time</option>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></label></>}
      <label>Amount of charge<select value={f.kwh} onChange={(e) => setF({ ...f, kwh: +e.target.value })}>{[10, 20, 30, 40].map((k) => <option key={k} value={k}>{k} kWh</option>)}</select></label>
      <label>Payment method<select {...bind('method')}>{A.paymentMethods.filter((m) => m.enabled && m.name !== 'Wallet').map((m) => <option key={m.name} value={m.name}>{m.name === 'Card' ? 'Pay with Card' : m.name}</option>)}</select></label>
      <label>Promo code (optional)<input value={f.promo} onChange={(e) => setF({ ...f, promo: e.target.value.toUpperCase() })} /></label>
      {q.promo && <p className="od-wide" role="status">{q.promo}</p>}
      <dl className="od-wide">
        {q.lines.map((l, k) => <div key={k}><dt>{l.label}</dt><dd>{l.amount < 0 ? '−' : ''}{naira(Math.abs(l.amount))}</dd></div>)}
        <div className="od-total"><dt>Total</dt><dd>{naira(total)}</dd></div>
      </dl>
      {err && <p className="od-wide" role="alert">Please choose a time in the future.</p>}
      <button className="btn btn-green od-wide">{f.method === 'Card' ? 'Pay' : 'Place order'} {naira(total)}</button>
    </form>
  </div>)
}
