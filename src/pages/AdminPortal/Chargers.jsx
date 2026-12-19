import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin, CONNECTORS } from '../../context/AdminContext.jsx'
import { Pill, Toggle, Drawer, Modal2, Field, Head, Sel } from './shared.jsx'

const HEALTH = ['Operational', 'Faulty', 'Maintenance', 'Offline']
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago' }
const Chip = ({ on, children, ...p }) => <button type="button" className={'bk-chip' + (on ? ' on' : '')} aria-pressed={on} {...p}>{children}</button>

function ChargerDrawer({ c, state, hub, onClose }) {
  const A = useAdmin(), [f, setF] = useState({ code: c.code, model: c.model, serial: c.serial, type: c.type, powerKw: c.powerKw }), [note, setNote] = useState(''), [del, setDel] = useState(false)
  const dirty = Object.keys(f).some((k) => f[k] !== c[k])
  const toggleConn = (k) => { const has = c.connectors.includes(k); if (has && c.connectors.length === 1) return; A.updateCharger(c.id, { connectors: has ? c.connectors.filter((x) => x !== k) : [...c.connectors, k] }, 'Connector updated') }
  return (<Drawer title={c.code} sub={hub?.name} onClose={onClose}>
    <div className="dtop"><Pill s={state} /><span>{c.enabled ? 'Available for bookings' : 'Disabled'}</span><Toggle on={c.enabled} onChange={(v) => A.updateCharger(c.id, { enabled: v }, v ? 'Charging point enabled' : 'Charging point disabled')} label={`${c.code} availability`} /></div>
    <h4 className="h4">Specifications</h4>
    <div className="form"><label>Code<input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></label>
      <label>Model<input value={f.model} onChange={(e) => setF({ ...f, model: e.target.value })} /></label>
      <label>Serial number<input value={f.serial} onChange={(e) => setF({ ...f, serial: e.target.value })} /></label>
      <label>Type<Sel v={f.type} set={(v) => setF({ ...f, type: v })} opts={['AC', 'DC']} /></label>
      <label>Power (kW)<input type="number" min="1" value={f.powerKw} onChange={(e) => setF({ ...f, powerKw: Math.max(1, +e.target.value) })} /></label></div>
    <div className="actions"><button className="btn btn-green sm" disabled={!dirty || !f.code.trim()} onClick={() => A.updateCharger(c.id, { ...f, code: f.code.trim() })}>Save specifications</button></div>
    <h4 className="h4">Connectors</h4>
    <div className="bk-grid">{CONNECTORS.map((k) => <Chip key={k} on={c.connectors.includes(k)} onClick={() => toggleConn(k)}>{k}</Chip>)}</div>
    <h4 className="h4">Status</h4>
    <label className="fl">Health<Sel v={c.status} set={(s) => A.updateCharger(c.id, { status: s }, 'Charging point status changed')} opts={HEALTH} /></label>
    <Field l="Last signal" v={ago(c.lastSeen)} />
    <div className="actions"><button className="btn btn-ghost-d sm" onClick={() => A.pingChargers([c.id])}>Check now</button></div>
    <h4 className="h4">Maintenance</h4>
    <form className="inline" onSubmit={(e) => { e.preventDefault(); A.logChargerIssue(c.id, note.trim()); setNote('') }}><input placeholder="What needs attention?" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-ghost-d sm" disabled={!note.trim()}>Log issue</button></form>
    {c.maintenance.length ? c.maintenance.map((x) => <div className="mini" key={x.id}><b>{x.note}</b><span>{x.date}</span>{x.done ? <Pill s="Done" /> : <button className="link" onClick={() => A.closeChargerIssue(c.id, x.id)}>Mark done</button>}</div>) : <p>No maintenance logged.</p>}
    <div className="actions"><button className="btn btn-ghost-d" onClick={() => setDel(true)}>Remove charging point</button></div>
    {del && <Modal2 onClose={() => setDel(false)}><h3>Remove {c.code}?</h3><p>The station's capacity will drop by one if it was in service.</p><button className="btn btn-green" onClick={() => { A.removeCharger(c.id); onClose() }}>Remove</button></Modal2>}
  </Drawer>)
}

export function Chargers() {
  const A = useAdmin()
  const [tab, setTab] = useState('All'), [hub, setHub] = useState(''), [st, setSt] = useState(''), [sel, setSel] = useState(null), [form, setForm] = useState(null)
  const state = {}
  A.hubs.forEach((h) => { let n = A.bookings.filter((b) => b.hub === h.name && b.status === 'In Service').length; A.chargers.filter((c) => c.hubId === h.id).forEach((c) => { state[c.id] = c.status !== 'Operational' ? c.status : !c.enabled ? 'Disabled' : n-- > 0 ? 'In Use' : 'Available' }) })
  const hubOf = (id) => A.hubs.find((h) => h.id === id)
  const list = A.chargers.filter((c) => (!hub || c.hubId === hub) && (!st || state[c.id] === st))
  const open = A.chargers.flatMap((c) => c.maintenance.filter((m) => !m.done).map((m) => ({ c, m })))
  const c = A.chargers.find((x) => x.id === sel)
  const count = (s) => A.chargers.filter((x) => state[x.id] === s).length
  const add = (e) => { e.preventDefault(); const t = form; A.addCharger({ hubId: t.hubId, code: t.code.trim(), model: t.model.trim() || `${t.type} ${t.powerKw} kW`, serial: '', type: t.type, powerKw: +t.powerKw, connectors: [t.connector] }); setForm(null) }
  const nextCode = (id) => { const h = hubOf(id); return `${(h?.area || 'KC').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${String(A.chargers.filter((x) => x.hubId === id).length + 1).padStart(2, '0')}` }
  const openForm = () => { const id = A.hubs[0]?.id || ''; setForm({ hubId: id, code: nextCode(id), model: '', type: 'AC', powerKw: 22, connector: 'Type 2' }) }
  return (<>
    <Head t="Charging point management" p={`${A.chargers.length} charging points · ${count('Available')} available · ${count('In Use')} in use`}><button className="btn btn-green sm" onClick={openForm}>Add charging point</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{['All', 'Monitoring', 'Maintenance'].map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{t === 'Maintenance' ? ` (${open.length})` : ''}</button>)}</div>
    {tab !== 'Maintenance' && <div className="toolbar"><Sel v={hub} set={setHub} all="All stations" opts={A.hubs.map((h) => ({ v: h.id, l: h.name }))} /><Sel v={st} set={setSt} all="Any state" opts={['Available', 'In Use', 'Disabled', ...HEALTH.slice(1)]} />{tab === 'Monitoring' && <button className="btn btn-ghost-d sm" onClick={() => A.pingChargers(list.map((x) => x.id))}>Check all</button>}</div>}
    {tab === 'All' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1fr 1.3fr 1fr 1fr .9fr 24px' }}><div className="tr th"><span>Charging point</span><span>Station</span><span>Specification</span><span>Connectors</span><span>State</span><span /></div>
      {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.code}</b><small>{x.model}</small></span><span>{hubOf(x.hubId)?.name}</span><span>{x.type} · {x.powerKw} kW</span><span>{x.connectors.join(', ')}</span><span><Pill s={state[x.id]} /></span><span><Icon n="arrow" size={16} /></span></button>)}
      {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No charging points match</b></div>}</div></section>}
    {tab === 'Monitoring' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1fr 1.3fr .9fr 1fr 1fr 24px' }}><div className="tr th"><span>Charging point</span><span>Station</span><span>State</span><span>Last signal</span><span>Open issues</span><span /></div>
      {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.code}</b></span><span>{hubOf(x.hubId)?.name}</span><span><Pill s={state[x.id]} /></span><span>{ago(x.lastSeen)}</span><span>{x.maintenance.filter((m) => !m.done).length}</span><span><Icon n="arrow" size={16} /></span></button>)}</div>
      {/* <p className="note">Live state is estimated from sessions in service. Real-time readings arrive with the OCPP integration.</p> */}
      </section>}
    {tab === 'Maintenance' && <section className="panel">{open.length ? open.map(({ c: x, m }) => <div className="mini" key={m.id}><b>{x.code} · {m.note}</b><span>{hubOf(x.hubId)?.name} · {m.date}</span><button className="link" onClick={() => A.closeChargerIssue(x.id, m.id)}>Mark done</button></div>) : <div className="empty"><Icon n="check" size={28} /><b>No open maintenance</b></div>}</section>}
    {c && <ChargerDrawer key={c.id} c={c} state={state[c.id]} hub={hubOf(c.hubId)} onClose={() => setSel(null)} />}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Add charging point</h3>
      <form className="form" onSubmit={add}>
        <label>Station<Sel v={form.hubId} set={(id) => setForm({ ...form, hubId: id, code: nextCode(id) })} opts={A.hubs.map((h) => ({ v: h.id, l: h.name }))} /></label>
        <label>Code<input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></label>
        <label>Type<Sel v={form.type} set={(v) => setForm({ ...form, type: v })} opts={['AC', 'DC']} /></label>
        <label>Power (kW)<input type="number" min="1" required value={form.powerKw} onChange={(e) => setForm({ ...form, powerKw: e.target.value })} /></label>
        <label>Connector<Sel v={form.connector} set={(v) => setForm({ ...form, connector: v })} opts={CONNECTORS} /></label>
        <button className="btn btn-green">Save charging point</button></form></Modal2>}
  </>)
}
