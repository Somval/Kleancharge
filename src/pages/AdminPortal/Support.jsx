import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { Pill, Drawer, Modal2, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All tickets', 'Open', 'Pending', 'Resolved', 'Assigned', 'Complaints', 'Responses', 'Categories']
const PRIORITY = ['Low', 'Normal', 'High', 'Urgent']
const TYPES = ['Question', 'Issue', 'Complaint']
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago' }
const fill = (s, c) => s.replaceAll('{{name}}', (c?.name || 'there').split(' ')[0])
const blank = (A) => ({ customerId: A.customers[0]?.id || '', type: 'Question', category: A.ticketCategories[0], priority: 'Normal', subject: '', bookingId: '', description: '' })

function Thread({ t, onClose }) {
  const A = useAdmin(), c = A.customers.find((x) => x.id === t.customerId), [text, setText] = useState(''), [log, setLog] = useState(false)
  const by = t.assignee || 'Support', mine = A.bookings.filter((b) => b.customerId === t.customerId)
  return (<Drawer title={t.subject} sub={`${t.ref} · ${c?.name}`} onClose={onClose}>
    <div className="dtop"><Pill s={t.status} /><Pill s={t.priority} /><span>{t.type} · {t.category}</span></div>
    <div className="form"><label>Assigned to<Sel v={t.assignee} set={(v) => A.setTicket(t.id, { assignee: v }, 'Ticket assigned')} all="Unassigned" opts={A.assignees} /></label><label>Priority<Sel v={t.priority} set={(v) => A.setTicket(t.id, { priority: v }, 'Ticket priority changed')} opts={PRIORITY} /></label>
      <label>Category<Sel v={t.category} set={(v) => A.setTicket(t.id, { category: v }, 'Ticket category changed')} opts={A.ticketCategories} /></label>{t.bookingId && <label>Booking<input readOnly value={A.bookings.find((b) => b.id === t.bookingId)?.ref || ''} /></label>}</div>
    <h4 className="h4">Conversation</h4>
    {t.messages.map((m, k) => <div className="mini" key={k}><b>{m.from === 'Customer' ? c?.name : m.by}</b><span style={{ whiteSpace: 'pre-line' }}>{m.text}</span><span>{time(m.at)}</span></div>)}
    <h4 className="h4">{log ? 'Log a customer reply' : 'Reply'}</h4>
    {!log && <label className="fl">Saved response<Sel v="" set={(id) => { const r = A.cannedResponses.find((x) => x.id === id); if (r) setText(fill(r.text, c)) }} all="Insert a saved response" opts={A.cannedResponses.map((r) => ({ v: r.id, l: r.title }))} /></label>}
    <textarea className="ta" rows="4" value={text} onChange={(e) => setText(e.target.value)} placeholder={log ? 'What did the customer say?' : 'Write your reply'} />
    <div className="actions">{log ? <button className="btn btn-green" disabled={!text.trim()} onClick={() => { A.customerReply(t.id, text.trim()); setText(''); setLog(false) }}>Save customer reply</button> : <button className="btn btn-green" disabled={!text.trim()} onClick={() => { A.replyTicket(t.id, text.trim(), by); setText('') }}>Send reply</button>}
      <button className="btn btn-ghost-d" onClick={() => setLog(!log)}>{log ? 'Back to reply' : 'Log customer reply'}</button></div>
    {!log && <p className="note">Replies are recorded as an email to the customer. Delivery is simulated for now.</p>}
    <div className="actions">{t.status !== 'Resolved' ? <button className="btn btn-ghost-d" onClick={() => A.setTicket(t.id, { status: 'Resolved', resolvedAt: Date.now() }, 'Ticket resolved')}>Mark resolved</button> : <button className="btn btn-ghost-d" onClick={() => A.setTicket(t.id, { status: 'Open', resolvedAt: null }, 'Ticket reopened')}>Reopen ticket</button>}</div>
  </Drawer>)
}

export function Support() {
  const A = useAdmin()
  const [tab, setTab] = useState('All tickets'), [q, setQ] = useState(''), [cat, setCat] = useState(''), [pr, setPr] = useState(''), [sel, setSel] = useState(null), [form, setForm] = useState(null), [rf, setRf] = useState(null), [nc, setNc] = useState(''), [na, setNa] = useState('')
  const by = (s) => A.tickets.filter((t) => t.status === s)
  const match = { 'All tickets': () => true, Open: (t) => t.status === 'Open', Pending: (t) => t.status === 'Pending', Resolved: (t) => t.status === 'Resolved', Assigned: (t) => t.assignee && t.status !== 'Resolved', Complaints: (t) => t.type === 'Complaint' }
  const list = A.tickets.filter((t) => (match[tab] || match['All tickets'])(t) && (!cat || t.category === cat) && (!pr || t.priority === pr) && (!q || (t.ref + t.subject + A.custName(t.customerId)).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.updatedAt - a.updatedAt)
  const t = A.tickets.find((x) => x.id === sel), c = form && A.customers.find((x) => x.id === form.customerId)
  const inUse = (k) => A.tickets.filter((x) => x.category === k).length
  return (<>
    <Head t="Customer support" p={`${by('Open').length} open · ${by('Pending').length} pending · ${A.tickets.filter((x) => x.type === 'Complaint' && x.status !== 'Resolved').length} open complaints`}><button className="btn btn-green sm" onClick={() => setForm(blank(A))}>New ticket</button></Head>
    <div className="bk-grid tabs4" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((x) => <button key={x} role="tab" aria-selected={tab === x} className={'bk-chip' + (tab === x ? ' on' : '')} onClick={() => setTab(x)}>{x}{match[x] ? ` (${A.tickets.filter(match[x]).length})` : ''}</button>)}</div>
    {match[tab] && <><Toolbar q={q} setQ={setQ}><Sel v={cat} set={setCat} all="All categories" opts={A.ticketCategories} /><Sel v={pr} set={setPr} all="Any priority" opts={PRIORITY} /></Toolbar>
      <section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.8fr 1.1fr 1.1fr 1fr .9fr .9fr 24px' }}><div className="tr th"><span>Ticket</span><span>Customer</span><span>Category</span><span>Assigned</span><span>Updated</span><span>Status</span><span /></div>
        {list.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span><b>{x.subject}</b><small>{x.ref} · {x.type}</small></span><span>{A.custName(x.customerId)}</span><span>{x.category}<small>{x.priority}</small></span><span>{x.assignee || 'Unassigned'}</span><span>{ago(x.updatedAt)}</span><span><Pill s={x.status} /></span><span><Icon n="arrow" size={16} /></span></button>)}
        {!list.length && <div className="empty"><Icon n="headset" size={28} /><b>No tickets here</b></div>}</div></section></>}
    {tab === 'Responses' && <section className="panel"><h3>Saved responses</h3>{A.cannedResponses.map((r) => <div className="mini" key={r.id}><b>{r.title}</b><span>{r.text.slice(0, 90)}{r.text.length > 90 ? '…' : ''}</span><button className="link" onClick={() => setRf({ ...r })}>Edit</button><button className="link" onClick={() => A.deleteCanned(r.id)}>Delete</button></div>)}
      <div className="actions"><button className="btn btn-green sm" onClick={() => setRf({ title: '', text: '' })}>New response</button></div>
      {/* <p className="note">Use {'{{name}}'} for the customer's first name. Pick one when replying to a ticket.</p> */}
      </section>}
    {tab === 'Categories' && <><section className="panel"><h3>Support categories</h3>{A.ticketCategories.map((k) => <div className="mini" key={k}><b>{k}</b><span>{inUse(k)} ticket{inUse(k) === 1 ? '' : 's'}</span><button className="link" disabled={inUse(k) > 0 || A.ticketCategories.length < 2} onClick={() => A.setTicketCats(A.ticketCategories.filter((x) => x !== k))}>Remove</button></div>)}
      <form className="inline" onSubmit={(e) => { e.preventDefault(); const n = nc.trim(); if (n && !A.ticketCategories.includes(n)) A.setTicketCats([...A.ticketCategories, n]); setNc('') }}><input placeholder="New category" value={nc} onChange={(e) => setNc(e.target.value)} /><button className="btn btn-green sm" disabled={!nc.trim()}>Add</button></form></section>
      <section className="panel"><h3>Support agents</h3>
      {/* <p className="note">Extra names tickets can be assigned to. Active staff from Staff Management appear in the assignment list automatically.</p> */}
      {A.agents.map((k) => <div className="mini" key={k}><b>{k}</b><span>{A.tickets.filter((x) => x.assignee === k && x.status !== 'Resolved').length} open</span><button className="link" onClick={() => A.setAgents(A.agents.filter((x) => x !== k))}>Remove</button></div>)}{!A.agents.length && <p>No agents yet.</p>}
        <form className="inline" onSubmit={(e) => { e.preventDefault(); const n = na.trim(); if (n && !A.agents.includes(n)) A.setAgents([...A.agents, n]); setNa('') }}><input placeholder="Agent name" value={na} onChange={(e) => setNa(e.target.value)} /><button className="btn btn-green sm" disabled={!na.trim()}>Add agent</button></form></section></>}
    {t && <Thread key={t.id} t={t} onClose={() => setSel(null)} />}
    {form && <Modal2 onClose={() => setForm(null)}><h3>New support ticket</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.addTicket({ ...form, subject: form.subject.trim(), description: form.description.trim() }); setForm(null); setTab('All tickets') }}>
        <label>Customer<Sel v={form.customerId} set={(v) => setForm({ ...form, customerId: v, bookingId: '' })} opts={A.customers.map((x) => ({ v: x.id, l: x.name }))} /></label>
        <label>Type<Sel v={form.type} set={(v) => setForm({ ...form, type: v })} opts={TYPES} /></label><label>Category<Sel v={form.category} set={(v) => setForm({ ...form, category: v })} opts={A.ticketCategories} /></label><label>Priority<Sel v={form.priority} set={(v) => setForm({ ...form, priority: v })} opts={PRIORITY} /></label>
        <label>Booking (optional)<Sel v={form.bookingId} set={(v) => setForm({ ...form, bookingId: v })} all="None" opts={A.bookings.filter((b) => b.customerId === form.customerId).map((b) => ({ v: b.id, l: b.ref }))} /></label>
        <label>Subject<input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label><label>What does {c?.name.split(' ')[0] || 'the customer'} say?<textarea required rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <button className="btn btn-green">Create ticket</button></form></Modal2>}
    {rf && <Modal2 onClose={() => setRf(null)}><h3>{rf.id ? 'Edit response' : 'New response'}</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.saveCanned({ ...rf, title: rf.title.trim(), text: rf.text.trim() }); setRf(null) }}>
        <label>Title<input required value={rf.title} onChange={(e) => setRf({ ...rf, title: e.target.value })} /></label><label>Message<textarea required rows="4" value={rf.text} onChange={(e) => setRf({ ...rf, text: e.target.value })} /></label><button className="btn btn-green">Save response</button></form></Modal2>}
  </>)
}
