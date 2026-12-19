import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira, fmt } from '../../context/StoreContext.jsx'
import { iso } from '../../data/adminSeed.js'
import { Pill, Drawer, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All', 'Active', 'Inactive', 'Suspended', 'Pending verification']
const REASONS = ['Payment issue', 'Misuse of service', 'Suspected fraud', 'Customer request', 'Other']

export function Customers() {
  const A = useAdmin(), cutoff = iso(-30)
  const [q, setQ] = useState(''), [ty, setTy] = useState(''), [tab, setTab] = useState('All'), [sel, setSel] = useState(null), [why, setWhy] = useState('')
  const mine = (c) => A.bookings.filter((b) => b.customerId === c.id)
  const last = (c) => mine(c).map((b) => b.date).sort().pop()
  const recent = (c) => (last(c) || '') >= cutoff
  const vehicles = (c) => A.vehicles.filter((v) => v.ownerId === c.id).map((v) => `${v.model} · ${v.plate}`)
  const match = { All: () => true, Active: (c) => c.status === 'Active' && recent(c), Inactive: (c) => c.status === 'Active' && !recent(c), Suspended: (c) => c.status === 'Suspended', 'Pending verification': (c) => !c.verified }
  const count = (t) => A.customers.filter(match[t]).length
  const list = A.customers.filter((c) => match[tab](c) && (!ty || c.type === ty) && (!q || (c.name + c.email + c.phone).toLowerCase().includes(q.toLowerCase())))
  const c = A.customers.find((x) => x.id === sel), bs = c ? mine(c).sort((a, b) => b.date.localeCompare(a.date)) : []
  const spent = bs.filter((b) => b.coverage === 'pay' && b.status !== 'Cancelled').reduce((s, b) => s + b.amount, 0)
  const close = () => { setSel(null); setWhy('') }
  return (<>
    <Head t="Customer management" p={`${A.customers.length} accounts · ${count('Pending verification')} awaiting verification`} />
    <div className="bk-grid" role="tablist" style={{ marginBottom: "1rem" }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t} ({count(t)})</button>)}</div>
    <Toolbar q={q} setQ={setQ}><Sel v={ty} set={setTy} all="All types" opts={['Private', 'Fleet', 'Guest']} /></Toolbar>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr .9fr 1fr 1fr .7fr .9fr 24px' }}><div className="tr th"><span>Customer</span><span>Type</span><span>Verification</span><span>Last booking</span><span>Vehicles</span><span>Status</span><span /></div>
      {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.email}</small></span><span>{x.type}{x.category && <small>{x.category}</small>}</span><span><Pill s={x.verified ? 'Verified' : 'Pending'} /></span><span>{last(x) ? fmt(last(x)) : '—'}</span><span>{vehicles(x).length}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
      {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No customers match</b></div>}</div></section>
    {c && <Drawer title={c.name} sub={c.email} onClose={close}>
      <Pill s={c.status} />
      <h4 className="h4">Details</h4>
      <Field l="Phone" v={c.phone || '—'} /><Field l="Account type" v={c.type + (c.category ? ' · ' + c.category : '')} /><Field l="Plan" v={c.plan || 'Pay per use'} /><Field l="Member since" v={fmt(c.joined)} /><Field l="Bookings" v={bs.length} /><Field l="Total paid (pay per use)" v={naira(spent)} />
      <h4 className="h4">Verification</h4>
      <Field l="Status" v={c.verified ? 'Verified' : 'Pending verification'} />
      <div className="actions"><button className="btn btn-green" onClick={() => A.setVerified(c.id, !c.verified)}>{c.verified ? 'Revoke verification' : 'Verify customer'}</button></div>
      <h4 className="h4">Vehicles ({vehicles(c).length})</h4>
      {vehicles(c).length ? vehicles(c).map((v) => <div className="mini" key={v}><b>{v}</b></div>) : <p>No vehicles used yet.</p>}
      <h4 className="h4">Activity history</h4>
      {bs.length ? bs.slice(0, 8).map((b) => <div className="mini" key={b.id}><b>{b.ref}</b><span>{fmt(b.date)}</span><Pill s={b.status} /></div>) : <p>No activity yet.</p>}
      <h4 className="h4">Suspension</h4>
      {c.status === 'Suspended' ? <><p>Suspended{c.suspendReason ? `: ${c.suspendReason}` : ''}</p><div className="actions"><button className="btn btn-green" onClick={() => A.reactivate(c.id)}>Reactivate account</button></div></>
        : <><Sel v={why} set={setWhy} all="Select a reason" opts={REASONS} /><div className="actions"><button className="btn btn-danger" disabled={!why} onClick={() => { A.suspend(c.id, why); setWhy('') }}>Suspend account</button></div></>}
    </Drawer>}
  </>)
}
