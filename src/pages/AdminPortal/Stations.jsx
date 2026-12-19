import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { SLOTS, naira } from '../../context/StoreContext.jsx'
import { iso } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Head, Sel, Bars, day } from './shared.jsx'

const STATUSES = ['Operational', 'Maintenance', 'Offline']
const maps = (h) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((h.address || h.name) + ', Lagos')
const pct = (n) => (n * 100).toFixed(1) + '%'

function StationDrawer({ h, m, onClose }) {
  const A = useAdmin(), [addr, setAddr] = useState(h.address), [area, setArea] = useState(h.area), [note, setNote] = useState('')
  const week = [...Array(7)].map((_, i) => { const d = iso(i - 6); return { l: day(d), v: A.bookings.filter((b) => b.hub === h.name && b.date === d && b.status !== 'Cancelled').length, today: d === iso(0) } })
  return (<Drawer title={h.name} sub={h.area} onClose={onClose}>
    <div className="dtop"><Pill s={h.status} /><span>{h.active ? 'Accepting bookings' : 'Bookings paused'}</span><Toggle on={h.active} onChange={(v) => A.setHub(h.id, { active: v })} label={`${h.name} availability`} /></div>
    <h4 className="h4">Status</h4>
    <label className="fl">Operational status<Sel v={h.status} set={(s) => A.setHub(h.id, { status: s })} opts={STATUSES} /></label>
    <Field l="Charging points in service" v={h.capacity} />
    <h4 className="h4">Location</h4>
    <label className="fl">Area<input value={area} onChange={(e) => setArea(e.target.value)} /></label>
    <label className="fl">Address<input value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Street address" /></label>
    <div className="actions"><button className="btn btn-green sm" disabled={addr === h.address && area === h.area} onClick={() => A.setHub(h.id, { address: addr.trim(), area: area.trim() })}>Save location</button><a className="btn btn-ghost-d sm" href={maps(h)} target="_blank" rel="noreferrer">Open in Maps</a></div>
    <h4 className="h4">Performance (30 days)</h4>
    <Field l="Sessions" v={m.sessions} /><Field l="Utilization" v={pct(m.util)} /><Field l="Cancellation rate" v={pct(m.cancel)} /><Field l="Revenue (pay per use)" v={naira(m.rev)} />
    <Bars data={week} />
    <h4 className="h4">Maintenance</h4>
    <form className="inline" onSubmit={(e) => { e.preventDefault(); A.logMaintenance(h.id, note.trim()); setNote('') }}><input placeholder="What needs attention?" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-ghost-d sm" disabled={!note.trim()}>Log issue</button></form>
    {h.maintenance.length ? h.maintenance.map((x) => <div className="mini" key={x.id}><b>{x.note}</b><span>{x.date}</span>{x.done ? <Pill s="Done" /> : <button className="link" onClick={() => A.closeMaintenance(h.id, x.id)}>Mark done</button>}</div>) : <p>No maintenance logged.</p>}
  </Drawer>)
}

export function Stations() {
  const A = useAdmin(), from = iso(-29), to = iso(0)
  const [tab, setTab] = useState('Stations'), [sel, setSel] = useState(null), [form, setForm] = useState(null)
  const metrics = (h) => {
    const b = A.bookings.filter((x) => x.hub === h.name && x.date >= from && x.date <= to), ok = b.filter((x) => x.status !== 'Cancelled')
    const today = A.bookings.filter((x) => x.hub === h.name && x.date === to && x.status !== 'Cancelled').length, cap = h.capacity * SLOTS.length
    return { sessions: ok.length, util: ok.length / (cap * 30), cancel: b.length ? (b.length - ok.length) / b.length : 0, rev: ok.filter((x) => x.coverage === 'pay').reduce((s, x) => s + x.amount, 0), today, cap }
  }
  const h = A.hubs.find((x) => x.id === sel)
  const add = (e) => { e.preventDefault(); A.addHub({ name: 'KleanCharge – ' + form.area.trim(), area: form.area.trim(), address: form.address.trim(), capacity: +form.capacity }); setForm(null) }
  return (<>
    <Head t="Charging station management" p={`${A.hubs.length} stations · ${A.hubs.filter((x) => x.active && x.status === 'Operational').length} available`}><button className="btn btn-green sm" onClick={() => setForm({ area: '', address: '', capacity: 4 })}>Add new station</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{['Stations', 'Locations', 'Performance'].map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'Stations' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr 1fr 1fr 1fr 24px' }}><div className="tr th"><span>Station</span><span>Status</span><span>Availability</span><span>Today's load</span><span /></div>
      {A.hubs.map((x) => { const m = metrics(x); return <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.maintenance.filter((i) => !i.done).length} open maintenance</small></span><span><Pill s={x.status} /></span><span>{x.active ? 'Open' : 'Paused'}</span><span>{m.today} / {m.cap}</span><span><Icon n="arrow" size={16} /></span></button> })}</div></section>}
    {tab === 'Locations' && <div className="grid3 tight3 two">{A.hubs.map((x) => <div className="card pad" key={x.id}><div className="dtop"><span className="av"><Icon n="pin" size={18} /></span><div><b>{x.name}</b><small>{x.area}</small></div></div><p>{x.address || 'No address yet. Add it in the station details.'}</p><div className="actions"><a className="btn btn-ghost-d sm" href={maps(x)} target="_blank" rel="noreferrer">Open in Maps</a><button className="btn btn-green sm" onClick={() => setSel(x.id)}>Edit</button></div></div>)}</div>}
    {tab === 'Performance' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr .8fr .9fr .9fr 1fr' }}><div className="tr th"><span>Station</span><span>Sessions</span><span>Utilization</span><span>Cancelled</span><span>Revenue</span></div>
      {A.hubs.map((x) => { const m = metrics(x); return <div className="tr" key={x.id}><span><b>{x.name}</b><small>Last 30 days</small></span><span>{m.sessions}</span><span>{pct(m.util)}</span><span>{pct(m.cancel)}</span><span>{naira(m.rev)}</span></div> })}</div></section>}
    {h && <StationDrawer key={h.id} h={h} m={metrics(h)} onClose={() => setSel(null)} />}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Add new station</h3>
      <form className="form" onSubmit={add}>
        <label>Area / station name<input required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="e.g. Victoria Island" /></label>
        <label>Address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
        <label>Charging points to start with<input type="number" min="1" max="50" required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></label>
        <button className="btn btn-green">Save station</button></form></Modal2>}
  </>)
}
