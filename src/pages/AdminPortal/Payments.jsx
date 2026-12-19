import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira } from '../../context/StoreContext.jsx'
import { Pill, Toggle, Drawer, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All', 'Successful', 'Pending', 'Failed', 'Methods', 'Gateway', 'Reconciliation']
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const sum = (a) => a.reduce((s, x) => s + x.amount, 0)

export function Payments() {
  const A = useAdmin()
  const [tab, setTab] = useState('All'), [q, setQ] = useState(''), [m, setM] = useState(''), [sel, setSel] = useState(null), [note, setNote] = useState('')
  const by = (st) => A.payments.filter((p) => p.status === st)
  const ok = by('Successful'), pend = by('Pending'), bad = by('Failed')
  const rate = ok.length + bad.length ? Math.round((ok.length / (ok.length + bad.length)) * 100) : 100
  const booking = (p) => A.bookings.find((b) => b.id === p.bookingId)
  const cust = (p) => A.custName(p.customerId)
  const sorted = [...A.payments].sort((a, b) => b.createdAt - a.createdAt)
  const list = sorted.filter((p) => (['All', 'Successful', 'Pending', 'Failed'].includes(tab) ? tab === 'All' || p.status === tab : true) && (!m || p.method === m) && (!q || (p.ref + cust(p) + (booking(p)?.ref || '') + p.gatewayRef).toLowerCase().includes(q.toLowerCase())))
  const p = A.payments.find((x) => x.id === sel)
  const toReconcile = ok.filter((x) => !x.reconciled)
  const issues = A.payments.flatMap((x) => { const b = booking(x), r = []
    if (b && x.status === 'Successful' && x.amount !== b.amount) r.push(`Amount differs from booking (${naira(b.amount)})`)
    if (b && b.status === 'Cancelled' && x.status === 'Successful' && !A.refunds.some((f) => f.bookingId === b.id && ['Approved', 'Processed'].includes(f.status))) r.push('Booking cancelled, refund not yet approved')
    if (x.status === 'Pending' && Date.now() - x.createdAt > 864e5) r.push('Pending for over 24 hours')
    if (x.status === 'Failed' && b && !['Cancelled', 'Completed'].includes(b.status)) r.push('Payment failed but the booking is still open')
    return r.map((why) => ({ x, why })) })
  const gw = A.gateway, stat = (g) => { const r = A.payments.filter((x) => x.gateway === g); const s = r.filter((x) => x.status === 'Successful').length, f = r.filter((x) => x.status === 'Failed').length; return { n: r.length, rate: s + f ? Math.round((s / (s + f)) * 100) + '%' : '—' } }
  const Table = ({ rows }) => (<section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.2fr 1.2fr 1.1fr .9fr 1.2fr .9fr 24px' }}><div className="tr th"><span>Reference</span><span>Customer</span><span>Method</span><span>Amount</span><span>Date</span><span>Status</span><span /></div>
    {rows.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.ref}</b><small>{x.kind}{booking(x) ? ' · ' + booking(x).ref : ''}</small></span><span>{cust(x)}</span><span>{x.method}<small>{x.gateway}</small></span><span>{naira(x.amount)}</span><span>{time(x.createdAt)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
    {!rows.length && <div className="empty"><Icon n="wallet" size={28} /><b>No payments here</b></div>}</div></section>)
  return (<>
    <Head t="Payment management" p={`${A.payments.length} payments · ${rate}% success rate`} />
    <div className="kpi4">{[['Collected', naira(sum(ok))], ['Pending', `${naira(sum(pend))} (${pend.length})`], ['Failed', bad.length], ['Not yet reconciled', `${toReconcile.length}`]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
    <div className="bk-grid" role="tablist" style={{ margin: '1rem 0' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{['Successful', 'Pending', 'Failed'].includes(t) ? ` (${by(t).length})` : ''}</button>)}</div>
    {['All', 'Successful', 'Pending', 'Failed'].includes(tab) && <><Toolbar q={q} setQ={setQ}><Sel v={m} set={setM} all="All methods" opts={A.paymentMethods.map((x) => x.name)} /></Toolbar><Table rows={list} /></>}
    {tab === 'Methods' && <section className="panel"><h3>Payment methods</h3>{A.paymentMethods.map((x) => <div className="mini" key={x.name}><b>{x.name}</b><span>{x.name === 'Wallet' ? 'Arrives with Wallet Management' : x.name === 'Card' ? `Processed by ${gw.default}` : 'Confirmed by you when the transfer arrives'}</span><Toggle on={x.enabled} onChange={(v) => A.setPayMethod(x.name, v)} label={`${x.name} enabled`} /></div>)}
    {/* <p className="note">Customers only see enabled methods on the one-time order page.</p> */}
    </section>}
    {tab === 'Gateway' && <><div className="grid3 tight3 two">{['Paystack', 'Flutterwave'].map((g) => <div className="card pad" key={g}><div className="dtop"><b>{g}</b>{gw.default === g && <Pill s="Default" />}<Toggle on={gw[g].enabled} onChange={(v) => A.setGateway({ [g]: { ...gw[g], enabled: v } })} label={`${g} enabled`} /></div>
      {/* <label className="fl">Mode<Sel v={gw[g].mode} set={(v) => A.setGateway({ [g]: { ...gw[g], mode: v } })} opts={['Test', 'Live']} /></label> */}
      <Field l="Payments" v={stat(g).n} /><Field l="Success rate" v={stat(g).rate} /><Field l="Connection" v="Not connected" />
      <div className="actions"><button className="btn btn-ghost-d sm" disabled={!gw[g].enabled || gw.default === g} onClick={() => A.setGateway({ default: g })}>Make default</button></div></div>)}</div>
      {/* <p className="note">Card payments are simulated until a gateway is connected. API keys are set on the server, never in the browser, so they are not entered here.</p> */}
      </>}
    {tab === 'Reconciliation' && <>
      <div className="kpi4">{[['Successful payments', `${ok.length} · ${naira(sum(ok))}`], ['Reconciled', `${ok.length - toReconcile.length} · ${naira(sum(ok.filter((x) => x.reconciled)))}`], ['To reconcile', `${toReconcile.length} · ${naira(sum(toReconcile))}`], ['Exceptions', issues.length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
      <section className="panel"><h3>Exceptions</h3>{issues.length ? issues.map(({ x, why }, k) => <div className="mini" key={k}><b>{x.ref} · {cust(x)}</b><span>{why}</span><button className="link" onClick={() => setSel(x.id)}>Open</button></div>) : <p>No exceptions. Payments and bookings agree.</p>}</section>
      <section className="panel"><div className="panel-h"><h3>Awaiting reconciliation</h3><button className="btn btn-green sm" disabled={!toReconcile.length} onClick={() => A.reconcilePayments(toReconcile.map((x) => x.id))}>Mark all reconciled</button></div>
        {toReconcile.slice(0, 30).map((x) => <div className="mini" key={x.id}><b>{x.ref}</b><span>{x.method} · {naira(x.amount)} · {time(x.createdAt)}</span><button className="link" onClick={() => A.reconcilePayments([x.id])}>Mark reconciled</button></div>)}{!toReconcile.length && <p>Everything is reconciled.</p>}</section></>}
    {p && <Drawer title={p.ref} sub={cust(p)} onClose={() => { setSel(null); setNote('') }}>
      <Pill s={p.status} />
      <h4 className="h4">Payment details</h4>
      <Field l="Amount" v={naira(p.amount)} /><Field l="For" v={p.kind + (booking(p) ? ' · ' + booking(p).ref : '')} /><Field l="Method" v={p.method} /><Field l="Gateway" v={p.gateway} /><Field l="Gateway reference" v={p.gatewayRef || '—'} /><Field l="Date" v={time(p.createdAt)} /><Field l="Reconciled" v={p.status === 'Successful' ? (p.reconciled ? 'Yes' : 'Not yet') : '—'} />{p.note && <Field l="Note" v={p.note} />}
      {p.status === 'Pending' && <><label className="fl">Note (optional)<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. transfer receipt checked" /></label><div className="actions"><button className="btn btn-green" onClick={() => A.setPaymentStatus(p.id, 'Successful', note)}>Confirm payment received</button><button className="btn btn-ghost-d" onClick={() => A.setPaymentStatus(p.id, 'Failed', note)}>Mark failed</button></div></>}
      {p.status === 'Successful' && <div className="actions"><button className="btn btn-ghost-d" onClick={() => A.reconcilePayments([p.id], !p.reconciled)}>{p.reconciled ? 'Mark not reconciled' : 'Mark reconciled'}</button></div>}
    </Drawer>}
  </>)
}
