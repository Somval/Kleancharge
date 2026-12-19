import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira, fmt } from '../../context/StoreContext.jsx'
import { iso, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All', 'Active', 'Inactive', 'Pending verification', 'Assignments', 'Performance']
const OPEN = ['Assigned', 'En Route', 'In Service']

function DriverDrawer({ d, jobs, stats, onClose }) {
  const A = useAdmin(), [f, setF] = useState({ name: d.name, phone: d.phone, van: d.van, hub: d.hub })
  const open = jobs.filter((b) => OPEN.includes(b.status)), dirty = Object.keys(f).some((k) => f[k] !== d[k])
  return (<Drawer title={d.name} sub={d.van} onClose={onClose}>
    <div className="dtop"><Pill s={d.status} /><Pill s={d.verified ? 'Verified' : 'Pending'} /></div>
    <h4 className="h4">Details</h4>
    <div className="form"><label>Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label><label>Phone<input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label><label>Van<input value={f.van} onChange={(e) => setF({ ...f, van: e.target.value })} /></label><label>Station<Sel v={f.hub} set={(v) => setF({ ...f, hub: v })} opts={A.hubs.map((h) => h.name)} /></label></div>
    <div className="actions"><button className="btn btn-green sm" disabled={!dirty || !f.name.trim()} onClick={() => A.updateDriver(d.id, { ...f, name: f.name.trim() })}>Save details</button></div>
    <h4 className="h4">Verification</h4>
    <Field l="Status" v={d.verified ? 'Verified. Can be assigned jobs.' : 'Pending. Cannot be assigned jobs yet.'} />
    <div className="actions"><button className="btn btn-green sm" onClick={() => A.updateDriver(d.id, { verified: !d.verified }, d.verified ? 'Driver verification revoked' : 'Driver verified')}>{d.verified ? 'Revoke verification' : 'Verify driver'}</button></div>
    <h4 className="h4">Availability</h4>
    <div className="dtop"><span>{d.offDuty ? 'Off duty' : 'On duty'}</span><Toggle on={!d.offDuty} onChange={(v) => A.updateDriver(d.id, { offDuty: !v }, 'Driver availability changed')} label={`${d.name} on duty`} /></div>
    <h4 className="h4">Current assignments ({open.length})</h4>
    {open.length ? open.map((b) => <div className="mini" key={b.id}><b>{b.ref}</b><span>{fmt(b.date)} · {b.slot}</span><Pill s={b.status} /></div>) : <p>No open jobs.</p>}
    <h4 className="h4">Performance (30 days)</h4>
    <Field l="Jobs completed" v={stats.done} /><Field l="Energy delivered" v={Math.round(stats.kwh) + ' kWh'} /><Field l="Revenue handled" v={naira(stats.rev)} /><Field l="Failed or interrupted sessions" v={stats.issues} />
    <h4 className="h4">Activity history</h4>
    {jobs.length ? jobs.slice(0, 8).map((b) => <div className="mini" key={b.id}><b>{b.ref}</b><span>{fmt(b.date)}</span><Pill s={b.status} /></div>) : <p>No jobs yet.</p>}
    <h4 className="h4">Account</h4>
    {d.status === 'Active' ? <><div className="actions"><button className="btn btn-ghost-d" disabled={open.length > 0} onClick={() => A.updateDriver(d.id, { status: 'Inactive' }, 'Driver deactivated')}>Deactivate driver</button></div>{open.length > 0 && <p className="note">Reassign this driver's open jobs first.</p>}</>
      : <div className="actions"><button className="btn btn-green" onClick={() => A.updateDriver(d.id, { status: 'Active' }, 'Driver reactivated')}>Reactivate driver</button></div>}
  </Drawer>)
}

export function Drivers() {
  const A = useAdmin(), today = iso(0), from = iso(-29)
  const [tab, setTab] = useState('All'), [q, setQ] = useState(''), [hub, setHub] = useState(''), [sel, setSel] = useState(null), [form, setForm] = useState(null)
  const jobs = (d) => A.bookings.filter((b) => b.driverId === d.id).sort((a, b) => b.date.localeCompare(a.date))
  const stats = (d) => { const js = jobs(d), ids = js.map((b) => b.id), ss = A.sessions.filter((s) => ids.includes(s.bookingId) && s.startedAt >= Date.now() - 30 * 864e5), dn = js.filter((b) => b.status === 'Completed' && b.date >= from)
    return { done: dn.length, kwh: ss.reduce((t, s) => t + s.kwhDelivered, 0), rev: dn.filter((b) => b.coverage === 'pay').reduce((t, b) => t + b.amount, 0), issues: ss.filter((s) => ['Failed', 'Interrupted'].includes(s.status)).length } }
  const match = { All: () => true, Active: (d) => d.status === 'Active', Inactive: (d) => d.status === 'Inactive', 'Pending verification': (d) => !d.verified }
  const count = (t) => (match[t] ? A.drivers.filter(match[t]).length : null)
  const list = A.drivers.filter((d) => (match[tab] || match.All)(d) && (!hub || d.hub === hub) && (!q || (d.name + d.van + d.phone).toLowerCase().includes(q.toLowerCase())))
  const needs = A.bookings.filter((b) => b.status === 'Confirmed' && !b.driverId && b.date >= today).sort((a, b) => slotKey(a).localeCompare(slotKey(b)))
  const d = A.drivers.find((x) => x.id === sel)
  const can = (x) => x.status === 'Active' && x.verified && !x.offDuty
  const add = (e) => { e.preventDefault(); A.addDriver({ name: form.name.trim(), phone: form.phone.trim(), van: form.van.trim(), hub: form.hub }); setForm(null) }
  return (<>
    <Head t="Driver management" p={`${A.drivers.length} drivers · ${A.drivers.filter((x) => can(x)).length} ready for jobs`}><button className="btn btn-green sm" onClick={() => setForm({ name: '', phone: '', van: '', hub: A.hubs[0]?.name || '' })}>Add driver</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{count(t) !== null ? ` (${count(t)})` : ''}</button>)}</div>
    {tab === 'Assignments' ? <>
      <section className="panel"><h3>Needs a driver ({needs.length})</h3>{needs.length ? needs.map((b) => <div className="mini" key={b.id}><b>{b.ref}{b.service === 'emergency' && <em className="sos-tag">Emergency</em>}</b><span>{fmt(b.date)} · {b.slot} · {b.hub.replace('KleanCharge – ', '')}</span><Sel v="" set={(v) => A.assign(b.id, v)} all="Assign driver" opts={A.drivers.filter((x) => x.hub === b.hub && can(x)).map((x) => ({ v: x.id, l: x.name }))} /></div>) : <div className="empty"><Icon n="check" size={28} /><b>Every upcoming booking has a driver</b></div>}</section>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.3fr 1.2fr .8fr 1.3fr' }}><div className="tr th"><span>Driver</span><span>Station</span><span>Open jobs</span><span>Next job</span></div>
        {A.drivers.map((x) => { const o = jobs(x).filter((b) => OPEN.includes(b.status)).sort((a, b) => slotKey(a).localeCompare(slotKey(b))); return <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.offDuty ? 'Off duty' : 'On duty'}</small></span><span>{x.hub.replace('KleanCharge – ', '')}</span><span>{o.length}</span><span>{o[0] ? `${o[0].ref} · ${fmt(o[0].date)}` : '—'}</span></button> })}</div></section></>
    : tab === 'Performance' ? <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.3fr .8fr 1fr 1fr .9fr' }}><div className="tr th"><span>Driver</span><span>Jobs</span><span>Energy</span><span>Revenue</span><span>Issues</span></div>
      {A.drivers.map((x) => { const s = stats(x); return <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>Last 30 days</small></span><span>{s.done}</span><span>{Math.round(s.kwh)} kWh</span><span>{naira(s.rev)}</span><span>{s.issues}</span></button> })}</div></section>
    : <><Toolbar q={q} setQ={setQ}><Sel v={hub} set={setHub} all="All stations" opts={A.hubs.map((h) => h.name)} /></Toolbar>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr 1.1fr 1fr .9fr .7fr .9fr 24px' }}><div className="tr th"><span>Driver</span><span>Station</span><span>Verification</span><span>Duty</span><span>Open jobs</span><span>Status</span><span /></div>
        {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.van} · {x.phone}</small></span><span>{x.hub.replace('KleanCharge – ', '')}</span><span><Pill s={x.verified ? 'Verified' : 'Pending'} /></span><span>{x.offDuty ? 'Off duty' : 'On duty'}</span><span>{jobs(x).filter((b) => OPEN.includes(b.status)).length}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No drivers match</b></div>}</div></section></>}
    {d && <DriverDrawer key={d.id} d={d} jobs={jobs(d)} stats={stats(d)} onClose={() => setSel(null)} />}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Add driver</h3><p>New drivers start as pending and need verifying before they can be assigned jobs.</p>
      <form className="form" onSubmit={add}><label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Phone<input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label>Van<input required placeholder="e.g. KC-VAN-07" value={form.van} onChange={(e) => setForm({ ...form, van: e.target.value })} /></label><label>Station<Sel v={form.hub} set={(v) => setForm({ ...form, hub: v })} opts={A.hubs.map((h) => h.name)} /></label><button className="btn btn-green">Save driver</button></form></Modal2>}
  </>)
}
