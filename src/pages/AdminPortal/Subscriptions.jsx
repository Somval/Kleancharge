import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira, fmt } from '../../context/StoreContext.jsx'
import { iso } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Head, Sel } from './shared.jsx'

const TABS = ['Plans & pricing', 'Active', 'Pending', 'Expired', 'Renewals', 'Upgrades & downgrades', 'Usage limits']
const REASONS = ['Customer request', 'Non-payment', 'Misuse of service', 'Other']
const date = (d) => (d ? fmt(d) : '—')

function PlanRow({ p, subs }) {
  const A = useAdmin(), [f, setF] = useState({ kwh: p.kwh, price: p.price || '' }), dirty = +f.kwh !== p.kwh || +(f.price || 0) !== (p.price || 0)
  return (<div className="tr"><span><b>{p.name}</b><small>{subs} subscriber{subs === 1 ? '' : 's'}</small></span>
    <span><input className="num" type="number" min="1" value={f.kwh} onChange={(e) => setF({ ...f, kwh: e.target.value })} /></span>
    <span><input className="num" type="number" min="0" placeholder="Set price" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></span>
    <span><Toggle on={p.active} onChange={(v) => A.setPlan(p.name, { active: v })} label={`${p.name} active`} /></span>
    <span><button className="btn btn-green sm" disabled={!dirty || !(+f.kwh > 0)} onClick={() => A.setPlan(p.name, { kwh: +f.kwh, price: +(f.price || 0) })}>Save</button></span></div>)
}

export function Subscriptions() {
  const A = useAdmin(), today = iso(0)
  const [tab, setTab] = useState('Plans & pricing'), [sel, setSel] = useState(null), [form, setForm] = useState(null), [pf, setPf] = useState(null), [why, setWhy] = useState(null)
  const cust = (id) => A.customers.find((c) => c.id === id)
  const price = (n) => A.plans.find((p) => p.name === n)?.price || 0
  const limit = (s) => A.plans.find((p) => p.name === s.plan)?.kwh || 0
  const used = (s) => (s.periodStart ? A.bookings.filter((b) => b.customerId === s.customerId && b.coverage === 'plan' && b.status !== 'Cancelled' && b.date >= s.periodStart).reduce((t, b) => t + (b.kwh || 0), 0) : 0)
  const by = (st) => A.subscriptions.filter((s) => s.status === st)
  const active = by('Active'), mrr = active.reduce((t, s) => t + price(s.plan), 0)
  const sorted = [...active].sort((a, b) => a.renewsOn.localeCompare(b.renewsOn))
  const changes = A.subscriptions.flatMap((s) => s.history.filter((h) => h.type !== 'Renewal').map((h) => ({ ...h, s }))).sort((a, b) => b.at - a.at)
  const s = A.subscriptions.find((x) => x.id === sel)
  const free = A.customers.filter((c) => !A.subscriptions.some((x) => x.customerId === c.id && x.status !== 'Expired'))
  const live = A.plans.filter((p) => p.active)
  const Bar = ({ x }) => { const u = used(x), l = limit(x) || 1; return <><span>{u} / {limit(x)} kWh</span><div className="bar2"><i style={{ width: Math.min(100, (u / l) * 100) + '%' }} /></div></> }
  const List = ({ list, empty }) => (<section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr 1fr 1.3fr 1.1fr .9fr 24px' }}><div className="tr th"><span>Customer</span><span>Plan</span><span>Usage this period</span><span>Renews</span><span>Status</span><span /></div>
    {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{cust(x.customerId)?.name}</b><small>{cust(x.customerId)?.email}</small></span><span>{x.plan}</span><span>{x.periodStart ? <Bar x={x} /> : '—'}</span><span>{date(x.renewsOn)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
    {!list.length && <div className="empty"><Icon n="layers" size={28} /><b>{empty}</b></div>}</div></section>)
  return (<>
    <Head t="Subscription & plan management" p={`${active.length} active · ${by('Pending').length} pending · monthly recurring revenue ${mrr ? naira(mrr) : 'not set (plan prices are blank)'}
    `}>
      <button className="btn btn-ghost-d sm" onClick={() => setPf({ name: '', kwh: 100, price: '' })}>Create plan</button><button className="btn btn-green sm" disabled={!free.length || !live.length} onClick={() => setForm({ customerId: free[0]?.id, plan: live[0]?.name })}>New subscription</button></Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{['Active', 'Pending', 'Expired'].includes(t) ? ` (${by(t).length})` : ''}</button>)}</div>
    {tab === 'Plans & pricing' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.2fr 1fr 1.2fr .7fr .7fr' }}><div className="tr th"><span>Plan</span><span>Monthly kWh limit</span><span>Monthly price (₦)</span><span>Active</span><span /></div>{A.plans.map((p) => <PlanRow key={p.name + p.kwh + p.price} p={p} subs={by('Active').filter((x) => x.plan === p.name).length} />)}</div></section>}
    {tab === 'Active' && <List list={active} empty="No active subscriptions" />}
    {tab === 'Pending' && <List list={by('Pending')} empty="No pending subscriptions" />}
    {tab === 'Expired' && <List list={by('Expired')} empty="No expired subscriptions" />}
    {tab === 'Renewals' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr 1fr 1.2fr 1fr 1fr' }}><div className="tr th"><span>Customer</span><span>Plan</span><span>Renews</span><span>Auto-renew</span><span /></div>
      {sorted.map((x) => { const d = Math.round((new Date(x.renewsOn) - new Date(today)) / 864e5); return <div className="tr" key={x.id}><span><b>{cust(x.customerId)?.name}</b></span><span>{x.plan}</span><span>{date(x.renewsOn)}<small>{d < 0 ? 'Overdue' : d === 0 ? 'Today' : d <= 7 ? `In ${d} days` : ''}</small></span><span><Toggle on={x.autoRenew} onChange={(v) => A.setAutoRenew(x.id, v)} label="Auto-renew" /></span><span><button className="btn btn-ghost-d sm" onClick={() => A.renewSubscription(x.id)}>Renew now</button></span></div> })}
      {!sorted.length && <div className="empty"><Icon n="layers" size={28} /><b>Nothing to renew</b></div>}</div></section>}
    {tab === 'Upgrades & downgrades' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr 1.3fr 1fr 1fr' }}><div className="tr th"><span>Customer</span><span>Change</span><span>Type</span><span>Date</span></div>
      {changes.map((h, k) => <div className="tr" key={k}><span><b>{cust(h.s.customerId)?.name}</b></span><span>{h.from} to {h.to}</span><span><Pill s={h.type} /></span><span>{new Date(h.at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>)}
      {!changes.length && <div className="empty"><Icon n="layers" size={28} /><b>No plan changes yet</b></div>}</div></section>}
    {tab === 'Usage limits' && <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.4fr 1fr 1.6fr 1fr' }}><div className="tr th"><span>Customer</span><span>Plan</span><span>Used this period</span><span>Alert</span></div>
      {[...active].sort((a, b) => used(b) / (limit(b) || 1) - used(a) / (limit(a) || 1)).map((x) => { const r = used(x) / (limit(x) || 1); return <div className="tr" key={x.id}><span><b>{cust(x.customerId)?.name}</b></span><span>{x.plan}</span><span><Bar x={x} /></span><span>{r >= 1 ? 'Limit reached' : r >= 0.8 ? 'Near limit' : '—'}</span></div> })}
      {!active.length && <div className="empty"><Icon n="layers" size={28} /><b>No active subscriptions</b></div>}</div><p className="note">Limits are set per plan under Plans & pricing. Usage counts plan-covered bookings since the current period started.</p></section>}
    {s && <Drawer title={cust(s.customerId)?.name} sub={`${s.plan} plan`} onClose={() => { setSel(null); setWhy(null) }}>
      <Pill s={s.status} />
      <h4 className="h4">Details</h4>
      <Field l="Plan" v={`${s.plan} · ${limit(s)} kWh / month${price(s.plan) ? ' · ' + naira(price(s.plan)) : ''}`} /><Field l="Started" v={date(s.startedAt)} /><Field l="Renews" v={date(s.renewsOn)} /><Field l="Used this period" v={s.periodStart ? `${used(s)} of ${limit(s)} kWh` : '—'} />
      {s.endReason && <Field l="Ended because" v={s.endReason} />}
      {s.status === 'Active' && <><label className="fl">Change plan<Sel v={s.plan} set={(v) => A.changeSubPlan(s.id, v)} opts={live.map((p) => p.name)} /></label><div className="dtop"><span>Auto-renew</span><Toggle on={s.autoRenew} onChange={(v) => A.setAutoRenew(s.id, v)} label="Auto-renew" /></div></>}
      <div className="actions">{s.status === 'Pending' && <button className="btn btn-green" onClick={() => A.activateSubscription(s.id)}>Activate (payment received)</button>}{s.status !== 'Pending' && <button className="btn btn-green" onClick={() => A.renewSubscription(s.id)}>{s.status === 'Expired' ? 'Reactivate' : 'Renew now'}</button>}</div>
      {s.history.length > 0 && <><h4 className="h4">History</h4>{s.history.map((h, k) => <div className="mini" key={k}><b>{h.type}</b><span>{h.from === h.to ? h.to : `${h.from} to ${h.to}`}</span><span>{new Date(h.at).toLocaleDateString('en-NG')}</span></div>)}</>}
      {s.status !== 'Expired' && <><h4 className="h4">End subscription</h4><Sel v={why ?? ''} set={setWhy} all="Select a reason" opts={REASONS} /><div className="actions"><button className="btn btn-ghost-d" disabled={!why} onClick={() => { A.cancelSubscription(s.id, why); setWhy(null) }}>End subscription</button></div></>}
    </Drawer>}
    {form && <Modal2 onClose={() => setForm(null)}><h3>New subscription</h3><p>It starts as pending until you confirm payment.</p>
      <div className="form"><label>Customer<Sel v={form.customerId} set={(v) => setForm({ ...form, customerId: v })} opts={free.map((c) => ({ v: c.id, l: c.name }))} /></label><label>Plan<Sel v={form.plan} set={(v) => setForm({ ...form, plan: v })} opts={live.map((p) => p.name)} /></label></div>
      <button className="btn btn-green" onClick={() => { A.addSubscription(form.customerId, form.plan); setForm(null); setTab('Pending') }}>Create subscription</button></Modal2>}
    {pf && <Modal2 onClose={() => setPf(null)}><h3>Create subscription plan</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.createPlan({ name: pf.name.trim(), kwh: +pf.kwh, price: +(pf.price || 0) }); setPf(null) }}>
        <label>Plan name<input required value={pf.name} onChange={(e) => setPf({ ...pf, name: e.target.value })} /></label>
        <label>Monthly kWh limit<input required type="number" min="1" value={pf.kwh} onChange={(e) => setPf({ ...pf, kwh: e.target.value })} /></label>
        <label>Monthly price (₦)<input type="number" min="0" placeholder="Set later" value={pf.price} onChange={(e) => setPf({ ...pf, price: e.target.value })} /></label>
        <button className="btn btn-green" disabled={!pf.name.trim() || A.plans.some((p) => p.name.toLowerCase() === pf.name.trim().toLowerCase())}>Create plan</button>{A.plans.some((p) => p.name.toLowerCase() === pf.name.trim().toLowerCase()) && <p className="err">A plan with this name already exists.</p>}</form></Modal2>}
  </>)
}
