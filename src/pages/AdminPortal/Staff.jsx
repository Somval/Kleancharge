import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { fmt } from '../../context/StoreContext.jsx'
import { Pill, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All staff', 'Active', 'Inactive', 'Departments', 'Activity history']
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const today = () => new Date().toISOString().slice(0, 10)

function Profile({ m, onClose }) {
  const A = useAdmin(), [f, setF] = useState({ name: m.name, email: m.email, phone: m.phone, jobTitle: m.jobTitle })
  const tk = A.tickets.filter((t) => t.assignee === m.name && t.status !== 'Resolved'), dp = A.disputes.filter((d) => d.assignee === m.name && d.status !== 'Resolved')
  const busy = tk.length + dp.length, dirty = Object.keys(f).some((k) => f[k] !== m[k]), taken = A.staff.some((x) => x.id !== m.id && x.email.toLowerCase() === f.email.trim().toLowerCase())
  return (<Drawer title={m.name} sub={`${m.jobTitle || 'Staff'} · ${m.department}`} onClose={onClose}>
    <Pill s={m.status} />
    <h4 className="h4">Profile</h4>
    <div className="form"><label>Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label><label>Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label><label>Phone<input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label><label>Job title<input value={f.jobTitle} onChange={(e) => setF({ ...f, jobTitle: e.target.value })} /></label></div>
    {taken && <p className="err">Another staff member already uses this email.</p>}
    <div className="actions"><button className="btn btn-green sm" disabled={!dirty || taken || !f.name.trim() || !f.email.trim()} onClick={() => A.updateStaff(m.id, { ...f, name: f.name.trim(), email: f.email.trim() }, 'Profile updated')}>Save profile</button></div>
    <Field l="Started" v={m.startDate ? fmt(m.startDate) : '—'} />
    <label className="fl">Department<Sel v={m.department} set={(v) => A.updateStaff(m.id, { department: v }, 'Department changed', `${m.department} to ${v}`)} opts={A.departments.map((d) => d.name)} /></label>
    <h4 className="h4">Current work</h4>
    <Field l="Open support tickets" v={tk.length} /><Field l="Unresolved disputes" v={dp.length} />
    {m.status === 'Active' ? <><div className="actions"><button className="btn btn-ghost-d" disabled={busy > 0} onClick={() => A.updateStaff(m.id, { status: 'Inactive' }, 'Deactivated')}>Deactivate</button></div>{busy > 0 && <p className="note">Reassign their open tickets and disputes first.</p>}</>
      : <div className="actions"><button className="btn btn-green" onClick={() => A.updateStaff(m.id, { status: 'Active' }, 'Reactivated')}>Reactivate</button></div>}
    <h4 className="h4">Activity history</h4>
    {[...m.activity].reverse().map((a, k) => <div className="mini" key={k}><b>{a.event}</b><span>{a.note}</span><span>{time(a.at)}</span></div>)}
  </Drawer>)
}

export function Staff() {
  const A = useAdmin()
  const [tab, setTab] = useState('All staff'), [q, setQ] = useState(''), [dep, setDep] = useState(''), [sel, setSel] = useState(null), [form, setForm] = useState(null), [df, setDf] = useState(null)
  const match = { 'All staff': () => true, Active: (m) => m.status === 'Active', Inactive: (m) => m.status === 'Inactive' }
  const list = A.staff.filter((m) => (match[tab] || match['All staff'])(m) && (!dep || m.department === dep) && (!q || (m.name + m.email + m.jobTitle).toLowerCase().includes(q.toLowerCase())))
  const events = A.staff.flatMap((m) => m.activity.map((a) => ({ ...a, m }))).sort((a, b) => b.at - a.at)
  const m = A.staff.find((x) => x.id === sel), emailTaken = form && A.staff.some((x) => x.email.toLowerCase() === form.email.trim().toLowerCase())
  const count = (n) => A.staff.filter((x) => x.department === n).length
  return (<>
    <Head t="Staff management" p={`${A.staff.filter((x) => x.status === 'Active').length} active · ${A.staff.length} in total · ${A.departments.length} departments`}><button className="btn btn-green sm" onClick={() => setForm({ name: '', email: '', phone: '', department: A.departments[0]?.name || '', jobTitle: '', startDate: today() })}>Add staff</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{match[t] ? ` (${A.staff.filter(match[t]).length})` : ''}</button>)}</div>
    {match[tab] && <><Toolbar q={q} setQ={setQ}><Sel v={dep} set={setDep} all="All departments" opts={A.departments.map((d) => d.name)} /></Toolbar>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr 1.2fr 1.2fr 1fr .9fr 24px' }}><div className="tr th"><span>Staff member</span><span>Department</span><span>Job title</span><span>Started</span><span>Status</span><span /></div>
        {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.email}</small></span><span>{x.department}</span><span>{x.jobTitle || '—'}</span><span>{x.startDate ? fmt(x.startDate) : '—'}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="users" size={28} /><b>{A.staff.length ? 'No staff match' : 'No staff yet. Use Add staff to start.'}</b></div>}</div></section></>}
    {tab === 'Departments' && <section className="panel"><h3>Departments</h3>{A.departments.map((d) => <div className="mini dept" key={d.name}><b>{d.name}<small>{d.description}</small></b><span>{count(d.name)} staff{d.head ? ` · led by ${A.staff.find((x) => x.id === d.head)?.name || '—'}` : ''}</span><button className="link" onClick={() => setDf({ ...d, old: d.name })}>Edit</button><button className="link" disabled={count(d.name) > 0} title={count(d.name) ? 'Move its staff first' : ''} onClick={() => A.deleteDepartment(d.name)}>Delete</button></div>)}
      <div className="actions"><button className="btn btn-green sm" onClick={() => setDf({ name: '', head: '', description: '' })}>Add department</button></div></section>}
    {tab === 'Activity history' && <section className="panel"><h3>Staff activity</h3><ul className="feed">{events.map((e, k) => <li key={k}><i /><div><b>{e.m.name}</b> · {e.event}{e.note ? ` · ${e.note}` : ''}<small>{time(e.at)}</small></div></li>)}</ul>{!events.length && <p>No staff activity yet.</p>}</section>}
    {m && <Profile key={m.id + m.status + m.department} m={m} onClose={() => setSel(null)} />}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Add staff member</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.addStaff({ ...form, name: form.name.trim(), email: form.email.trim() }); setForm(null); setTab('All staff') }}>
        <label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Phone<input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label>Department<Sel v={form.department} set={(v) => setForm({ ...form, department: v })} opts={A.departments.map((d) => d.name)} /></label>
        <label>Job title<input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} /></label><label>Start date<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
        {emailTaken && <p className="err">A staff member with this email already exists.</p>}<button className="btn btn-green" disabled={emailTaken || !form.department}>Add staff member</button></form></Modal2>}
    {df && <Modal2 onClose={() => setDf(null)}><h3>{df.old ? 'Edit department' : 'Add department'}</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); const { old, ...d } = df; A.saveDepartment({ ...d, name: d.name.trim() }, old); setDf(null) }}>
        <label>Name<input required value={df.name} onChange={(e) => setDf({ ...df, name: e.target.value })} /></label><label>Description<input value={df.description} onChange={(e) => setDf({ ...df, description: e.target.value })} /></label>
        <label>Department head<Sel v={df.head} set={(v) => setDf({ ...df, head: v })} all="None" opts={A.staff.filter((x) => x.status === 'Active').map((x) => ({ v: x.id, l: x.name }))} /></label>
        {A.departments.some((d) => d.name.toLowerCase() === df.name.trim().toLowerCase() && d.name !== df.old) && <p className="err">A department with this name already exists.</p>}
        <button className="btn btn-green" disabled={!df.name.trim() || A.departments.some((d) => d.name.toLowerCase() === df.name.trim().toLowerCase() && d.name !== df.old)}>Save department</button></form></Modal2>}
  </>)
}
