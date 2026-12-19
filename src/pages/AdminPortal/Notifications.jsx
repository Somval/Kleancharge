import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { Pill, Drawer, Modal2, Field, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['All', 'Push', 'Email', 'SMS', 'Send', 'Bulk', 'Templates', 'History']
const CH = ['Push', 'Email', 'SMS']
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const fill = (s, c) => (s || '').replaceAll('{{name}}', (c?.name || 'there').split(' ')[0]).replaceAll('{{plan}}', c?.plan || 'pay-per-use')
const can = (ch, c) => (ch === 'Push' ? c.type !== 'Guest' : ch === 'Email' ? !!c.email : !!c.phone)
const why = { Push: 'has no app account', Email: 'has no email', SMS: 'has no phone number' }

function Compose({ bulk, onSent }) {
  const A = useAdmin()
  const segs = ['All customers', 'Private', 'Fleet', 'Guest', 'Active subscribers', 'Unverified', ...A.hubs.map((h) => 'Customers of ' + h.name)]
  const ids = (s) => { const hub = A.hubs.find((h) => s === 'Customers of ' + h.name)
    return A.customers.filter((c) => (s === 'All customers' ? true : ['Private', 'Fleet', 'Guest'].includes(s) ? c.type === s : s === 'Unverified' ? !c.verified : s === 'Active subscribers' ? A.subscriptions.some((x) => x.customerId === c.id && x.status === 'Active') : hub ? A.bookings.some((b) => b.customerId === c.id && b.hub === hub.name) : false)).map((c) => c.id) }
  const [f, setF] = useState({ channel: 'SMS', who: bulk ? 'All customers' : A.customers[0]?.id, tpl: '', subject: '', body: '' }), [ok, setOk] = useState(''), [confirm, setConfirm] = useState(false)
  const all = bulk ? ids(f.who) : [f.who], pool = all.map((i) => A.customers.find((c) => c.id === i)).filter(Boolean), to = pool.filter((c) => can(f.channel, c)), skipped = pool.length - to.length
  const pick = (id) => { const t = A.templates.find((x) => x.id === id); setF(t ? { ...f, tpl: id, channel: t.channel, subject: t.subject, body: t.body } : { ...f, tpl: '' }) }
  const send = () => { A.sendNotification({ channel: f.channel, audience: bulk ? f.who : 'One customer', subject: f.channel === 'Email' ? f.subject.trim() : '', body: f.body.trim(), recipientIds: to.map((c) => c.id), skipped, templateId: f.tpl }); setOk(`Recorded for ${to.length} customer${to.length === 1 ? '' : 's'}${skipped ? `, ${skipped} skipped (${why[f.channel]})` : ''}.`); setConfirm(false); setF({ ...f, tpl: '', subject: '', body: '' }); onSent?.() }
  const ready = f.body.trim() && (f.channel !== 'Email' || f.subject.trim()) && to.length > 0
  return (<section className="panel">
    <h3>{bulk ? 'Send a bulk notification' : 'Send a notification'}</h3>
    <div className="form">
      <label>{bulk ? 'Audience' : 'Customer'}<Sel v={f.who} set={(v) => setF({ ...f, who: v })} opts={bulk ? segs : A.customers.map((c) => ({ v: c.id, l: c.name }))} /></label>
      <label>Channel<Sel v={f.channel} set={(v) => setF({ ...f, channel: v })} opts={CH} /></label>
      <label>Template (optional)<Sel v={f.tpl} set={pick} all="Write my own" opts={A.templates.map((t) => ({ v: t.id, l: `${t.name} (${t.channel})` }))} /></label>
      {f.channel === 'Email' && <label>Subject<input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></label>}
      <label>Message<textarea rows="5" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
      {f.channel === 'SMS' && <small>{f.body.length} characters{f.body.length > 160 ? ' (sent as more than one text)' : ''}</small>}
    </div>
    {/* <p className="note">Use {'{{name}}'} for the customer's first name and {'{{plan}}'} for their plan.</p> */}
    {to[0] && f.body.trim() && <div className="mini"><b>Preview for {to[0].name}</b><span style={{ whiteSpace: 'pre-line' }}>{f.channel === 'Email' && f.subject ? fill(f.subject, to[0]) + '\n' : ''}{fill(f.body, to[0])}</span></div>}
    <p className="note">{to.length} recipient{to.length === 1 ? '' : 's'}{skipped ? `, ${skipped} will be skipped (${why[f.channel]})` : ''}.</p>
    <div className="actions"><button className="btn btn-green" disabled={!ready} onClick={() => (bulk ? setConfirm(true) : send())}>Send {bulk ? 'to audience' : 'notification'}</button></div>
    {ok && <p role="status">{ok} Delivery is simulated until the messaging services are connected.</p>}
    {confirm && <Modal2 onClose={() => setConfirm(false)}><h3>Send to {to.length} customers?</h3><p>{f.channel} · {f.who}</p><button className="btn btn-green" onClick={send}>Confirm send</button></Modal2>}
  </section>)
}

export function Notifications() {
  const A = useAdmin()
  const [tab, setTab] = useState('All'), [q, setQ] = useState(''), [ch, setCh] = useState(''), [sel, setSel] = useState(null), [tf, setTf] = useState(null)
  const sent = (c) => A.notifications.filter((n) => n.channel === c).reduce((s, n) => s + n.recipientIds.length, 0)
  const list = A.notifications.filter((n) => (tab === 'History' ? !ch || n.channel === ch : CH.includes(tab) ? n.channel === tab : true) && (!q || (n.audience + n.subject + n.body).toLowerCase().includes(q.toLowerCase())))
  const n = A.notifications.find((x) => x.id === sel), first = n && A.customers.find((c) => c.id === n.recipientIds[0])
  const Log = ({ rows, empty }) => (<section className="panel flush"><div className="tbl scroll" style={{ '--cols': '1.2fr .8fr 1.2fr 2fr .8fr 24px' }}><div className="tr th"><span>Sent</span><span>Channel</span><span>Audience</span><span>Message</span><span>Recipients</span><span /></div>
    {rows.map((x) => <button key={x.id} className="tr rowbtn" onClick={() => setSel(x.id)}><span>{time(x.createdAt)}</span><span><Pill s={x.channel} /></span><span>{x.audience}</span><span>{x.subject ? <b>{x.subject}</b> : null}<small>{x.body.slice(0, 70)}{x.body.length > 70 ? '…' : ''}</small></span><span>{x.recipientIds.length}</span><span><Icon n="arrow" size={16} /></span></button>)}
    {!rows.length && <div className="empty"><Icon n="megaphone" size={28} /><b>{empty}</b></div>}</div></section>)
  return (<>
    <Head t="Notification management" p={`${A.notifications.length} sent · ${A.templates.length} templates`} />
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t === 'Send' ? 'Send notification' : t === 'Bulk' ? 'Bulk notifications' : t}</button>)}</div>
    {tab === 'All' && <><div className="kpi4">{[['Push sent', sent('Push')], ['Email sent', sent('Email')], ['SMS sent', sent('SMS')], ['Messages recorded', A.notifications.length]].map(([l, v]) => <div className="kpi col stat" key={l}><small>{l}</small><b className="big2">{v}</b></div>)}</div>
      <h3 style={{ margin: '1rem 0 .5rem' }}>Recent</h3><Log rows={list.slice(0, 8)} empty="Nothing sent yet" />
      {/* <p className="note">Messages are recorded here, but delivery is simulated until push, email and SMS services are connected.</p> */}
      </>}
    {(CH.includes(tab) || tab === 'History') && <><Toolbar q={q} setQ={setQ}>{tab === 'History' && <Sel v={ch} set={setCh} all="All channels" opts={CH} />}</Toolbar><Log rows={list} empty={`No ${tab === 'History' ? '' : tab + ' '}notifications yet`} /></>}
    {tab === 'Send' && <Compose />}
    {tab === 'Bulk' && <Compose bulk />}
    {tab === 'Templates' && <section className="panel">{A.templates.map((t) => <div className="mini tpl" key={t.id}><b>{t.name}<small>{t.channel}</small></b><span className="pv" title={t.body}>{t.subject ? t.subject + ' · ' : ''}{t.body.replace(/\s+/g, ' ')}</span><button className="link" onClick={() => setTf({ ...t })}>Edit</button><button className="link" onClick={() => A.deleteTemplate(t.id)}>Delete</button></div>)}
      <div className="actions"><button className="btn btn-green sm" onClick={() => setTf({ name: '', channel: 'SMS', subject: '', body: '' })}>New template</button></div></section>}
    {n && <Drawer title={n.subject || `${n.channel} notification`} sub={time(n.createdAt)} onClose={() => setSel(null)}>
      <Pill s={n.channel} />
      <h4 className="h4">Details</h4>
      <Field l="Audience" v={n.audience} /><Field l="Delivered to" v={`${n.recipientIds.length} customer${n.recipientIds.length === 1 ? '' : 's'}`} />{n.skipped > 0 && <Field l="Skipped" v={n.skipped} />}<Field l="Delivery" v="Simulated (no messaging service connected)" />
      <h4 className="h4">Message{first ? ` (as sent to ${first.name})` : ''}</h4>
      <p style={{ whiteSpace: 'pre-line' }}>{fill(n.body, first)}</p>
      <h4 className="h4">Recipients</h4>
      {n.recipientIds.slice(0, 20).map((i) => <div className="mini" key={i}><b>{A.custName(i)}</b></div>)}{n.recipientIds.length > 20 && <p className="note">and {n.recipientIds.length - 20} more</p>}
    </Drawer>}
    {tf && <Modal2 onClose={() => setTf(null)}><h3>{tf.id ? 'Edit template' : 'New template'}</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.saveTemplate({ ...tf, name: tf.name.trim(), subject: tf.channel === 'Email' ? tf.subject.trim() : '', body: tf.body.trim() }); setTf(null) }}>
        <label>Name<input required value={tf.name} onChange={(e) => setTf({ ...tf, name: e.target.value })} /></label><label>Channel<Sel v={tf.channel} set={(v) => setTf({ ...tf, channel: v })} opts={CH} /></label>
        {tf.channel === 'Email' && <label>Subject<input required value={tf.subject} onChange={(e) => setTf({ ...tf, subject: e.target.value })} /></label>}
        <label>Message<textarea required rows="5" value={tf.body} onChange={(e) => setTf({ ...tf, body: e.target.value })} /></label>
        <p className="note">Use {'{{name}}'} and {'{{plan}}'}.</p>
        <button className="btn btn-green">Save template</button></form></Modal2>}
  </>)
}
