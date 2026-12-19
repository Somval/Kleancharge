import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin, balOf } from '../../context/AdminContext.jsx'
import { naira, startOf } from '../../context/StoreContext.jsx'
import { Pill, Drawer, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All', 'Charging', 'Subscriptions', 'Wallet', 'History', 'References']
const RANGE = { Today: 1, 'Last 7 days': 7, 'Last 30 days': 30 }
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export function Transactions() {
  const A = useAdmin()
  const [tab, setTab] = useState('All'), [q, setQ] = useState(''), [rg, setRg] = useState(''), [sel, setSel] = useState(null), [who, setWho] = useState(''), [rq, setRq] = useState('')
  const bk = (id) => A.bookings.find((b) => b.id === id)
  // one ledger built from payments, wallet entries and refunds (wallet top-up payments are left out: the wallet entry already covers them)
  const all = [
    ...A.payments.filter((p) => p.kind !== 'Wallet funding').map((p) => ({ id: p.id, ref: p.ref, src: p.gatewayRef, cat: p.kind === 'Subscription' ? 'Subscriptions' : 'Charging', type: p.kind === 'Subscription' ? 'Subscription payment' : 'Charge payment', customerId: p.customerId, amount: p.amount, dir: 'in', status: p.status, at: p.createdAt, bookingId: p.bookingId, detail: p.method })),
    ...A.walletTx.map((t) => ({ id: t.id, ref: t.ref, src: '', cat: 'Wallet', type: 'Wallet ' + t.kind.toLowerCase(), customerId: t.customerId, amount: t.amount, dir: t.direction === 'credit' ? 'in' : 'out', status: 'Completed', at: t.createdAt, detail: t.reason || t.method || '' })),
    ...A.refunds.map((r) => ({ id: r.id, ref: 'RFD-' + r.id.toUpperCase(), src: '', cat: 'Charging', type: 'Refund', customerId: r.customerId, amount: r.amount, dir: 'out', status: r.status, at: r.createdAt || 0, bookingId: r.bookingId, detail: r.reason })),
  ].sort((a, b) => b.at - a.at)
  const bref = (t) => (t.bookingId ? bk(t.bookingId)?.ref || '' : '')
  const inRange = (t) => !rg || t.at >= Date.now() - RANGE[rg] * 864e5
  const list = all.filter((t) => (tab === 'All' || t.cat === tab) && inRange(t) && (!q || (t.ref + t.src + bref(t) + A.custName(t.customerId) + t.type).toLowerCase().includes(q.toLowerCase())))
  const done = (t) => ['Successful', 'Completed', 'Approved', 'Processed'].includes(t.status)
  const sum = (f) => all.filter((t) => done(t) && f(t)).reduce((s, t) => s + t.amount, 0)
  const t = all.find((x) => x.id === sel)
  const cid = who || A.customers[0]?.id, hist = all.filter((x) => x.customerId === cid)
  const hits = rq.trim().length < 3 ? [] : all.filter((x) => [x.ref, x.src, bref(x), x.id].join(' ').toLowerCase().includes(rq.trim().toLowerCase()))
  const csv = () => { const rows = [['Reference', 'Type', 'Customer', 'Detail', 'Amount', 'Status', 'Date', 'Booking', 'Source reference'], ...list.map((x) => [x.ref, x.type, A.custName(x.customerId), x.detail, (x.dir === 'in' ? '' : '-') + x.amount, x.status, x.at ? new Date(x.at).toISOString() : '', bref(x), x.src])]
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'kleancharge-transactions.csv'; a.click() }
  const Rows = ({ rows, empty }) => (<section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.3fr 1.2fr 1.2fr 1fr 1.2fr .9fr 24px' }}><div className="tr th"><span>Reference</span><span>Customer</span><span>Type</span><span>Amount</span><span>Date</span><span>Status</span><span /></div>
    {rows.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.ref}</b><small>{bref(x) || x.detail}</small></span><span>{A.custName(x.customerId)}</span><span>{x.type}</span><span><b>{x.dir === 'in' ? '+' : '−'}{naira(x.amount)}</b></span><span>{x.at ? time(x.at) : '—'}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
    {!rows.length && <div className="empty"><Icon n="layers" size={28} /><b>{empty}</b></div>}</div></section>)
  return (<>
    <Head t="Transaction management" p={`${all.length} transactions across charging, subscriptions, wallets and refunds`}>{['All', 'Charging', 'Subscriptions', 'Wallet'].includes(tab) && <button className="btn btn-ghost-d sm" disabled={!list.length} onClick={csv}>Export CSV</button>}</Head>
    <div className="kpi4 kpi5">{[['Charging payments', naira(sum((x) => x.type === 'Charge payment'))], ['Subscription payments', naira(sum((x) => x.cat === 'Subscriptions'))], ['Wallet funded', naira(sum((x) => x.type === 'Wallet funding'))], ['Refunds approved or paid', naira(sum((x) => x.type === 'Refund'))], ['Transactions', all.length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
    <div className="bk-grid" role="tablist" style={{ margin: '1rem 0' }}>{TABS.map((x) => <button key={x} role="tab" aria-selected={tab === x} className={'bk-chip' + (tab === x ? ' on' : '')} onClick={() => setTab(x)}>{x}</button>)}</div>
    {['All', 'Charging', 'Subscriptions', 'Wallet'].includes(tab) && <><Toolbar q={q} setQ={setQ}><Sel v={rg} set={setRg} all="All time" opts={Object.keys(RANGE)} /></Toolbar><Rows rows={list} empty="No transactions match" /></>}
    {tab === 'History' && <><label className="fl" style={{ maxWidth: 360 }}>Customer<Sel v={cid} set={setWho} opts={A.customers.map((c) => ({ v: c.id, l: c.name }))} /></label>
      <div className="kpi4" style={{ margin: '1rem 0' }}>{[['Paid', naira(hist.filter((x) => done(x) && x.dir === 'in' && x.cat !== 'Wallet').reduce((s, x) => s + x.amount, 0))], ['Refunded', naira(hist.filter((x) => x.type === 'Refund' && done(x)).reduce((s, x) => s + x.amount, 0))], ['Wallet balance', naira(balOf(A.walletTx, cid))], ['Transactions', hist.length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
      <Rows rows={hist} empty="This customer has no transactions yet" /></>}
    {tab === 'References' && <section className="panel"><h3>Find a transaction by reference</h3>
      <input className="ta" style={{ maxWidth: 420 }} autoFocus placeholder="e.g. PAY-, WLT-, RFD- or a booking reference" value={rq} onChange={(e) => setRq(e.target.value)} />
      <p className="note">Matches payment, gateway, wallet and refund references, and booking references (which find every transaction on that booking).</p>
      {rq.trim().length >= 3 && <Rows rows={hits} empty="No transaction has that reference" />}</section>}
    {t && <Drawer title={t.ref} sub={t.type} onClose={() => setSel(null)}>
      <Pill s={t.status} />
      <h4 className="h4">Transaction details</h4>
      <Field l="Amount" v={`${t.dir === 'in' ? '+' : '−'}${naira(t.amount)}`} /><Field l="Customer" v={A.custName(t.customerId)} /><Field l="Category" v={t.cat} /><Field l="Detail" v={t.detail || '—'} /><Field l="Date" v={t.at ? time(t.at) : '—'} />
      <h4 className="h4">References</h4>
      <Field l="Transaction" v={t.ref} /><Field l="Gateway reference" v={t.src || '—'} /><Field l="Booking" v={bref(t) || '—'} />
      {t.bookingId && <><h4 className="h4">Other transactions on this booking</h4>{all.filter((x) => x.bookingId === t.bookingId && x.id !== t.id).map((x) => <div className="mini" key={x.id}><b>{x.ref}</b><span>{x.type}</span><button className="link" onClick={() => setSel(x.id)}>Open</button></div>)}{!all.some((x) => x.bookingId === t.bookingId && x.id !== t.id) && <p>None.</p>}</>}
    </Drawer>}
  </>)
}
