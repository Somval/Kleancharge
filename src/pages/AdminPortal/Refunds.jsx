import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira } from '../../context/StoreContext.jsx'
import { Pill, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All', 'Pending', 'Approved', 'Rejected', 'Processed', 'History']
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const EVENT = { Pending: 'Reopened' }

function RefundDrawer({ r, onClose, onReject }) {
  const A = useAdmin(), [bank, setBank] = useState({ bank: r.bank, acct: r.acct, holder: r.holder }), [method, setMethod] = useState(r.acct ? 'Bank transfer' : 'Wallet'), [ref, setRef] = useState('')
  const b = A.bookings.find((x) => x.id === r.bookingId), dirty = Object.keys(bank).some((k) => bank[k] !== r[k]), hasBank = !!(r.acct && r.bank)
  return (<Drawer title={A.custName(r.customerId)} sub={b?.ref} onClose={onClose}>
    <Pill s={r.status} />
    <h4 className="h4">Refund details</h4>
    <Field l="Amount" v={naira(r.amount)} /><Field l="Reason" v={r.reason} /><Field l="Requested" v={time(r.createdAt)} />{r.note && <Field l="Note" v={r.note} />}{r.status === 'Processed' && <><Field l="Paid by" v={r.method} /><Field l="Reference" v={r.processedRef} /></>}
    {r.status !== 'Processed' && <><h4 className="h4">Bank details</h4>
      <div className="form"><label>Bank<input value={bank.bank} onChange={(e) => setBank({ ...bank, bank: e.target.value })} /></label><label>Account number<input inputMode="numeric" value={bank.acct} onChange={(e) => setBank({ ...bank, acct: e.target.value.replace(/\D/g, '').slice(0, 10) })} /></label><label>Account name<input value={bank.holder} onChange={(e) => setBank({ ...bank, holder: e.target.value })} /></label></div>
      <div className="actions"><button className="btn btn-ghost-d sm" disabled={!dirty || bank.acct.length !== 10 || !bank.bank.trim()} onClick={() => A.saveRefundBank(r.id, bank.bank.trim(), bank.acct, bank.holder.trim())}>Save bank details</button></div></>}
    {r.status === 'Pending' && <div className="actions"><button className="btn btn-green" onClick={() => A.decide(r.id, 'Approved')}>Approve</button><button className="btn btn-ghost-d" onClick={onReject}>Reject</button></div>}
    {r.status === 'Rejected' && <div className="actions"><button className="btn btn-ghost-d" onClick={() => A.decide(r.id, 'Pending', '', 'Reopened')}>Reopen request</button></div>}
    {r.status === 'Approved' && <><h4 className="h4">Pay out</h4>
      <label className="fl">Refund to<Sel v={method} set={setMethod} opts={['Bank transfer', 'Wallet']} /></label>
      {method === 'Bank transfer' && <label className="fl">Transfer reference (optional)<input value={ref} onChange={(e) => setRef(e.target.value)} /></label>}
      {method === 'Bank transfer' && !hasBank && <p className="note">Add the customer's bank details above first, or refund to their wallet.</p>}
      <div className="actions"><button className="btn btn-green" disabled={method === 'Bank transfer' && !hasBank} onClick={() => { A.processRefund(r.id, method === 'Wallet' ? 'Wallet' : 'Bank transfer', ref.trim()); onClose() }}>{method === 'Wallet' ? 'Credit wallet' : 'Mark as paid'}</button></div></>}
    <h4 className="h4">Timeline</h4>
    {[...r.history].reverse().map((h, k) => <div className="mini" key={k}><b>{EVENT[h.event] || h.event}</b><span>{h.note || ''}</span><span>{time(h.at)}</span></div>)}
  </Drawer>)
}

export function Refunds() {
  const A = useAdmin()
  const [tab, setTab] = useState('All'), [q, setQ] = useState(''), [sel, setSel] = useState(null), [rej, setRej] = useState(null), [note, setNote] = useState('')
  const by = (s) => A.refunds.filter((r) => r.status === s), tot = (l) => l.reduce((s, r) => s + r.amount, 0)
  const ref = (r) => A.bookings.find((b) => b.id === r.bookingId)?.ref || ''
  const list = [...A.refunds].sort((a, b) => b.createdAt - a.createdAt).filter((r) => (tab === 'All' || r.status === tab) && (!q || (A.custName(r.customerId) + ref(r) + r.reason).toLowerCase().includes(q.toLowerCase())))
  const events = A.refunds.flatMap((r) => r.history.map((h) => ({ ...h, r }))).sort((a, b) => b.at - a.at)
  const r = A.refunds.find((x) => x.id === sel)
  return (<>
    <Head t="Refund management" p={`${A.refunds.length} refund requests`} />
    <div className="kpi4">{[['Pending review', `${by('Pending').length} · ${naira(tot(by('Pending')))}`], ['Approved, not yet paid', `${by('Approved').length} · ${naira(tot(by('Approved')))}`], ['Processed', `${by('Processed').length} · ${naira(tot(by('Processed')))}`], ['Rejected', by('Rejected').length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
    <div className="bk-grid" role="tablist" style={{ margin: '1rem 0' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}{t !== 'History' ? ` (${t === 'All' ? A.refunds.length : by(t).length})` : ''}</button>)}</div>
    {tab !== 'History' ? <><Toolbar q={q} setQ={setQ} />
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.3fr 1fr 1.3fr 1.2fr .9fr 24px' }}><div className="tr th"><span>Customer</span><span>Amount</span><span>Reason</span><span>Requested</span><span>Status</span><span /></div>
        {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{A.custName(x.customerId)}</b><small>{ref(x)}</small></span><span><b>{naira(x.amount)}</b></span><span>{x.reason}</span><span>{time(x.createdAt)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="wallet" size={28} /><b>No refunds here</b></div>}</div></section></>
    : <section className="panel"><h3>Refund history</h3><ul className="feed">{events.map((e, k) => <li key={k}><i /><div><b>{EVENT[e.event] || e.event}</b> · {A.custName(e.r.customerId)} · {naira(e.r.amount)}{e.note ? ` · ${e.note}` : ''}<small>{time(e.at)}</small></div></li>)}</ul>{!events.length && <p>No refund activity yet.</p>}</section>}
    {r && <RefundDrawer key={r.id + r.status} r={r} onClose={() => setSel(null)} onReject={() => { setRej(r.id); setNote('') }} />}
    {rej && <Modal2 onClose={() => setRej(null)}><h3>Reject refund</h3><p>Add a note the customer will see.</p><textarea className="ta" rows="3" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-green" disabled={!note.trim()} onClick={() => { A.decide(rej, 'Rejected', note.trim()); setRej(null) }}>Reject refund</button></Modal2>}
  </>)
}
