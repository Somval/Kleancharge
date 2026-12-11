import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function Refunds() {
  const A = useAdmin(); const [t, setT] = useState('Pending'), [rej, setRej] = useState(null), [note, setNote] = useState('')
  const list = A.refunds.filter((r) => r.status === t), tot = list.reduce((s, r) => s + r.amount, 0)
  return (<>
    <Head t="Refund requests" p="Review cancelled pay-per-use bookings" />
    <div className="seg">{['Pending', 'Approved', 'Rejected'].map((x) => <button key={x} className={t === x ? 'on' : ''} onClick={() => setT(x)}>{x} <em>{A.refunds.filter((r) => r.status === x).length}</em></button>)}</div>
    <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.2fr 1.2fr 1fr 1.3fr 1.5fr' }}><div className="tr th"><span>Customer</span><span>Bank account</span><span>Amount</span><span>Reason</span><span>{t === 'Pending' ? 'Decision' : 'Note'}</span></div>
      {list.map((r) => <div className="tr" key={r.id}><span><b>{A.custName(r.customerId)}</b><small>{A.bookings.find((b) => b.id === r.bookingId)?.ref}</small></span><span>{r.acct ? <>{r.bank}<small>•••• {r.acct.slice(-4)} · {r.holder}</small></> : <small>Awaiting bank details</small>}</span><span><b>{naira(r.amount)}</b></span><span>{r.reason}</span>
        <span>{t === 'Pending' ? <span className="btnrow"><button className="btn btn-green sm" disabled={!r.acct} onClick={() => A.decide(r.id, 'Approved')}>Approve</button><button className="btn btn-ghost-d sm" onClick={() => { setRej(r.id); setNote('') }}>Reject</button></span> : r.note || '—'}</span></div>)}
      {!list.length && <div className="empty"><Icon n="wallet" size={28} /><b>No {t.toLowerCase()} refunds</b></div>}</div>{!!list.length && <p className="note pad">Total: <b>{naira(tot)}</b></p>}</section>
    {rej && <Modal2 onClose={() => setRej(null)}><h3>Reject refund</h3><p>Add a note the customer will see.</p><textarea className="ta" rows="3" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn btn-green" disabled={!note.trim()} onClick={() => { A.decide(rej, 'Rejected', note); setRej(null) }}>Reject refund</button></Modal2>}
  </>)
}
