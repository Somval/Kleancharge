import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function Customers() {
  const A = useAdmin(); const [q, setQ] = useState(''), [ty, setTy] = useState(''), [sel, setSel] = useState(null)
  const list = A.customers.filter((c) => (!ty || c.type === ty) && (!q || (c.name + c.email).toLowerCase().includes(q.toLowerCase())))
  const c = A.customers.find((x) => x.id === sel), bs = c ? A.bookings.filter((b) => b.customerId === c.id) : []
  return (<>
    <Head t="Customers" p={`${A.customers.length} accounts`} />
    <Toolbar q={q} setQ={setQ}><Sel v={ty} set={setTy} all="All types" opts={['Private', 'Fleet']} /></Toolbar>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr 1fr 1fr .8fr .9fr 24px' }}><div className="tr th"><span>Customer</span><span>Type</span><span>Plan</span><span>Bookings</span><span>Status</span><span /></div>
      {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.email}</small></span><span>{x.type}{x.category && <small>{x.category}</small>}</span><span>{x.plan || 'Pay per use'}</span><span>{A.bookings.filter((b) => b.customerId === x.id).length}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}</div></section>
    {c && <Drawer title={c.name} sub={c.email} onClose={() => setSel(null)}><Pill s={c.status} /><Field l="Phone" v={c.phone} /><Field l="Account type" v={c.type + (c.category ? ' · ' + c.category : '')} /><Field l="Plan" v={c.plan || 'Pay per use'} /><Field l="Member since" v={fmt(c.joined)} />
      <h4 className="h4">Recent bookings</h4>{bs.slice(-5).reverse().map((b) => <div className="mini" key={b.id}><b>{b.ref}</b><span>{fmt(b.date)}</span><Pill s={b.status} /></div>)}
      <div className="actions"><button className="btn btn-ghost-d" onClick={() => A.toggleCustomer(c.id)}>{c.status === 'Active' ? 'Suspend account' : 'Reactivate account'}</button></div></Drawer>}
  </>)
}
