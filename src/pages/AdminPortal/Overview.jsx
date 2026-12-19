import { Link } from 'react-router-dom'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira, fmt } from '../../context/StoreContext.jsx'
import { iso } from '../../data/adminSeed.js'
import { Head, Pill, Bars, day } from './shared.jsx'

export function Overview() {
  const { bookings, refunds, drivers, hubs, customers, audit, custName, incidents, payments, tickets, disputes } = useAdmin()
  const today = iso(0), open = bookings.filter((b) => !['Completed', 'Cancelled'].includes(b.status))
  const hold = new Set(payments.filter((p) => p.status !== 'Successful').map((p) => p.bookingId))
  const paid = bookings.filter((b) => b.coverage === 'pay' && b.status !== 'Cancelled' && !hold.has(b.id))
  const revSince = (from, to = '9999') => paid.filter((b) => b.date >= from && b.date <= to).reduce((s, b) => s + b.amount, 0)
  const active = bookings.filter((b) => b.status === 'In Service')
  const live = hubs.filter((h) => h.active && h.status === 'Operational')
  const chargers = live.reduce((s, h) => s + h.capacity, 0)
  const free = Math.max(0, chargers - active.filter((b) => live.some((h) => h.name === b.hub)).length)
  const week = [...Array(7)].map((_, i) => { const d = iso(i - 6); return { l: day(d), v: Math.round(revSince(d, d) / 1000), today: d === today } })
  const recent = [...paid].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
  const sos = open.filter((b) => b.service === 'emergency').length
  const noDriver = open.filter((b) => !b.driverId).length
  const pending = refunds.filter((r) => r.status === 'Pending').length
  const off = drivers.filter((d) => d.offDuty).length
  const alerts = [
    [sos, 'open emergency request(s)', '/admin/bookings'],
    [noDriver, 'booking(s) waiting for a driver', '/admin/bookings'],
    [incidents.filter((i) => i.status !== 'Resolved').length, 'open incident(s)', '/admin/field-operations'],
    [tickets.filter((t) => t.status === 'Open').length, 'open support ticket(s)', '/admin/support'],
    [disputes.filter((d) => d.status !== 'Resolved').length, 'unresolved dispute(s)', '/admin/disputes'],
    [pending, 'refund(s) pending review', '/admin/refunds'],
    [hubs.length - live.length, 'station(s) paused', '/admin/hubs'],
    [off, 'driver(s) off duty', '/admin/bookings'],
  ].filter(([n]) => n > 0)
  const kpis = [
    ['Total customers', customers.length, 'users'],
    ['Active charging sessions', active.length, 'bolt'],
    ['Charging stations', hubs.length, 'pin'],
    ['Available chargers', `${free} / ${chargers}`, 'bolt'],
    ['Revenue (30 days)', naira(revSince(iso(-30))), 'wallet'],
  ]
  return (<>
    <Head t="Dashboard" p={`Business overview · ${fmt(today)}`}><Link to="/admin/bookings" className="btn btn-green sm">Manage bookings</Link></Head>
    <div className="kpi4 kpi5">{kpis.map(([l, v, ic]) => <div className="kpi col stat" key={l}><span className="si"><Icon n={ic} size={18} /></span><small>{l}</small><b className="big2">{v}</b></div>)}</div>
    <div className="dgrid">
      <section className="panel"><div className="panel-h"><h3>Revenue, last 7 days (₦ thousands)</h3><span className="muted2">Today: <b>{naira(revSince(today, today))}</b></span></div><Bars data={week} /></section>
      <section className="panel"><h3>Operational alerts</h3>{alerts.length ? alerts.map(([n, t, to]) => <Link key={t} to={to} className="qa-row"><b>{n}</b>{t}<Icon n="arrow" size={14} /></Link>) : <p>All clear.</p>}</section>
    </div>
    <div className="dgrid">
      <section className="panel"><h3>Recent transactions</h3><div className="tbl scroll" style={{ '--cols': '1fr 1.3fr 1fr 1fr' }}><div className="tr th"><span>Reference</span><span>Customer</span><span>Amount</span><span>Status</span></div>
        {recent.map((b) => <div className="tr" key={b.id}><span><b>{b.ref}</b><small>{fmt(b.date)}</small></span><span>{custName(b.customerId)}</span><span>{naira(b.amount)}</span><span><Pill s={b.status} /></span></div>)}</div></section>
      <section className="panel"><h3>Recent activity</h3><ul className="feed">{audit.slice(0, 7).map((a, i) => <li key={i}><i /><div>{a.msg}<small>{new Date(a.t).toLocaleString('en-NG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</small></div></li>)}</ul></section>
    </div>
  </>)
}
