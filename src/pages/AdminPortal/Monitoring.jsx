import { useEffect, useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { readErrors, clearErrors } from '../../data/errorLog.js'
import { naira } from '../../context/StoreContext.jsx'
import { Link } from 'react-router-dom'
import { Pill, Toggle, Head, Sel } from './shared.jsx'

const TABS = ['System health', 'API monitoring', 'Server status', 'Integrations', 'Payment gateways', 'Application errors', 'System notifications', 'Operational alerts']
const DAY = 864e5, QUOTA = 5000000
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' })
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago' }
const ms = (d) => +new Date(d + 'T12:00:00')
const INTEGRATIONS = [['Payment gateway (Paystack or Flutterwave)', 'Card payments and automatic confirmation', 'A backend to create and verify payments'], ['Email service', 'Receipts, ticket replies and notifications', 'An email provider and a backend to send'], ['SMS gateway', 'Booking and driver text messages', 'An SMS provider and a backend to send'], ['Push notifications', 'App alerts for customers and drivers', 'The mobile apps and a push service'], ['Google Maps', 'Maps inside the portal', 'Currently links out to Google Maps. An embedded map needs an API key on a backend'], ['GPS tracking', 'Live van positions', 'The driver app sending locations to a backend'], ['Charger / OCPP', 'Live charger status and control', 'An OCPP server connected to the chargers']]

export function Monitoring() {
  const A = useAdmin(), now = Date.now()
  const [tab, setTab] = useState('System health'), [online, setOnline] = useState(typeof navigator === 'undefined' || navigator.onLine !== false), [errs, setErrs] = useState(readErrors()), [busy, setBusy] = useState(false), [url, setUrl] = useState(A.monitor.apiUrl), [dis, setDis] = useState(false)
  useEffect(() => { const on = () => setOnline(true), off = () => setOnline(false); window.addEventListener('online', on); window.addEventListener('offline', off); const t = setInterval(() => setErrs(readErrors()), 5000); return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); clearInterval(t) } }, [])
  const check = async () => { const u = A.monitor.apiUrl; if (!u) return; setBusy(true); const t0 = performance.now(), ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 5000)
    try { const r = await fetch(u, { signal: ctl.signal, cache: 'no-store' }); A.addApiCheck({ at: Date.now(), ok: r.ok, ms: Math.round(performance.now() - t0), status: r.status }) } catch (e) { A.addApiCheck({ at: Date.now(), ok: false, ms: Math.round(performance.now() - t0), error: e.name === 'AbortError' ? 'Timed out after 5 seconds' : 'Unreachable or blocked' }) } finally { clearTimeout(to); setBusy(false) } }
  useEffect(() => { if (!A.monitor.auto || !A.monitor.apiUrl) return; const t = setInterval(check, 60000); return () => clearInterval(t) }, [A.monitor.auto, A.monitor.apiUrl])

  // health checks run on the data held in this browser
  const ids = (l) => new Set(l.map((x) => x.id))
  const C = ids(A.customers), B = ids(A.bookings), H = new Set(A.hubs.map((h) => h.name)), HI = ids(A.hubs), D = ids(A.drivers), R = ids(A.roles)
  const integ = [['Bookings with an unknown customer', A.bookings.filter((b) => !C.has(b.customerId)).map((b) => b.ref)], ['Bookings at an unknown station', A.bookings.filter((b) => !H.has(b.hub)).map((b) => b.ref)], ['Bookings with a missing driver', A.bookings.filter((b) => b.driverId && !D.has(b.driverId)).map((b) => b.ref)], ['Sessions with a missing booking', A.sessions.filter((s) => !B.has(s.bookingId)).map((s) => s.id)], ['Booking payments with a missing booking', A.payments.filter((p) => p.bookingId && !B.has(p.bookingId)).map((p) => p.ref)], ['Payments with an unknown customer', A.payments.filter((p) => p.customerId && !C.has(p.customerId)).map((p) => p.ref)], ['Refunds with a missing booking', A.refunds.filter((r) => r.bookingId && !B.has(r.bookingId)).map((r) => r.id)], ['Charging points at an unknown station', A.chargers.filter((c) => !HI.has(c.hubId)).map((c) => c.code)], ['Subscriptions for an unknown customer', A.subscriptions.filter((s) => !C.has(s.customerId)).map((s) => s.id)], ['Wallet entries for an unknown customer', A.walletTx.filter((t) => !C.has(t.customerId)).map((t) => t.ref)], ['Vehicles with an unknown owner', A.vehicles.filter((v) => !C.has(v.ownerId)).map((v) => v.plate)], ['Tickets for an unknown customer', A.tickets.filter((t) => !C.has(t.customerId)).map((t) => t.ref)], ['Administrators or staff with a missing role', [...A.admins, ...A.staff].filter((x) => x.roleId && !R.has(x.roleId)).map((x) => x.name)], ['Customers sharing an email', A.customers.filter((c, i) => c.email && A.customers.findIndex((x) => x.email.toLowerCase() === c.email.toLowerCase()) !== i).map((c) => c.email)]]
  const size = (() => { try { return Object.keys(localStorage).filter((k) => k.startsWith('kc')).reduce((s, k) => s + k.length + (localStorage.getItem(k) || '').length, 0) } catch { return 0 } })(), use = size / QUOTA
  const bad = integ.filter(([, l]) => l.length).length
  const checks = [['Internet connection', online ? 'OK' : 'Failed', online ? 'This device is online.' : 'This device is offline.'], ['Browser storage', use > 0.9 ? 'Failed' : use > 0.7 ? 'Warning' : 'OK', `${(size / 1000).toFixed(0)} KB used of about ${QUOTA / 1000} KB (${Math.round(use * 100)}%).`], ['Data consistency', bad ? 'Warning' : 'OK', bad ? `${bad} of ${integ.length} checks found problems.` : `All ${integ.length} checks passed.`], ['Application errors', errs.filter((e) => e.at > now - DAY).length > 5 ? 'Warning' : 'OK', `${errs.filter((e) => e.at > now - DAY).length} in the last 24 hours.`], ['Backend API', A.monitor.apiUrl ? (A.monitor.checks[0]?.ok ? 'OK' : A.monitor.checks[0] ? 'Failed' : 'Warning') : 'Not connected', A.monitor.apiUrl ? (A.monitor.checks[0] ? `Last check ${ago(A.monitor.checks[0].at)}.` : 'Not checked yet.') : 'No backend is configured. All data is kept in this browser.']]
  const overall = checks.some(([, s]) => s === 'Failed') ? 'Problem' : checks.some(([, s]) => s === 'Warning') ? 'Needs attention' : 'Healthy'
  const ck = A.monitor.checks, up = ck.length ? Math.round((ck.filter((c) => c.ok).length / ck.length) * 100) : null, avg = ck.filter((c) => c.ok).length ? Math.round(ck.filter((c) => c.ok).reduce((s, c) => s + c.ms, 0) / ck.filter((c) => c.ok).length) : null

  // payment gateways
  const gw = (g) => { const l = A.payments.filter((p) => p.gateway === g && p.kind !== 'Wallet funding'), d = l.filter((p) => p.createdAt > now - 7 * DAY), s = d.filter((p) => p.status === 'Successful').length, f = d.filter((p) => p.status === 'Failed').length; return { n: l.length, last: l.sort((a, b) => b.createdAt - a.createdAt)[0]?.createdAt, rate: s + f >= 5 ? Math.round((s / (s + f)) * 100) : null, fails24: l.filter((p) => p.status === 'Failed' && p.createdAt > now - DAY).length } }
  const stale = A.payments.filter((p) => p.status === 'Pending' && now - p.createdAt > DAY).length

  // notifications and alerts
  const sys = [use > 0.7 && { id: 'storage', level: use > 0.9 ? 'High' : 'Medium', text: `Browser storage is ${Math.round(use * 100)}% full. Old records may stop saving.` }, bad > 0 && { id: 'integrity:' + bad, level: 'Medium', text: `${bad} data consistency check${bad === 1 ? '' : 's'} found problems. Open System health to see them.` }, errs.length > 0 && { id: 'err:' + errs[0].at, level: 'Low', text: `${errs.length} application error${errs.length === 1 ? '' : 's'} recorded. The latest was ${ago(errs[0].at)}.` }, !A.monitor.apiUrl && { id: 'noapi', level: 'Low', text: 'No backend API is configured, so data lives only in this browser.' }, A.gateway.Paystack.enabled || A.gateway.Flutterwave.enabled ? { id: 'simpay', level: 'Low', text: 'The payment gateway is not connected. Card payments are simulated.' } : { id: 'nogw', level: 'Medium', text: 'No payment gateway is switched on.' }, stale > 0 && { id: 'stale:' + stale, level: 'Medium', text: `${stale} payment${stale === 1 ? ' has' : 's have'} been pending for over 24 hours.` }].filter(Boolean)
  const sysShown = sys.filter((n) => !A.sysDismissed[n.id])
  const exp = (s) => (s.kwhRequested / s.powerKw) * 36e5, mins = A.bookings.filter((b) => ['Confirmed'].includes(b.status) && !b.driverId && ms(b.date) <= now + DAY)
  const ops = [
    [A.bookings.filter((b) => b.service === 'emergency' && !['Completed', 'Cancelled'].includes(b.status)).length, 'High', 'emergency request(s) still open', '/admin/field-operations'],
    [mins.length, 'Medium', 'booking(s) due soon with no driver', '/admin/field-operations'],
    [A.sessions.filter((s) => s.status === 'Active' && now - s.startedAt > exp(s) * 2).length, 'Medium', 'charging session(s) running much longer than expected', '/admin/sessions'],
    [A.incidents.filter((i) => i.status !== 'Resolved' && i.severity === 'High').length, 'High', 'high-severity incident(s) open', '/admin/field-operations'],
    [A.hubs.filter((h) => !h.active || h.status !== 'Operational').length, 'Medium', 'station(s) paused, offline or in maintenance', '/admin/stations'],
    [A.chargers.filter((c) => c.status !== 'Operational').length, 'Medium', 'charging point(s) faulty, offline or in maintenance', '/admin/charging-points'],
    [A.hubs.filter((h) => A.bookings.some((b) => b.hub === h.name && b.date === new Date().toISOString().slice(0, 10) && !['Completed', 'Cancelled'].includes(b.status)) && !A.drivers.some((d) => d.hub === h.name && d.status === 'Active' && d.verified && !d.offDuty)).length, 'High', 'station(s) with jobs today and no driver on duty', '/admin/drivers'],
    [A.refunds.filter((r) => r.status === 'Pending' && now - r.createdAt > 2 * DAY).length, 'Medium', 'refund(s) pending for over 2 days', '/admin/refunds'],
    [A.tickets.filter((t) => t.status === 'Open' && ['High', 'Urgent'].includes(t.priority) && now - t.updatedAt > 4 * 36e5).length, 'Medium', 'urgent or high-priority ticket(s) waiting over 4 hours', '/admin/support'],
    [A.disputes.filter((d) => d.status !== 'Resolved' && now - d.createdAt > 3 * DAY).length, 'Medium', 'dispute(s) open for over 3 days', '/admin/disputes'],
    [A.subscriptions.filter((s) => s.status === 'Active' && s.renewsOn && ms(s.renewsOn) < now - DAY).length, 'Low', 'subscription(s) overdue for renewal', '/admin/subscriptions'],
  ].filter(([n]) => n > 0)
  const errGroups = Object.values(errs.reduce((m, e) => ({ ...m, [e.msg]: { ...e, n: (m[e.msg]?.n || 0) + 1, first: e.at } }), {}))
  const Row = ({ label, status, detail, extra }) => <div className="mini"><b>{label}<small>{detail}</small></b><Pill s={status} />{extra}</div>
  return (<>
    <Head t="System monitoring & alerts" p={`System status: ${overall}${ops.length ? ` · ${ops.length} operational alert${ops.length === 1 ? '' : 's'}` : ''}`} />
    <div className="bk-grid tabs4" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'System health' && <><section className="panel"><div className="panel-h"><h3>Overall: {overall}</h3></div>{checks.map(([l, s, d]) => <Row key={l} label={l} status={s} detail={d} />)}</section>
      <section className="panel"><h3>Data consistency checks</h3>{integ.map(([l, list]) => <Row key={l} label={l} status={list.length ? 'Warning' : 'OK'} detail={list.length ? `${list.length} found, for example ${list.slice(0, 3).join(', ')}` : 'None found'} />)}</section></>}
    {tab === 'API monitoring' && <section className="panel"><h3>Backend API</h3>
      
      <form className="inline" onSubmit={(e) => { e.preventDefault(); A.setMonitor({ apiUrl: url.trim(), auto: url.trim() ? A.monitor.auto : false }) }}><input placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} /><button className="btn btn-ghost-d sm" disabled={url.trim() === A.monitor.apiUrl}>Save address</button></form>
      {A.monitor.apiUrl ? <><div className="actions"><button className="btn btn-green sm" disabled={busy} onClick={check}>{busy ? 'Checking…' : 'Check now'}</button></div>
        <div className="mini"><b>Check every minute while this page is open</b><Toggle on={A.monitor.auto} onChange={(v) => A.setMonitor({ auto: v })} label="Auto check" /></div>
        <div className="kpi4" style={{ margin: '.8rem 0' }}>{[['Last check', ck[0] ? (ck[0].ok ? 'Up' : 'Down') : '—'], ['Uptime (recent checks)', up === null ? '—' : up + '%'], ['Average speed', avg === null ? '—' : avg + ' ms'], ['Checks recorded', ck.length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
        {ck.slice(0, 15).map((c, k) => <div className="mini" key={k}><b>{time(c.at)}</b><span>{c.ok ? `Responded ${c.status} in ${c.ms} ms` : c.error || `Responded ${c.status}`}</span><Pill s={c.ok ? 'OK' : 'Failed'} /></div>)}</> : <p>No address saved.</p>}</section>}
    {tab === 'Server status' && <section className="panel"><h3>Components</h3>
      <Row label="Web app" status="OK" detail="You are using it now. It is served as a static site." />
      <Row label="API server" status={A.monitor.apiUrl ? (ck[0] ? (ck[0].ok ? 'OK' : 'Failed') : 'Warning') : 'Not connected'} detail={A.monitor.apiUrl ? (ck[0] ? `Last checked ${ago(ck[0].at)}` : 'Not checked yet. Use Check now under API monitoring.') : 'No backend configured'} />
      <Row label="Database" status="Not connected" detail="Records are stored in this browser only" />
      <Row label="Charger (OCPP) server" status="Not connected" detail="Charger status is entered by hand" />
      <Row label="Browser" status={online ? 'OK' : 'Failed'} detail={online ? 'Online' : 'Offline'} extra={null} />
      
      </section>}
    {tab === 'Integrations' && <section className="panel"><h3>Integrations</h3>{INTEGRATIONS.map(([n, why, need]) => <Row key={n} label={n} status="Not connected" detail={`${why}. Needs: ${need}.`} />)}</section>}
    {tab === 'Payment gateways' && <><section className="panel"><h3>Gateways</h3>{['Paystack', 'Flutterwave'].map((g) => { const s = gw(g), cfg = A.gateway[g]; return <div key={g}><Row label={`${g}${A.gateway.default === g ? ' (default)' : ''}`} status={!cfg.enabled ? 'Inactive' : s.rate !== null && s.rate < 90 ? 'Warning' : 'Not connected'} detail={`${cfg.enabled ? 'On' : 'Off'} · ${cfg.mode} mode · ${s.n} payment${s.n === 1 ? '' : 's'} recorded · last ${s.last ? ago(s.last) : 'never'} · ${s.rate === null ? 'success rate shown after 5 payments in 7 days' : s.rate + '% success over 7 days'} · ${s.fails24} failed in 24 hours`} /></div> })}</section>
      <section className="panel"><h3>Bank transfers</h3><Row label="Transfers waiting over 24 hours" status={stale ? 'Warning' : 'OK'} detail={stale ? `${stale} awaiting confirmation. Open Payments to confirm them.` : 'None waiting'} />
      
      </section></>}
    {tab === 'Application errors' && <section className="panel"><div className="panel-h"><h3>Errors recorded in this browser</h3><div className="actions"><button className="btn btn-ghost-d sm" onClick={() => setTimeout(() => { throw new Error('Test error from System monitoring') }, 0)}>Record a test error</button><button className="btn btn-ghost-d sm" disabled={!errs.length} onClick={() => { clearErrors(); setErrs([]) }}>Clear</button></div></div>
      {errGroups.map((e) => <div className="mini" key={e.msg}><b>{e.msg}<small>{e.src || e.path}</small></b><span>{e.n}× · latest {time(e.at)}</span><span style={{ whiteSpace: 'pre-line', fontSize: '.8em' }}>{e.stack}</span></div>)}
      {!errs.length && <div className="empty"><Icon n="check" size={28} /><b>No errors recorded</b></div>}<p className="note">Only errors on this device are recorded here. Errors on customers' phones need a backend error service.</p></section>}
    {tab === 'System notifications' && <section className="panel"><h3>System notifications</h3>{sysShown.map((n) => <div className="mini" key={n.id}><b>{n.text}</b><Pill s={n.level} /><button className="link" onClick={() => A.dismissSys(n.id)}>Dismiss</button></div>)}{!sysShown.length && <div className="empty"><Icon n="check" size={28} /><b>No system notifications</b></div>}
      {sys.length > sysShown.length && <button className="link" onClick={() => sys.forEach((n) => A.dismissSys(n.id, false))}>Show {sys.length - sysShown.length} dismissed</button>}</section>}
    {tab === 'Operational alerts' && <section className="panel"><h3>Operational alerts</h3>{ops.map(([n, lv, t, to]) => <div className="mini" key={t}><b>{n} {t}</b><Pill s={lv} /><Link className="link" to={to}>Open</Link></div>)}{!ops.length && <div className="empty"><Icon n="check" size={28} /><b>Nothing needs attention right now</b></div>}</section>}
  </>)
}
