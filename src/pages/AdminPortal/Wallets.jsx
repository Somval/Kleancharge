import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin, balOf } from '../../context/AdminContext.jsx'
import { naira } from '../../context/StoreContext.jsx'
import { Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All wallets', 'Balances', 'Funding', 'Deductions', 'Adjustments', 'Transactions']
const REASONS = { Deduction: ['Charging session', 'Service fee', 'Penalty', 'Correction', 'Other'], Adjustment: ['Goodwill credit', 'Correction', 'Refund to wallet', 'Promo credit', 'Other'] }
const LOW = 5000
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const KIND = { Funding: 'Funding', Deductions: 'Deduction', Adjustments: 'Adjustment' }

export function Wallets() {
  const A = useAdmin()
  const [tab, setTab] = useState('All wallets'), [q, setQ] = useState(''), [f, setF] = useState(''), [sel, setSel] = useState(null), [form, setForm] = useState(null)
  const bal = (id) => balOf(A.walletTx, id)
  const rows = A.customers.map((c) => ({ c, b: bal(c.id), last: A.walletTx.find((t) => t.customerId === c.id)?.createdAt }))
  const held = rows.reduce((s, r) => s + r.b, 0), funded = rows.filter((r) => r.b > 0)
  const list = rows.filter((r) => (!f || (f === 'With balance' ? r.b > 0 : r.b === 0)) && (!q || (r.c.name + r.c.email).toLowerCase().includes(q.toLowerCase())))
  const low = funded.filter((r) => r.b < LOW)
  const txs = A.walletTx.filter((t) => tab === 'Transactions' || !KIND[tab] || t.kind === KIND[tab])
  const shown = txs.filter((t) => !q || (t.ref + A.custName(t.customerId) + (t.reason || '') + (t.note || '')).toLowerCase().includes(q.toLowerCase()))
  const c = A.customers.find((x) => x.id === sel)
  const open = (kind, customerId) => setForm({ kind, customerId: customerId || A.customers[0]?.id || '', direction: 'credit', amount: '', method: 'Bank Transfer', reason: '', note: '' })
  const amt = +form?.amount, dir = form?.kind === 'Funding' ? 'credit' : form?.kind === 'Deduction' ? 'debit' : form?.direction
  const short = form && dir === 'debit' && amt > bal(form.customerId)
  const submit = (e) => { e.preventDefault(); A.walletEntry({ customerId: form.customerId, kind: form.kind, direction: dir, amount: amt, method: form.method, reason: form.reason, note: form.note.trim() }); setForm(null) }
  const Tx = ({ list }) => (<section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.2fr 1.2fr 1.3fr 1fr 1fr 1.2fr' }}><div className="tr th"><span>Reference</span><span>Customer</span><span>Detail</span><span>Amount</span><span>Balance after</span><span>Date</span></div>
    {list.map((t) => <div className="tr" key={t.id}><span><b>{t.ref}</b><small>{t.kind}{t.kind === 'Adjustment' ? ` (${t.direction})` : ''}</small></span><span>{A.custName(t.customerId)}</span><span>{t.reason || t.method || '—'}<small>{t.note}</small></span><span><b>{t.direction === 'credit' ? '+' : '−'}{naira(t.amount)}</b></span><span>{naira(t.balanceAfter)}</span><span>{time(t.createdAt)}</span></div>)}
    {!list.length && <div className="empty"><Icon n="wallet" size={28} /><b>No wallet transactions yet</b></div>}</div></section>)
  const btn = KIND[tab] && <button className="btn btn-green sm" onClick={() => open(KIND[tab])}>{tab === 'Funding' ? 'Fund wallet' : tab === 'Deductions' ? 'Deduct from wallet' : 'Adjust wallet'}</button>
  return (<>
    <Head t="Wallet management" p={`${naira(held)} held across ${funded.length} wallet${funded.length === 1 ? '' : 's'}`}>{!KIND[tab] && <button className="btn btn-green sm" onClick={() => open('Funding')}>Fund wallet</button>}{btn}</Head>
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'All wallets' && <><Toolbar q={q} setQ={setQ}><Sel v={f} set={setF} all="All wallets" opts={['With balance', 'Empty']} /></Toolbar>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.5fr 1fr 1fr 1.2fr 24px' }}><div className="tr th"><span>Customer</span><span>Type</span><span>Balance</span><span>Last activity</span><span /></div>
        {list.map(({ c: x, b, last }) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.name}</b><small>{x.email}</small></span><span>{x.type}</span><span><b>{naira(b)}</b></span><span>{last ? time(last) : '—'}</span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="search" size={28} /><b>No wallets match</b></div>}</div></section></>}
    {tab === 'Balances' && <><div className="kpi4">{[['Total held', naira(held)], ['Wallets with a balance', funded.length], ['Average balance', funded.length ? naira(Math.round(held / funded.length)) : '—'], [`Low balance (under ${naira(LOW)})`, low.length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
      <section className="panel"><h3>Largest balances</h3>{[...funded].sort((a, b) => b.b - a.b).slice(0, 8).map(({ c: x, b }) => <div className="mini" key={x.id}><b>{x.name}</b><span>{naira(b)}</span><button className="link" onClick={() => setSel(x.id)}>Open</button></div>)}{!funded.length && <p>No wallet has a balance yet. Use Fund wallet to add one.</p>}</section>
      <section className="panel"><h3>Low balances</h3>{low.map(({ c: x, b }) => <div className="mini" key={x.id}><b>{x.name}</b><span>{naira(b)}</span><button className="link" onClick={() => open('Funding', x.id)}>Fund</button></div>)}{!low.length && <p>No low balances.</p>}</section></>}
    {(KIND[tab] || tab === 'Transactions') && <><Toolbar q={q} setQ={setQ} /><Tx list={shown} /></>}
    {c && <Drawer title={c.name} sub={c.email} onClose={() => setSel(null)}>
      <div className="load"><small>Wallet balance</small><b className="big2">{naira(bal(c.id))}</b></div>
      <div className="actions"><button className="btn btn-green sm" onClick={() => open('Funding', c.id)}>Fund</button><button className="btn btn-ghost-d sm" disabled={bal(c.id) <= 0} onClick={() => open('Deduction', c.id)}>Deduct</button><button className="btn btn-ghost-d sm" onClick={() => open('Adjustment', c.id)}>Adjust</button></div>
      <h4 className="h4">Recent transactions</h4>
      {A.walletTx.filter((t) => t.customerId === c.id).slice(0, 10).map((t) => <div className="mini" key={t.id}><b>{t.kind}{t.reason ? ` · ${t.reason}` : ''}</b><span>{time(t.createdAt)}</span><b>{t.direction === 'credit' ? '+' : '−'}{naira(t.amount)}</b></div>)}
      {!A.walletTx.some((t) => t.customerId === c.id) && <p>No transactions yet.</p>}
    </Drawer>}
    {form && <Modal2 onClose={() => setForm(null)}><h3>{form.kind === 'Funding' ? 'Fund wallet' : form.kind === 'Deduction' ? 'Deduct from wallet' : 'Adjust wallet'}</h3>
      <form className="form" onSubmit={submit}>
        <label>Customer<Sel v={form.customerId} set={(v) => setForm({ ...form, customerId: v })} opts={A.customers.map((x) => ({ v: x.id, l: `${x.name} (${naira(bal(x.id))})` }))} /></label>
        {form.kind === 'Adjustment' && <label>Type<Sel v={form.direction} set={(v) => setForm({ ...form, direction: v })} opts={[{ v: 'credit', l: 'Credit (add money)' }, { v: 'debit', l: 'Debit (remove money)' }]} /></label>}
        <label>Amount (₦)<input required type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
        {form.kind === 'Funding' && <label>Received by<Sel v={form.method} set={(v) => setForm({ ...form, method: v })} opts={['Bank Transfer', 'Card', 'Cash']} /></label>}
        {form.kind !== 'Funding' && <label>Reason<Sel v={form.reason} set={(v) => setForm({ ...form, reason: v })} all="Select a reason" opts={REASONS[form.kind]} /></label>}
        <label>Note{form.kind === 'Adjustment' ? '' : ' (optional)'}<input required={form.kind === 'Adjustment'} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
        {short && <p className="err">This is more than the wallet holds ({naira(bal(form.customerId))}).</p>}
        <button className="btn btn-green" disabled={!(amt > 0) || short || (form.kind !== 'Funding' && !form.reason)}>Confirm</button></form></Modal2>}
  </>)
}
