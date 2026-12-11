import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'
import { Radio, Modal, Row, today, openSlots, NAV, Status, BookingRows, STEPS, REASONS } from './shared.jsx'

export function Bookings() {
  const { bookings } = useStore(); const [k, setK] = useState('up')
  const f = { up: (b) => !['Cancelled', 'Completed'].includes(b.status), past: (b) => b.status === 'Completed', can: (b) => b.status === 'Cancelled' }[k]
  return (<><div className="ph"><div><h1>Bookings</h1><p>Manage every charging session.</p></div><Link to="/app/book" className="btn btn-green"><Icon n="plus" size={16} /> New booking</Link></div>
    <div className="seg">{[['up', 'Upcoming'], ['past', 'Completed'], ['can', 'Cancelled']].map(([x, l]) => <button key={x} className={k === x ? 'on' : ''} onClick={() => setK(x)}>{l}</button>)}</div>
    <section className="panel flush"><BookingRows list={bookings.filter(f)} /></section></>)
}
