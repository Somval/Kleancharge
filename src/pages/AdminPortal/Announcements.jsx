import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function Announcements() {
  const A = useAdmin(); const [f, setF] = useState({ title: '', body: '' })
  return (<><Head t="Announcements" p="Published items appear on the customer dashboard" />
    <div className="dgrid"><section className="panel"><h3>New announcement</h3><form className="form" onSubmit={(e) => { e.preventDefault(); A.addAnn(f); setF({ title: '', body: '' }) }}><label>Title<input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label><label>Message<textarea required rows="4" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label><button className="btn btn-green">Publish</button></form></section>
      <section className="panel"><h3>All announcements</h3>{A.announcements.map((a) => <div className="annrow" key={a.id}><div><b>{a.title}</b><p>{a.body}</p><small>{fmt(a.date)}</small></div><div className="annr"><Toggle on={a.published} onChange={() => A.toggleAnn(a.id)} label="Published" /><button className="link" onClick={() => A.delAnn(a.id)}>Delete</button></div></div>)}</section></div>
    <p className="note"><button className="link" onClick={A.reset}>Reset demo data</button></p></>)
}
