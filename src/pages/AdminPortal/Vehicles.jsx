import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { fmt } from '../../context/StoreContext.jsx'
import { Pill, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const blank = { model: '', plate: '', category: 'Uncategorised', ownerId: '' }

export function AdminVehicles() {
  const A = useAdmin()
  const [tab, setTab] = useState('Vehicles'), [q, setQ] = useState(''), [cat, setCat] = useState(''), [sel, setSel] = useState(null)
  const [form, setForm] = useState(null), [del, setDel] = useState(false), [nc, setNc] = useState('')
  const label = (v) => `${v.model} · ${v.plate}`
  const history = (v) => A.bookings.filter((b) => b.vehicle === label(v)).sort((a, b) => b.date.localeCompare(a.date))
  const kwh = (v) => history(v).filter((b) => b.status === 'Completed').reduce((s, b) => s + (b.kwh || 0), 0)
  const list = A.vehicles.filter((v) => (!cat || v.category === cat) && (!q || (label(v) + A.custName(v.ownerId)).toLowerCase().includes(q.toLowerCase())))
  const v = A.vehicles.find((x) => x.id === sel)
  const owners = A.customers.map((c) => ({ v: c.id, l: c.name }))
  const cats = A.vehicleCategories.map((c) => ({ v: c, l: c }))
  const save = (e) => { e.preventDefault(); A.addVehicle(form); setForm(null) }
  return (<>
    <Head t="Vehicle management" p={`${A.vehicles.length} vehicles · ${A.vehicleCategories.length} categories`}><button className="btn btn-green sm" onClick={() => setForm({ ...blank, ownerId: A.customers[0]?.id || '' })}>Add vehicle</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{['Vehicles', 'Categories'].map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'Vehicles' ? <>
      <Toolbar q={q} setQ={setQ}><Sel v={cat} set={setCat} all="All categories" opts={A.vehicleCategories} /></Toolbar>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr 1fr 1.2fr .8fr .8fr 24px' }}><div className="tr th"><span>Vehicle</span><span>Category</span><span>Owner</span><span>Sessions</span><span>kWh</span><span /></div>
        {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => { setSel(x.id); setDel(false) }}><span><b>{x.model}</b><small>{x.plate}</small></span><span>{x.category}</span><span>{A.custName(x.ownerId)}</span><span>{history(x).length}</span><span>{kwh(x)}</span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No vehicles match</b></div>}</div></section></>
    : <section className="panel"><h3>Vehicle categories</h3>
      {A.vehicleCategories.map((c) => { const n = A.vehicles.filter((x) => x.category === c).length; return <div className="mini" key={c}><b>{c}</b><span>{n} vehicle{n === 1 ? '' : 's'}</span><button className="link" disabled={n > 0} title={n ? 'Move its vehicles first' : ''} onClick={() => A.removeCategory(c)}>Remove</button></div> })}
      <form className="inline" onSubmit={(e) => { e.preventDefault(); const n = nc.trim(); if (n && !A.vehicleCategories.includes(n)) A.addCategory(n); setNc('') }}><input placeholder="New category e.g. Pickup" value={nc} onChange={(e) => setNc(e.target.value)} /><button className="btn btn-green sm" disabled={!nc.trim()}>Add category</button></form></section>}
    {v && <Drawer title={v.model} sub={v.plate} onClose={() => setSel(null)}>
      <h4 className="h4">Details</h4>
      <Field l="Model" v={v.model} /><Field l="Plate number" v={v.plate} /><Field l="Total sessions" v={history(v).length} /><Field l="Energy delivered" v={kwh(v) + ' kWh'} />
      <label className="fl">Category<Sel v={v.category} set={(c) => A.updateVehicle(v.id, { category: c })} opts={cats} /></label>
      <h4 className="h4">Ownership</h4>
      <Field l="Current owner" v={A.custName(v.ownerId)} />
      <label className="fl">Transfer to<Sel v={v.ownerId} set={(o) => A.updateVehicle(v.id, { ownerId: o }, 'Vehicle ownership transferred')} opts={owners} /></label>
      <h4 className="h4">Charging history</h4>
      {history(v).length ? history(v).slice(0, 10).map((b) => <div className="mini" key={b.id}><b>{b.ref}</b><span>{fmt(b.date)} · {b.kwh} kWh</span><Pill s={b.status} /></div>) : <p>No charging sessions yet.</p>}
      <div className="actions"><button className="btn btn-ghost-d" onClick={() => setDel(true)}>Remove vehicle</button></div>
    </Drawer>}
    {v && del && <Modal2 onClose={() => setDel(false)}><h3>Remove {label(v)}?</h3><p>Its past bookings stay on record.</p><button className="btn btn-green" onClick={() => { A.removeVehicle(v.id); setDel(false); setSel(null) }}>Remove vehicle</button></Modal2>}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Add vehicle</h3>
      <form className="form" onSubmit={save}>
        <label>Model<input required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="e.g. BYD Atto 3" /></label>
        <label>Plate number<input required value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} /></label>
        <label>Category<Sel v={form.category} set={(c) => setForm({ ...form, category: c })} opts={cats} /></label>
        <label>Owner<Sel v={form.ownerId} set={(o) => setForm({ ...form, ownerId: o })} opts={owners} /></label>
        <button className="btn btn-green">Save vehicle</button></form></Modal2>}
  </>)
}
