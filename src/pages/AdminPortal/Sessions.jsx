import { useEffect, useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin, progress } from '../../context/AdminContext.jsx'
import { naira, fmt } from '../../context/StoreContext.jsx'
import { Pill, Drawer, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All', 'Active', 'Completed', 'Failed', 'Interrupted', 'Insights']
const WHY = { Interrupted: ['Power cut', 'Customer stopped the charge', 'Vehicle disconnected', 'Driver issue', 'Other'], Failed: ['Charger fault', 'Connector fault', 'Vehicle would not accept charge', 'Payment issue', 'Other'] }
const dur = (ms) => (ms < 6e4 ? 'Under a minute' : ms < 36e5 ? Math.round(ms / 6e4) + ' min' : Math.floor(ms / 36e5) + ' h ' + Math.round((ms % 36e5) / 6e4) + ' min')
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0)

export function Sessions() {
  const A = useAdmin(), [, tick] = useState(0)
  const [tab, setTab] = useState('All'), [q, setQ] = useState(''), [hub, setHub] = useState(''), [sel, setSel] = useState(null), [act, setAct] = useState(null), [why, setWhy] = useState('')
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 15000); return () => clearInterval(t) }, [])
  const ref = (s) => A.bookings.find((b) => b.id === s.bookingId)?.ref || s.id
  const got = (s) => (s.status === 'Active' ? progress(s) : s.kwhDelivered)
  const len = (s) => (s.endedAt || Date.now()) - s.startedAt
  const sorted = [...A.sessions].sort((a, b) => b.startedAt - a.startedAt)
  const count = (t) => sorted.filter((s) => t === 'All' || s.status === t).length
  const list = sorted.filter((s) => (tab === 'All' || s.status === tab) && (!hub || s.hub === hub) && (!q || (ref(s) + s.vehicle + A.custName(s.customerId) + s.chargerCode).toLowerCase().includes(q.toLowerCase())))
  const s = A.sessions.find((x) => x.id === sel)
  const done = sorted.filter((x) => x.status !== 'Active' && x.startedAt >= Date.now() - 30 * 864e5)
  const close = () => { setSel(null); setAct(null); setWhy('') }
  return (<>
    <Head t="Charging session management" p={`${count('Active')} active · ${count('Completed')} completed · ${count('Failed') + count('Interrupted')} failed or interrupted`} />
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{t !== 'Insights' ? ` (${count(t)})` : ''}</button>)}</div>
    {tab === 'Insights' ? <>
      <div className="kpi4">{[['Energy delivered (30 days)', Math.round(sum(done, (x) => x.kwhDelivered)) + ' kWh'], ['Average per session', done.length ? (sum(done, (x) => x.kwhDelivered) / done.length).toFixed(1) + ' kWh' : '—'], ['Average duration', done.length ? dur(sum(done, len) / done.length) : '—'], ['Charging revenue (30 days)', naira(sum(done, (x) => x.cost))]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr .8fr .9fr 1fr 1fr' }}><div className="tr th"><span>Station</span><span>Sessions</span><span>Energy</span><span>Avg duration</span><span>Cost</span></div>
        {A.hubs.map((h) => { const r = done.filter((x) => x.hub === h.name); return <div className="tr" key={h.id}><span><b>{h.name}</b></span><span>{r.length}</span><span>{Math.round(sum(r, (x) => x.kwhDelivered))} kWh</span><span>{r.length ? dur(sum(r, len) / r.length) : '—'}</span><span>{naira(sum(r, (x) => x.cost))}</span></div> })}</div></section></>
    : <><Toolbar q={q} setQ={setQ}><Sel v={hub} set={setHub} all="All stations" opts={A.hubs.map((h) => h.name)} /></Toolbar>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1fr 1.2fr 1.2fr 1.1fr 1fr .9fr .9fr 24px' }}><div className="tr th"><span>Booking</span><span>Customer</span><span>Station</span><span>Energy</span><span>Duration</span><span>Cost</span><span>State</span><span /></div>
        {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{ref(x)}</b><small>{time(x.startedAt)}</small></span><span>{A.custName(x.customerId)}<small>{x.vehicle}</small></span><span>{x.hub.replace('KleanCharge – ', '')}<small>{x.chargerCode}</small></span><span>{got(x)} / {x.kwhRequested} kWh</span><span>{dur(len(x))}</span><span>{naira(x.cost)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No sessions here yet</b></div>}</div>
        {tab === 'Active' && <p className="note">Energy so far is estimated from charger power and elapsed time. It refreshes every 15 seconds.</p>}</section></>}
    {s && <Drawer title={ref(s)} sub={A.custName(s.customerId)} onClose={close}>
      <Pill s={s.status} />
      {s.status === 'Active' && <><div className="load"><div><small>Charging progress</small><b>{got(s)} / {s.kwhRequested} kWh</b></div><div className="bar2"><i style={{ width: (got(s) / s.kwhRequested) * 100 + '%' }} /></div></div></>}
      <h4 className="h4">Session details</h4>
      <Field l="Vehicle" v={s.vehicle} /><Field l="Station" v={s.hub} /><Field l="Charging point" v={`${s.chargerCode} · ${s.powerKw} kW`} /><Field l="Started" v={time(s.startedAt)} /><Field l="Ended" v={s.endedAt ? time(s.endedAt) : 'In progress'} />
      <h4 className="h4">Energy, duration and cost</h4>
      <Field l="Energy requested" v={s.kwhRequested + ' kWh'} /><Field l="Energy delivered" v={got(s) + ' kWh'} /><Field l="Charging duration" v={dur(len(s))} /><Field l="Charging cost" v={A.bookings.find((b) => b.id === s.bookingId)?.coverage === 'plan' ? 'Covered by plan' : naira(s.cost)} />
      {s.reason && <Field l="Reason" v={s.reason} />}
      {s.status === 'Active' && (act ? <><label className="fl">{act} reason<Sel v={why} set={setWhy} all="Select a reason" opts={WHY[act]} /></label>
        <div className="actions"><button className="btn btn-green" disabled={!why} onClick={() => { A.endSession(s.id, act, why); close() }}>Confirm</button><button className="btn btn-ghost-d" onClick={() => setAct(null)}>Back</button></div></>
        : <div className="actions"><button className="btn btn-green" onClick={() => { A.advance(s.bookingId); close() }}>Complete charge</button><button className="btn btn-ghost-d" onClick={() => setAct('Interrupted')}>Mark interrupted</button><button className="btn btn-ghost-d" onClick={() => setAct('Failed')}>Report failure</button></div>)}
    </Drawer>}
  </>)
}
