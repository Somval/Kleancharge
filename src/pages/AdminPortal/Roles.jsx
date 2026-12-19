import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin, SUPER_ROLE } from '../../context/AdminContext.jsx'
import { MODULES, ACTIONS, TEMPLATES } from '../../data/permissions.js'
import { Pill, Toggle, Modal2, Head, Sel } from './shared.jsx'

const TABS = ['All roles', 'Assign permissions', 'Role management', 'Access control', 'Permission settings']
const count = (p) => Object.values(p || {}).filter((a) => a.length).length

export function Roles() {
  const A = useAdmin()
  const [tab, setTab] = useState('All roles'), [rid, setRid] = useState(SUPER_ROLE), [draft, setDraft] = useState(null), [form, setForm] = useState(null), [who, setWho] = useState('')
  const role = A.roles.find((r) => r.id === rid) || A.roles[0], perms = draft?.id === role.id ? draft.p : role.permissions, dirty = draft && draft.id === role.id && JSON.stringify(draft.p) !== JSON.stringify(role.permissions)
  const users = (id) => A.staff.filter((m) => m.roleId === id)
  const toggle = (k, a) => {
    if (role.system) return; const cur = perms[k] || [], has = cur.includes(a); let next = has ? cur.filter((x) => x !== a) : [...cur, a]
    if (a === 'view' && has) next = []; if (a !== 'view' && !has && !next.includes('view')) next = ['view', ...next]; setDraft({ id: role.id, p: { ...perms, [k]: next } })
  }
  const rowAll = (m) => { if (role.system) return; const full = m.actions.every((a) => (perms[m.key] || []).includes(a)); setDraft({ id: role.id, p: { ...perms, [m.key]: full ? [] : m.actions } }) }
  const edit = (id) => { setRid(id); setDraft(null); setTab('Assign permissions') }
  const staff = A.staff.find((m) => m.id === (who || A.staff[0]?.id)), srole = staff && A.roles.find((r) => r.id === staff.roleId)
  const create = (e) => { e.preventDefault(); const t = TEMPLATES[form.template]; A.saveRole({ name: form.name.trim(), description: form.description.trim(), permissions: form.template === 'Blank (no access)' ? {} : t && Object.keys(t).length ? t : A.permSettings.newRoleView ? Object.fromEntries(MODULES.filter((m) => !['staff', 'roles', 'admins', 'settings'].includes(m.key)).map((m) => [m.key, ['view']])) : {} }); setForm(null); setTab('All roles') }
  const taken = form && A.roles.some((r) => r.name.toLowerCase() === form.name.trim().toLowerCase())
  return (<>
    <Head t="Roles & permissions" p={`${A.roles.length} roles · ${A.staff.filter((m) => m.roleId).length} of ${A.staff.length} staff have a role`}><button className="btn btn-green sm" onClick={() => setForm({ name: '', description: '', template: 'Read-only viewer' })}>Create role</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'All roles' && <section className="panel">{A.roles.map((r) => <div className="mini" key={r.id}><b>{r.name}{r.system && <small>Built in, cannot be changed</small>}<small>{r.description}</small></b><span>{users(r.id).length} staff · access to {count(r.permissions)} of {MODULES.length} areas</span>
      <button className="link" onClick={() => edit(r.id)}>{r.system ? 'View' : 'Permissions'}</button>{!r.system && <><button className="link" onClick={() => setForm({ name: r.name + ' copy', description: r.description, template: '', copy: r.permissions })}>Duplicate</button><button className="link" disabled={users(r.id).length > 0} title={users(r.id).length ? 'Move its staff to another role first' : ''} onClick={() => A.deleteRole(r.id)}>Delete</button></>}</div>)}</section>}
    {tab === 'Assign permissions' && <section className="panel"><div className="panel-h"><label className="fl" style={{ minWidth: 260 }}>Role<Sel v={role.id} set={(v) => { setRid(v); setDraft(null) }} opts={A.roles.map((r) => ({ v: r.id, l: r.name }))} /></label>
      {!role.system && <div className="actions"><button className="btn btn-ghost-d sm" disabled={!dirty} onClick={() => setDraft(null)}>Discard</button><button className="btn btn-green sm" disabled={!dirty} onClick={() => { A.saveRole({ id: role.id, name: role.name, description: role.description, permissions: perms }); setDraft(null) }}>Save permissions</button></div>}</div>
      {role.system && <p className="note">The Super Administrator role always has full access and cannot be edited.</p>}
      <div className="tbl scroll perm" style={{ '--cols': 'minmax(160px,1.6fr) repeat(6, minmax(0,.8fr)) minmax(0,.8fr)' }}><div className="tr th"><span>Area</span>{Object.values(ACTIONS).map((l) => <span key={l}>{l}</span>)}<span /></div>
        {MODULES.map((m) => <div className="tr" key={m.key}><span><b>{m.label}</b></span>{Object.keys(ACTIONS).map((a) => <span key={a}>{m.actions.includes(a) ? <input type="checkbox" aria-label={`${m.label} ${ACTIONS[a]}`} checked={(perms[m.key] || []).includes(a)} disabled={role.system} onChange={() => toggle(m.key, a)} /> : '—'}</span>)}<span>{!role.system && <button className="link" onClick={() => rowAll(m)}>{m.actions.every((a) => (perms[m.key] || []).includes(a)) ? 'Clear' : 'All'}</button>}</span></div>)}</div></section>}
    {tab === 'Role management' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr 1.2fr 1.4fr' }}><div className="tr th"><span>Staff member</span><span>Department</span><span>Role</span></div>
      {A.staff.filter((m) => m.status === 'Active').map((m) => <div className="tr" key={m.id}><span><b>{m.name}</b><small>{m.email}</small></span><span>{m.department}</span><span><Sel v={m.roleId || ''} set={(v) => A.updateStaff(m.id, { roleId: v }, 'Role changed', A.roles.find((r) => r.id === v)?.name || 'No role')} all="No role" opts={A.roles.map((r) => ({ v: r.id, l: r.name }))} /></span></div>)}
      {!A.staff.length && <div className="empty"><Icon n="users" size={28} /><b>No staff yet. Add them under Staff first.</b></div>}</div></section>}
    {tab === 'Access control' && <section className="panel"><h3>Check someone's access</h3>
      {A.staff.length ? <><label className="fl" style={{ maxWidth: 360 }}>Staff member<Sel v={staff.id} set={setWho} opts={A.staff.map((m) => ({ v: m.id, l: m.name }))} /></label>
        <div className="mini"><b>{staff.name}</b><span>{srole ? srole.name : 'No role assigned'}</span>{staff.status === 'Inactive' && <Pill s="Inactive" />}</div>
        {srole && staff.status === 'Active' ? MODULES.filter((m) => (srole.permissions[m.key] || []).length).map((m) => <div className="mini" key={m.key}><b>{m.label}</b><span>{srole.permissions[m.key].map((a) => ACTIONS[a]).join(', ')}</span></div>) : <p>{staff.status === 'Inactive' ? 'Inactive staff have no access.' : 'Without a role this person has no access.'}</p>}</> : <p>Add staff first, then check their access here.</p>}
      <h4 className="h4">Active staff without a role</h4>{A.staff.filter((m) => m.status === 'Active' && !m.roleId).map((m) => <div className="mini" key={m.id}><b>{m.name}</b><span>{m.department}</span></div>)}{!A.staff.some((m) => m.status === 'Active' && !m.roleId) && <p>Everyone active has a role.</p>}
      {/* <p className="note">Administrators who sign in with their own account only see the areas their role allows. Inside an area, Create, Edit, Delete or Approve all allow changes. Finer per-action rules need the backend.</p> */}
      </section>}
    {tab === 'Permission settings' && <section className="panel"><h3>Permission settings</h3>
      <div className="mini"><b>New roles start with view access
        {/* <small>Otherwise a new role starts with no access</small> */}
        </b><Toggle on={A.permSettings.newRoleView} onChange={(v) => A.setPermSettings({ newRoleView: v })} label="New roles start with view access" /></div>
      <div className="mini">
        <b>Hide menu items a person cannot open
          {/* <small>Otherwise they appear greyed out</small> */}
      </b><Toggle on={A.permSettings.hideRestricted} onChange={(v) => A.setPermSettings({ hideRestricted: v })} label="Hide restricted menu items" /></div>
      <label className="fl" style={{ maxWidth: 360 }}>Refund approval limit (₦, 0 for none)<input type="number" min="0" defaultValue={A.permSettings.refundLimit} onBlur={(e) => +e.target.value >= 0 && +e.target.value !== A.permSettings.refundLimit && A.setPermSettings({ refundLimit: +e.target.value })} /></label>
      {/* <p className="note">The refund limit is saved but not enforced yet. It needs the backend. The other two settings apply now.</p> */}
      </section>}
    {form && <Modal2 onClose={() => setForm(null)}><h3>{form.copy ? 'Duplicate role' : 'Create role'}</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); if (form.copy) { A.saveRole({ name: form.name.trim(), description: form.description.trim(), permissions: form.copy }); setForm(null) } else create(e) }}>
        <label>Role name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        {!form.copy && <label>Start from<Sel v={form.template} set={(v) => setForm({ ...form, template: v })} opts={Object.keys(TEMPLATES)} /></label>}
        {taken && <p className="err">A role with this name already exists.</p>}<button className="btn btn-green" disabled={!form.name.trim() || taken}>Save role</button></form></Modal2>}
  </>)
}
