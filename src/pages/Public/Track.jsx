import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext.jsx'
import { useStore, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { readOrders, samePhone } from '../../data/orders.js'
import { Row } from '../CustomerPortal/shared.jsx'
import '../../styles/book.css'
import '../../styles/order.css'

export function Track() {
  const A = useAdmin(); const { bookings } = useStore(); const [qs] = useSearchParams()
  const [ref, setRef] = useState(qs.get('ref') || ''); const [phone, setPhone] = useState(''); const [hit, setHit] = useState(null); const [miss, setMiss] = useState(false)
  const find = (e) => {
    e.preventDefault(); const r = ref.trim().toUpperCase()
    const o = readOrders().find((x) => x.ref === r), live = (A?.bookings || []).find((x) => x.ref === r) || bookings.find((x) => x.ref === r)
    // a guest must match the phone on the order; account holders can look up their own bookings by reference
    const ok = o ? samePhone(o.customer?.phone, phone) || bookings.some((x) => x.ref === r) : !!live && bookings.some((x) => x.ref === r)
    const b = ok ? { ...(o || live), ...(live ? { status: live.status } : {}) } : null; setHit(b); setMiss(!b)
  }
  const cur = hit ? STAGES.indexOf(hit.status) : 0
  return (<div className="od"><header className="od-head"><h1>Track your order</h1><p>Enter your order reference and the phone number you used.</p></header>
    <div className="bk"><form className="card pad form" onSubmit={find}><label>Order reference<input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="KC-123456" required /></label>
      <label>Phone number<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone used on the order" /></label><button className="btn btn-green">Find order</button>{miss && <p className="err">No order found. Check the reference and phone number.</p>}</form>
      {hit && <div className="card pad"><h3>{hit.ref}</h3>
        <ol className="stages sm">{STAGES.map((s, i) => <li key={s} className={hit.status !== 'Cancelled' && i <= cur ? 'on' : ''}>{s}</li>)}</ol>
        {hit.status === 'Cancelled' && <p className="note">This order was cancelled.</p>}
        <Row l="Status" v={hit.status} /><Row l="Vehicle" v={hit.vehicle} /><Row l="Location" v={hit.address} /><Row l="When" v={hit.service === 'emergency' ? 'Emergency dispatch' : `${fmt(hit.date)}, ${hit.slot}`} /><Row l="Charge" v={hit.kwh + ' kWh'} />
        {hit.coverage === 'pay' && <Row l="Payment" v={`${naira(hit.amount)} · ${hit.payStatus === 'Pending' ? 'Awaiting transfer' : 'Paid'}`} />}</div>}
      <p className="od-when"><Link to="/order">Order another charge</Link></p></div></div>)
}
