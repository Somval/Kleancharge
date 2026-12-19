import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { fmt } from '../../context/StoreContext.jsx'
import { iso, slotKey } from '../../data/adminSeed.js'
import { Pill, Drawer, Modal2, Field, Head, Sel } from './shared.jsx'

const TABS = ['Overview', 'Job assignments', 'Active operations', 'Pending jobs', 'Completed jobs', 'GPS tracking', 'Incident reports', 'Staff activity']
const TYPES = ['Vehicle breakdown', 'Charger fault', 'Safety incident', 'Customer dispute', 'Accident', 'Other']
const ACTIVE = ['En Route', 'In Service']
const maps = (b) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.address + ', Lagos')
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function FieldOps() {
  const A = useAdmin(), today = iso(0)
  const [tab, setTab] = useState('Overview'), [sel, setSel] = useState(null), [form, setForm] = useState(null), [note, setNote] = useState('')
  const drv = (id) => A.drivers.find((d) => d.id === id)
  const dn = (b) => drv(b.driverId)?.name || 'Unassigned'
  const by = (f) => A.bookings.filter(f).sort((a, b) => slotKey(a).localeCompare(slotKey(b)))
  const active = by((b) => ACTIVE.includes(b.status)), pending = by((b) => ['Confirmed', 'Assigned'].includes(b.status)), done = by((b) => b.status === 'Completed').reverse().slice(0, 40)
  const open = A.incidents.filter((i) => i.status !== 'Resolved'), inc = A.incidents.find((i) => i.id === sel)
  const can = (d) => d.status === 'Active' && d.verified && !d.offDuty
  const Jobs = ({ list, empty }) => (<section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.2fr 1.2fr 1.6fr 1.2fr .9fr' }}><div className="tr th"><span>Booking</span><span>Driver</span><span>Location</span><span>When</span><span>Status</span></div>
    {list.map((b) => <div className="tr" key={b.id}><span><b>{b.ref}{b.service === 'emergency' && <em className="sos-tag">Emergency</em>}</b><small>{b.vehicle}</small></span><span>{dn(b)}</span><span>{b.address}<small>{b.hub.replace('KleanCharge – ', '')}</small></span><span>{fmt(b.date)}<small>{b.slot}</small></span><span><Pill s={b.status} /></span></div>)}
    {!list.length && <div className="empty"><Icon n="check" size={28} /><b>{empty}</b></div>}</div></section>)
  const feed = [
    ...A.sessions.flatMap((s) => { const b = A.bookings.find((x) => x.id === s.bookingId), who = b ? dn(b) : 'Driver'; return [{ t: s.startedAt, msg: `${who} started a charge for ${b?.ref || 'a booking'} at ${s.hub.replace('KleanCharge – ', '')}` }, ...(s.endedAt ? [{ t: s.endedAt, msg: `${who} ${s.status.toLowerCase()} the charge for ${b?.ref || 'a booking'}` }] : [])] }),
    ...A.incidents.map((i) => ({ t: i.t, msg: `Incident reported: ${i.type} (${i.severity})` })),
    ...A.audit.filter((a) => /driver|assigned|booking|session/i.test(a.msg)).map((a) => ({ t: a.t, msg: a.msg })),
  ].sort((a, b) => b.t - a.t).slice(0, 25)
  const send = (e) => { e.preventDefault(); A.addIncident({ ...form, description: form.description.trim() }); setForm(null); setTab('Incident reports') }
  return (<>
    <Head t="Field operations" p={`${active.length} active · ${pending.length} pending · ${open.length} open incidents`}><button className="btn btn-green sm" onClick={() => setForm({ type: TYPES[0], severity: 'Medium', hub: A.hubs[0]?.name || '', bookingId: '', driverId: '', description: '' })}>Report incident</button></Head>
    <div className="bk-grid tabs4" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'Overview' && <>
      <div className="kpi4 kpi5">{[['Jobs today', A.bookings.filter((b) => b.date === today && b.status !== 'Cancelled').length], ['Active operations', active.length], ['Pending jobs', pending.length], ['Drivers in the field', new Set(active.map((b) => b.driverId)).size], ['Open incidents', open.length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
      <div className="dgrid"><section className="panel"><h3>Needs a driver</h3>{by((b) => b.status === 'Confirmed' && !b.driverId).slice(0, 5).map((b) => <div className="mini" key={b.id}><b>{b.ref}</b><span>{fmt(b.date)} · {b.slot}</span></div>)}{!pending.some((b) => b.status === 'Confirmed' && !b.driverId) && <p>All pending jobs have a driver.</p>}</section>
        <section className="panel"><h3>Open incidents</h3>{open.slice(0, 5).map((i) => <div className="mini" key={i.id}><b>{i.type}</b><span>{time(i.t)}</span><Pill s={i.severity} /></div>)}{!open.length && <p>No open incidents.</p>}</section></div></>}
    {tab === 'Job assignments' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.1fr 1.3fr 1fr 1.4fr' }}><div className="tr th"><span>Booking</span><span>When</span><span>Status</span><span>Driver</span></div>
      {[...pending, ...active].sort((a, b) => (a.driverId ? 1 : 0) - (b.driverId ? 1 : 0)).map((b) => <div className="tr" key={b.id}><span><b>{b.ref}</b><small>{b.hub.replace('KleanCharge – ', '')}</small></span><span>{fmt(b.date)}<small>{b.slot}</small></span><span><Pill s={b.status} /></span><span>{ACTIVE.includes(b.status) ? dn(b) : <Sel v={b.driverId || ''} set={(v) => A.assign(b.id, v)} all="Unassigned" opts={A.drivers.filter((d) => d.hub === b.hub && (can(d) || d.id === b.driverId)).map((d) => ({ v: d.id, l: d.name }))} />}</span></div>)}
      {!pending.length && !active.length && <div className="empty"><Icon n="check" size={28} /><b>No open jobs</b></div>}</div></section>}
    {tab === 'Active operations' && <Jobs list={active} empty="Nothing in progress right now" />}
    {tab === 'Pending jobs' && <Jobs list={pending} empty="No pending jobs" />}
    {tab === 'Completed jobs' && <Jobs list={done} empty="No completed jobs yet" />}
    {tab === 'GPS tracking' && <section className="panel"><h3>Live locations</h3>
      {/* <p className="note">Live van positions need the driver app and GPS integration, which aren't connected yet. Until then, this shows where each active driver is headed.</p> */}
      {active.length ? active.map((b) => <div className="mini" key={b.id}><b>{dn(b)} · {drv(b.driverId)?.van || '—'}</b><span>{b.address}</span><a className="link" href={maps(b)} target="_blank" rel="noreferrer">Open in Maps</a></div>) : <div className="empty"><Icon n="pin" size={28} /><b>No drivers on a job right now</b></div>}</section>}
    {tab === 'Incident reports' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.3fr .8fr 1.2fr 1.1fr 1fr 24px' }}><div className="tr th"><span>Incident</span><span>Severity</span><span>Station</span><span>Reported</span><span>Status</span><span /></div>
      {A.incidents.map((i) => <button key={i.id} className="tr rowbtn" onClick={() => setSel(i.id)}><span><b>{i.type}</b><small>{i.driverId ? drv(i.driverId)?.name : 'No driver linked'}</small></span><span><Pill s={i.severity} /></span><span>{i.hub.replace('KleanCharge – ', '')}</span><span>{time(i.t)}</span><span><Pill s={i.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
      {!A.incidents.length && <div className="empty"><Icon n="check" size={28} /><b>No incidents reported</b></div>}</div></section>}
    {tab === 'Staff activity' && <section className="panel"><h3>Recent field activity</h3><ul className="feed">{feed.map((a, k) => <li key={k}><i /><div>{a.msg}<small>{time(a.t)}</small></div></li>)}</ul>{!feed.length && <p>No activity yet.</p>}</section>}
    {inc && <Drawer title={inc.type} sub={`${inc.severity} severity · ${time(inc.t)}`} onClose={() => setSel(null)}>
      <Pill s={inc.status} />
      <h4 className="h4">Details</h4>
      <Field l="Station" v={inc.hub} /><Field l="Booking" v={A.bookings.find((b) => b.id === inc.bookingId)?.ref || '—'} /><Field l="Driver" v={inc.driverId ? drv(inc.driverId)?.name : '—'} /><Field l="Description" v={inc.description || '—'} />
      <label className="fl">Status<Sel v={inc.status} set={(s) => A.updateIncident(inc.id, s)} opts={['Open', 'Investigating', 'Resolved']} /></label>
      <h4 className="h4">Notes</h4>
      <form className="inline" onSubmit={(e) => { e.preventDefault(); A.addIncidentNote(inc.id, note.trim()); setNote('') }}><input placeholder="Add a note" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-ghost-d sm" disabled={!note.trim()}>Add</button></form>
      {inc.notes.length ? inc.notes.map((n, k) => <div className="mini" key={k}><b>{n.msg}</b><span>{time(n.t)}</span></div>) : <p>No notes yet.</p>}
    </Drawer>}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Report incident</h3>
      <form className="form" onSubmit={send}>
        <label>Type<Sel v={form.type} set={(v) => setForm({ ...form, type: v })} opts={TYPES} /></label><label>Severity<Sel v={form.severity} set={(v) => setForm({ ...form, severity: v })} opts={['Low', 'Medium', 'High']} /></label>
        <label>Station<Sel v={form.hub} set={(v) => setForm({ ...form, hub: v })} opts={A.hubs.map((h) => h.name)} /></label>
        <label>Booking (optional)<Sel v={form.bookingId} set={(v) => setForm({ ...form, bookingId: v })} all="None" opts={[...active, ...pending].map((b) => ({ v: b.id, l: b.ref }))} /></label>
        <label>Driver (optional)<Sel v={form.driverId} set={(v) => setForm({ ...form, driverId: v })} all="None" opts={A.drivers.map((d) => ({ v: d.id, l: d.name }))} /></label>
        <label>What happened?<textarea required rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <button className="btn btn-green">Submit report</button></form></Modal2>}
  </>)
}
