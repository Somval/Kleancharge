import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function Overview() {
  const { bookings, refunds, drivers, audit, custName, assign } = useAdmin(); const today = iso(0)
  const k = useMemo(() => {
    const days = [...Array(7)].map((_, i) => { const d = iso(i - 3); return { l: day(d), v: bookings.filter((b) => b.date === d && b.status !== 'Cancelled').length, today: d === today } })
    const rev = bookings.filter((b) => b.status === 'Completed' && b.coverage === 'pay' && b.date >= iso(-30)).reduce((s, b) => s + b.amount, 0)
    const un = bookings.filter((b) => b.status === 'Confirmed' && !b.driverId && b.date >= today).sort((a, b) => (b.service === 'emergency') - (a.service === 'emergency') || slotKey(a).localeCompare(slotKey(b)))
    const st = ['Confirmed', 'Assigned', 'En Route', 'In Service', 'Completed', 'Cancelled'].map((l, i) => ({ l, c: ['#8fd14f', '#4a9a2a', '#e6c35c', '#c9961a', '#2d5a0f', '#d9695a'][i], v: bookings.filter((b) => b.status === l && b.date >= iso(-6)).length }))
    return { days, rev, un, st, tb: bookings.filter((b) => b.date === today && b.status !== 'Cancelled').length, sos: bookings.filter((b) => b.service === 'emergency' && !['Completed', 'Cancelled'].includes(b.status)).length, act: bookings.filter((b) => ['En Route', 'In Service'].includes(b.status)).length }
  }, [bookings])
  const pend = refunds.filter((r) => r.status === 'Pending')
  const free = drivers.filter((d) => !d.offDuty && !bookings.some((b) => b.driverId === d.id && ACTIVE.includes(b.status))).length
  return (<>
    <Head t="Operations overview" p={`${fmt(today)} · live snapshot of bookings, drivers and refunds`}><Link to="/admin/bookings" className="btn btn-green sm">Manage bookings</Link></Head>
    <div className="kpi4 kpi5">
      {[['Bookings today', k.tb, 'calendar', ''], ['Active sessions', k.act, 'bolt', `${free} driver${free === 1 ? '' : 's'} free`], ['Emergency requests', k.sos, 'bolt', k.sos ? 'Open, respond first' : 'None open'], ['Needs a driver', k.un.length, 'truck', k.un.length ? 'Assign now' : 'All covered'], ['Pending refunds', pend.length, 'wallet', naira(pend.reduce((s, r) => s + r.amount, 0))]].map(([l, v, ic, s]) => <div className="kpi col stat" key={l}><span className="si"><Icon n={ic} size={18} /></span><small>{l}</small><b className="big2">{v}</b><span>{s || '\u00a0'}</span></div>)}
    </div>
    <div className="dgrid">
      <section className="panel"><div className="panel-h"><h3>Bookings, 7-day window</h3><span className="muted2">Pay-per-use revenue (30d): <b>{naira(k.rev)}</b></span></div><Bars data={k.days} /></section>
      <section className="panel"><h3>Status mix, last 7 days</h3><Donut parts={k.st} /></section>
    </div>
    <div className="dgrid">
      <section className="panel"><div className="panel-h"><h3>Needs a driver</h3><Link to="/admin/bookings" className="lnk">View bookings</Link></div>
        {k.un.length ? <div className="tbl scroll" style={{ '--cols': '1fr 1.2fr 1.2fr 1.3fr' }}><div className="tr th"><span>Booking</span><span>When</span><span>Hub</span><span>Assign</span></div>
          {k.un.slice(0, 5).map((b) => <div className="tr" key={b.id}><span><b>{b.ref}{b.service === 'emergency' && <em className="sos-tag">Emergency</em>}</b><small>{custName(b.customerId)}</small></span><span>{fmt(b.date)}<small>{b.slot}</small></span><span>{b.hub.replace('KleanCharge – ', '')}</span><span><Sel v="" set={(v) => assign(b.id, v)} all="Select driver" opts={drivers.filter((d) => d.hub === b.hub && !d.offDuty).map((d) => ({ v: d.id, l: d.name }))} /></span></div>)}</div>
          : <div className="empty"><Icon n="check" size={28} /><b>Every upcoming booking has a driver</b></div>}</section>
      <section className="panel"><h3>Recent activity</h3><ul className="feed">{audit.slice(0, 7).map((a, i) => <li key={i}><i /><div>{a.msg}<small>{new Date(a.t).toLocaleString('en-NG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</small></div></li>)}</ul></section>
    </div>
  </>)
}
