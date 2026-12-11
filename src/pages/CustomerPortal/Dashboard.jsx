import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'
import { Radio, Modal, Row, today, openSlots, NAV, Status, BookingRows, STEPS, REASONS } from './shared.jsx'

export function Dashboard() {
  const { user, plan, bookings } = useStore()
  const live = bookings.filter((b) => !['Cancelled', 'Completed'].includes(b.status)).sort((a, b) => startOf(a) - startOf(b))
  const next = live[0]; const hr = new Date().getHours()
  return (<>
    <div className="ph"><div><h1>{hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'}, {user.name.split(' ')[0]}</h1><p>{user.type === 'fleet' ? `Here's your fleet charging overview${user.category ? ' · ' + user.category : ''}.` : "Here's your charging overview."}</p></div><div className="ph-r"><Link to="/app/book?service=emergency" className="btn btn-sos"><Icon n="bolt" size={16} /> Emergency charge</Link><Link to="/app/book" className="btn btn-green"><Icon n="plus" size={16} /> Schedule a charge</Link></div></div>
    <div className="kpis">
      <div className="kpi">{plan ? <><Ring pct={(plan.left / plan.kwh) * 100} size={96} label={plan.left} sub="kWh" /><div><small>{plan.name} plan</small><b>{plan.left} of {plan.kwh} kWh left</b><span>Renews {plan.renews}</span></div></> : <div><small>Billing</small><b>Pay per use</b><Link to="/app/plans" className="lnk">Choose a plan →</Link></div>}</div>
      <div className="kpi col"><small>Next booking</small>{next ? <><b>{fmt(next.date)}</b><span>{next.slot} · {next.hub}</span><Status s={next.status} /></> : <><b>None scheduled</b><Link to="/app/book" className="lnk">Book now →</Link></>}</div>
      <div className="kpi col"><small>Sessions</small><b>{bookings.length} total</b><span>{live.length} upcoming</span></div>
    </div>
    <div className="dgrid">
      <section className="panel"><div className="panel-h"><h3>Upcoming bookings</h3><Link to="/app/bookings" className="lnk">View all</Link></div><BookingRows list={live.slice(0, 5)} /></section>
      <div className="stack">
        <section className="panel"><h3>Quick actions</h3>{[['/app/book?service=emergency', 'bolt', 'Request emergency charge'], ['/app/vehicles', 'car', user.type === 'fleet' ? 'Manage fleet vehicles' : 'Manage vehicles'], ['/app/plans', 'layers', 'View plans'], ['/contact', 'headset', 'Contact support']].map(([to, ic, l]) => <Link key={l} to={to} className="qa-row"><Icon n={ic} size={18} />{l}<Icon n="arrow" size={14} /></Link>)}</section>
        <section className="panel"><h3>Announcements</h3>{(getAnnouncements().length ? getAnnouncements() : [{ id: 0, title: 'New Charging Station Live!', body: 'You can now charge at our new location in Iyana Iyesi, Ota.' }]).slice(0, 3).map((a) => <div className="ann" key={a.id}><Icon n="bell" size={18} /><div><b>{a.title}</b><p>{a.body}</p></div></div>)}</section>
      </div>
    </div>
  </>)
}
