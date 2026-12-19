import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin, SUPER_ROLE } from '../../context/AdminContext.jsx'
import { MODULES, ACTIONS } from '../../data/permissions.js'
import { Pill, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All administrators', 'Super administrators', 'Admin access', 'Activity history']
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const gen = () => Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('')

export function Admins() {
  const A = useAdmin()
  const [tab, setTab] = useState('All administrators'), [q, setQ] = useState(''), [sel, setSel] = useState(null), [form, setForm] = useState(null), [who, setWho] = useState(''), [pw, setPw] = useState(''), [f, setF] = useState(null)
  const isSuper = A.me.roleId === SUPER_ROLE
  const rows = [{ id: 'owner', name: A.settings.name, email: A.settings.email, roleId: SUPER_ROLE, status: 'Active', owner: true, lastLogin: [...A.loginLog].find((l) => l.ok && l.adminId === 'owner')?.at, activity: [] }, ...A.admins]
  const role = (r) => A.roles.find((x) => x.id === r.roleId), roleName = (r) => role(r)?.name || 'No role'
  const list = rows.filter((r) => (tab !== 'Super administrators' || r.roleId === SUPER_ROLE) && (!q || (r.name + r.email).toLowerCase().includes(q.toLowerCase())))
  const a = rows.find((r) => r.id === sel), self = a && a.id === A.me.id
  const taken = form && rows.some((r) => r.email.toLowerCase() === form.email.trim().toLowerCase())
  const roleOpts = A.roles.filter((r) => isSuper || r.id !== SUPER_ROLE).map((r) => ({ v: r.id, l: r.name }))
  const events = [...A.audit.filter((x) => x.by).map((x) => ({ at: x.t, who: x.by, text: x.msg })), ...A.loginLog.map((l) => ({ at: l.at, who: l.name || l.email, text: l.ok ? 'Signed in' : `Failed sign-in attempt (${l.reason})` })), ...A.admins.flatMap((x) => x.activity.filter((e) => e.event !== 'Signed in').map((e) => ({ at: e.at, who: x.name, text: e.event + (e.note ? ': ' + e.note : '') })))].filter((e) => !who || e.who === who).sort((x, y) => y.at - x.at).slice(0, 80)
  const start = (staffId) => { const m = A.staff.find((x) => x.id === staffId); setForm({ staffId, name: m?.name || '', email: m?.email || '', roleId: roleOpts[0]?.v || '', password: gen() }) }
  const feed = a && !a.owner ? [...a.activity].reverse() : []
  return (<>
    <Head t="Administrator management" p={`${rows.length} administrators · ${rows.filter((r) => r.roleId === SUPER_ROLE).length} super administrators`}><button className="btn btn-green sm" onClick={() => start('')}>Add administrator</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {['All administrators', 'Super administrators'].includes(tab) && <><Toolbar q={q} setQ={setQ} />
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr 1.2fr 1.2fr .9fr 24px' }}><div className="tr th"><span>Administrator</span><span>Role</span><span>Last sign-in</span><span>Status</span><span /></div>
        {list.map((r) => <button key={r.id} className="tr rowbtn" onClick={() => { setSel(r.id); setPw(''); setF({ name: r.name, email: r.email }) }}><span><b>{r.name}{r.owner && <em className="sos-tag">Owner</em>}</b><small>{r.email}</small></span><span>{roleName(r)}</span><span>{r.lastLogin ? time(r.lastLogin) : 'Never'}</span><span><Pill s={r.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}</div></section></>}
    {tab === 'Admin access' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr 1.2fr 1fr 1.4fr' }}><div className="tr th"><span>Administrator</span><span>Role</span><span>Areas</span><span>Can manage people and roles</span></div>
      {rows.map((r) => { const p = role(r)?.permissions || {}, n = MODULES.filter((m) => (p[m.key] || []).length).length, mg = ['staff', 'roles', 'admins'].filter((k) => (p[k] || []).some((x) => x !== 'view')).length; return <div className="tr" key={r.id}><span><b>{r.name}</b></span><span>{roleName(r)}</span><span>{r.status === 'Active' ? `${n} of ${MODULES.length}` : 'None (suspended)'}</span><span>{r.status !== 'Active' ? '—' : mg === 3 ? 'Staff, roles and administrators' : mg ? `${mg} of 3 areas` : 'No'}</span></div> })}</div>
      
      </section>}
    {tab === 'Activity history' && <section className="panel"><div className="panel-h"><h3>Administrator activity</h3><Sel v={who} set={setWho} all="Everyone" opts={rows.map((r) => r.name)} /></div><ul className="feed">{events.map((e, k) => <li key={k}><i /><div><b>{e.who}</b> · {e.text}<small>{time(e.at)}</small></div></li>)}</ul>{!events.length && <p>No activity yet.</p>}</section>}
    {a && <Drawer title={a.name} sub={a.email} onClose={() => setSel(null)}>
      <div className="dtop"><Pill s={a.status} /><span>{roleName(a)}</span></div>
      {a.owner ? <p className="note">This is the owner account. Change its name, email or password under Settings. It always has full access.</p> : <>
        <h4 className="h4">Profile</h4>
        <div className="form"><label>Name<input value={f?.name ?? a.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label><label>Email<input type="email" value={f?.email ?? a.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label></div>
        {rows.some((r) => r.id !== a.id && r.email.toLowerCase() === (f?.email || '').trim().toLowerCase()) && <p className="err">Another administrator already uses this email.</p>}
        <div className="actions"><button className="btn btn-green sm" disabled={!f || (f.name === a.name && f.email === a.email) || !f.name.trim() || !f.email.trim() || rows.some((r) => r.id !== a.id && r.email.toLowerCase() === f.email.trim().toLowerCase())} onClick={() => A.updateAdmin(a.id, { name: f.name.trim(), email: f.email.trim() }, 'Profile updated')}>Save profile</button></div>
        <label className="fl">Role<Sel v={a.roleId} set={(v) => A.updateAdmin(a.id, { roleId: v }, 'Role changed', A.roles.find((r) => r.id === v)?.name)} opts={A.roles.filter((r) => isSuper || r.id !== SUPER_ROLE || a.roleId === SUPER_ROLE).map((r) => ({ v: r.id, l: r.name }))} /></label>
        {self && <p className="note">You cannot change your own role or suspend yourself.</p>}</>}
      <h4 className="h4">Access</h4>
      {MODULES.filter((m) => (role(a)?.permissions[m.key] || []).length).map((m) => <div className="mini acc" key={m.key}><b>{m.label}</b><span className="chips">{role(a).permissions[m.key].map((x) => <em key={x}>{ACTIONS[x] || x}</em>)}</span></div>)}{!(a.status === 'Active' && Object.values(role(a)?.permissions || {}).some((x) => x.length)) && <p>No access.</p>}
      {!a.owner && <><h4 className="h4">Sign-in</h4><Field l="Last sign-in" v={a.lastLogin ? time(a.lastLogin) : 'Never'} /><Field l="Sign-ins" v={a.logins || 0} />
        <label className="fl">New password (min 8 characters)<input value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Type or generate one" /></label>
        <div className="actions"><button className="btn btn-ghost-d sm" onClick={() => setPw(gen())}>Generate</button><button className="btn btn-green sm" disabled={pw.length < 8} onClick={() => { A.updateAdmin(a.id, { password: pw }, 'Password reset'); setPw('') }}>Reset password</button></div>
        {a.status === 'Active' ? <div className="actions"><button className="btn btn-ghost-d" disabled={self} onClick={() => A.updateAdmin(a.id, { status: 'Suspended' }, 'Suspended')}>Suspend access</button></div> : <div className="actions"><button className="btn btn-green" onClick={() => A.updateAdmin(a.id, { status: 'Active' }, 'Reactivated')}>Reactivate</button></div>}
        <h4 className="h4">Activity</h4>{feed.map((e, k) => <div className="mini" key={k}><b>{e.event}</b><span>{e.note}</span><span>{time(e.at)}</span></div>)}</>}
    </Drawer>}
    {form && <Modal2 onClose={() => setForm(null)}><h3>Add administrator</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.addAdmin({ name: form.name.trim(), email: form.email.trim(), roleId: form.roleId, password: form.password, staffId: form.staffId }); setForm(null) }}>
        <label>From staff (optional)<Sel v={form.staffId} set={start} all="Not a staff member yet" opts={A.staff.filter((m) => m.status === 'Active' && !A.admins.some((x) => x.staffId === m.id)).map((m) => ({ v: m.id, l: m.name }))} /></label>
        <label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Role<Sel v={form.roleId} set={(v) => setForm({ ...form, roleId: v })} opts={roleOpts} /></label><label>Temporary password<input required minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {taken && <p className="err">An administrator with this email already exists.</p>}<p className="note">Share the password with them privately. They can sign in at /admin/login straight away.</p>
        <button className="btn btn-green" disabled={taken || !form.roleId || form.password.length < 8}>Add administrator</button></form></Modal2>}
  </>)
}
