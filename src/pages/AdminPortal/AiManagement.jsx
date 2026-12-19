import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira } from '../../context/StoreContext.jsx'
import { Pill, Toggle, Modal2, Head, Sel } from './shared.jsx'

const TABS = [['support', 'Customer support'], ['chat', 'Chat assistant'], ['insights', 'Business insights'], ['reports', 'Operational reports'], ['monitoring', 'Transaction monitoring'], ['recs', 'Recommendations'], ['config', 'Configuration']]
const DAY = 864e5
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0)
const words = (s) => (s.toLowerCase().match(/[a-z]{3,}/g) || [])
const ms = (d) => +new Date(d + 'T12:00:00')
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function AiManagement() {
  const A = useAdmin(), ai = A.ai, now = Date.now()
  const [tab, setTab] = useState('support'), [msg, setMsg] = useState(''), [chat, setChat] = useState([]), [ask, setAsk] = useState(''), [kf, setKf] = useState(null), [per, setPer] = useState('Last 7 days'), [flt, setFlt] = useState('New')
  const off = (k) => !ai.features[k]
  const ok = A.payments.filter((p) => p.kind !== 'Wallet funding' && p.status === 'Successful')
  const rev = (a, b) => sum(ok.filter((p) => p.createdAt > a && p.createdAt <= b), (p) => p.amount)
  const bks = (a, b) => A.bookings.filter((x) => ms(x.date) > a && ms(x.date) <= b)
  const live = (l) => l.filter((x) => x.status !== 'Cancelled')

  
  const answer = (text) => {
    const w = new Set(words(text)), esc = ai.escalate.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
    if (esc.some((k) => text.toLowerCase().includes(k))) return { human: true, why: 'Mentions a sensitive topic' }
    const best = A.kb.map((k) => ({ k, s: sum(k.keywords.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean), (x) => (w.has(x) ? 2 : 0)) + sum(words(k.q), (x) => (w.has(x) ? 1 : 0)) })).sort((a, b) => b.s - a.s)[0]
    return best && best.s >= 3 ? { text: best.k.answer, from: best.k.q } : { human: true, why: 'No saved answer fits' }
  }
  const open = A.tickets.filter((t) => t.status === 'Open')


  const range = (q) => (/today/.test(q) ? ['today', now - DAY] : /month|30/.test(q) ? ['the last 30 days', now - 30 * DAY] : ['the last 7 days', now - 7 * DAY])
  const INTENTS = [
    [/cancel/, (q) => { const [n, f] = range(q), b = bks(f, now); const c = b.length - live(b).length; return `${c} of ${b.length} bookings were cancelled in ${n} (${b.length ? Math.round((c / b.length) * 100) : 0}%).` }],
    [/refund/, () => { const p = A.refunds.filter((r) => r.status === 'Pending'); return `${p.length} refund request${p.length === 1 ? ' is' : 's are'} pending, worth ${naira(sum(p, (r) => r.amount))}.` }],
    [/pending payment|unpaid|transfer/, () => { const p = A.payments.filter((x) => x.status === 'Pending'); return `${p.length} payment${p.length === 1 ? ' is' : 's are'} waiting for confirmation, worth ${naira(sum(p, (x) => x.amount))}.` }],
    [/revenue|sales|earn|income|made/, (q) => { const [n, f] = range(q); return `Revenue in ${n} is ${naira(rev(f, now))} from ${ok.filter((p) => p.createdAt > f).length} payments.` }],
    [/station|busiest|best/, () => { const r = A.hubs.map((h) => [h.name, live(A.bookings).filter((b) => b.hub === h.name).length]).sort((a, b) => b[1] - a[1]); return r[0] && r[0][1] ? `${r[0][0]} is busiest with ${r[0][1]} bookings, ahead of ${r[1] ? r[1][0] : 'the others'}.` : 'There are no bookings yet.' }],
    [/booking/, (q) => { const [n, f] = range(q); const b = live(bks(f, now)); return `There ${b.length === 1 ? 'was 1 booking' : `were ${b.length} bookings`} in ${n}.` }],
    [/new customer|signup|sign up|customer/, (q) => { const [n, f] = range(q); return `${A.customers.length} customers in total, ${A.customers.filter((c) => ms(c.joined) > f).length} new in ${n}.` }],
    [/driver/, () => `${A.drivers.length} drivers: ${A.drivers.filter((d) => d.status === 'Active' && d.verified && !d.offDuty).length} ready for jobs, ${A.drivers.filter((d) => d.offDuty).length} off duty, ${A.drivers.filter((d) => !d.verified).length} awaiting verification.`],
    [/subscri|plan/, () => { const a = A.subscriptions.filter((s) => s.status === 'Active'); return `${a.length} active subscriptions and ${A.subscriptions.filter((s) => s.status === 'Pending').length} pending.` }],
    [/energy|kwh|session/, (q) => { const [n, f] = range(q), s = A.sessions.filter((x) => x.startedAt > f && x.status !== 'Active'); return `${s.length} sessions finished in ${n}, delivering ${Math.round(sum(s, (x) => x.kwhDelivered))} kWh.` }],
    [/dispute|ticket|support|complaint/, () => `${A.tickets.filter((t) => t.status === 'Open').length} open support tickets and ${A.disputes.filter((d) => d.status !== 'Resolved').length} unresolved disputes.`],
  ]
  const respond = (q) => { const t = q.toLowerCase(), hit = INTENTS.find(([re]) => re.test(t)); return hit ? hit[1](t) : 'I can answer questions about revenue, bookings, cancellations, stations, customers, drivers, refunds, payments, subscriptions, energy, tickets and disputes. Try "revenue this week".' }
  const send = (q) => { if (q.trim()) setChat((c) => [...c, { me: true, t: q.trim() }, { t: respond(q.trim()) }]); setAsk('') }

  
  const cur = rev(now - 7 * DAY, now), prev = rev(now - 14 * DAY, now - 7 * DAY), b30 = bks(now - 30 * DAY, now), canc = b30.length - live(b30).length
  const slots = Object.entries(live(A.bookings).reduce((m, b) => ({ ...m, [b.slot]: (m[b.slot] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1])
  const near = A.subscriptions.filter((s) => s.status === 'Active' && s.periodStart).filter((s) => { const lim = A.plans.find((p) => p.name === s.plan)?.kwh || 0; return lim && sum(A.bookings.filter((b) => b.customerId === s.customerId && b.coverage === 'plan' && b.status !== 'Cancelled' && b.date >= s.periodStart), (b) => b.kwh || 0) >= lim * 0.8 })
  const insights = [
    prev > 0 && Math.abs(cur - prev) / prev >= 0.1 && { level: cur < prev ? 'watch' : 'info', title: `Revenue is ${cur < prev ? 'down' : 'up'} ${Math.round((Math.abs(cur - prev) / prev) * 100)}% on the previous week`, detail: `${naira(cur)} in the last 7 days against ${naira(prev)} the week before.`, to: '/admin/reports' },
    b30.length >= 5 && canc / b30.length > 0.2 && { level: 'action', title: `Cancellations are high at ${Math.round((canc / b30.length) * 100)}%`, detail: `${canc} of ${b30.length} bookings in the last 30 days were cancelled. Check the reasons on the Bookings page.`, to: '/admin/bookings' },
    slots.length > 1 && live(A.bookings).length >= 5 && { level: 'info', title: `${slots[0][0]} is your busiest time slot`, detail: `${slots[0][1]} bookings, against ${slots[slots.length - 1][1]} for the quietest, ${slots[slots.length - 1][0]}.`, to: '/admin/pricing' },
    near.length > 0 && { level: 'watch', title: `${near.length} subscriber${near.length === 1 ? ' is' : 's are'} close to their plan limit`, detail: 'They have used 80% or more of their monthly kWh. A good moment to offer an upgrade.', to: '/admin/subscriptions' },
    A.drivers.some((d) => !d.verified) && { level: 'action', title: `${A.drivers.filter((d) => !d.verified).length} driver${A.drivers.filter((d) => !d.verified).length === 1 ? '' : 's'} waiting for verification`, detail: 'Unverified drivers cannot be given jobs.', to: '/admin/drivers' },
    A.plans.some((p) => p.active && !p.price) && { level: 'action', title: 'Some active plans have no price', detail: 'Customers cannot be billed for plans without a price.', to: '/admin/subscriptions' },
    live(A.bookings).length >= 5 && { level: 'info', title: `${Math.round((live(A.bookings).filter((b) => b.service === 'emergency').length / live(A.bookings).length) * 100)}% of bookings are emergencies`, detail: 'Emergency requests carry the priority fee.', to: '/admin/field-operations' },
  ].filter(Boolean).sort((a, b) => 'action watch info'.indexOf(a.level) - 'action watch info'.indexOf(b.level))

  
  const pays = A.payments.filter((p) => p.kind !== 'Wallet funding'), avg = ok.length ? sum(ok, (p) => p.amount) / ok.length : 0, flags = []
  pays.forEach((p) => {
    const b = A.bookings.find((x) => x.id === p.bookingId)
    if (avg && p.status !== 'Failed' && p.amount > avg * ai.largeX) flags.push({ id: 'large:' + p.id, level: 'watch', title: `Large payment ${p.ref}`, detail: `${naira(p.amount)} is more than ${ai.largeX}× the average payment (${naira(Math.round(avg))}).`, to: '/admin/payments' })
    if (p.status === 'Pending' && now - p.createdAt > DAY) flags.push({ id: 'pend:' + p.id, level: 'watch', title: `${p.ref} pending for over 24 hours`, detail: `${p.method} payment of ${naira(p.amount)} from ${A.custName(p.customerId)} is still unconfirmed.`, to: '/admin/payments' })
    if (b && p.status === 'Successful' && b.status === 'Cancelled' && !A.refunds.some((r) => r.bookingId === b.id)) flags.push({ id: 'norefund:' + p.id, level: 'action', title: `Cancelled booking ${b.ref} has no refund request`, detail: `${naira(p.amount)} was paid and the booking was cancelled.`, to: '/admin/refunds' })
    pays.filter((q) => q.id > p.id && q.customerId === p.customerId && q.amount === p.amount && q.status !== 'Failed' && p.status !== 'Failed' && Math.abs(q.createdAt - p.createdAt) < ai.dupMinutes * 6e4).forEach((q) => flags.push({ id: 'dup:' + q.id, level: 'action', title: `Possible duplicate payment ${q.ref}`, detail: `${A.custName(q.customerId)} paid ${naira(q.amount)} twice within ${ai.dupMinutes} minutes.`, to: '/admin/payments' }))
  })
  A.customers.forEach((c) => {
    const f = pays.filter((p) => p.customerId === c.id && p.status === 'Failed').length, r = A.refunds.filter((x) => x.customerId === c.id).length
    if (f >= ai.failCount) flags.push({ id: 'fail:' + c.id, level: 'watch', title: `${c.name} has ${f} failed payments`, detail: 'Repeated failures can mean a card problem or misuse.', to: '/admin/payments' })
    if (r >= 3) flags.push({ id: 'rfd:' + c.id, level: 'watch', title: `${c.name} has made ${r} refund requests`, detail: 'Review the pattern before approving more.', to: '/admin/refunds' })
  })
  A.walletTx.filter((t) => t.kind === 'Adjustment' && t.amount >= ai.bigAdjust).forEach((t) => flags.push({ id: 'adj:' + t.id, level: 'action', title: `Large wallet ${t.direction === 'credit' ? 'credit' : 'debit'} ${t.ref}`, detail: `${naira(t.amount)} adjustment for ${A.custName(t.customerId)}${t.note ? ': ' + t.note : ''}.`, to: '/admin/wallets' }))
  const state = (id) => A.aiReviewed[id] || 'New', shown = flags.filter((f) => state(f.id) === flt)

  
  const util = (h) => { const c = live(A.bookings).filter((b) => b.hub === h.name && ms(b.date) > now - 30 * DAY && ms(b.date) <= now).length; return c / (h.capacity * 6 * 30 || 1) }
  const idle = A.customers.filter((c) => c.status === 'Active' && c.type !== 'Guest' && !A.bookings.some((b) => b.customerId === c.id && ms(b.date) > now - 30 * DAY))
  const lowSlot = slots.length > 2 && live(A.bookings).length >= 8 ? slots[slots.length - 1] : null
  const recs = [
    ...A.hubs.filter((h) => util(h) > 0.5).map((h) => ({ id: 'rec-cap:' + h.id, title: `Add a charging point at ${h.name.replace('KleanCharge – ', '')}`, why: `It is running at ${Math.round(util(h) * 100)}% of capacity over the last 30 days.`, to: '/admin/charging-points', label: 'Open charging points' })),
    lowSlot && { id: 'rec-offpeak', title: `Try an off-peak discount for ${lowSlot[0]}`, why: `It is your quietest slot with ${lowSlot[1]} booking${lowSlot[1] === 1 ? '' : 's'}. A time-based tariff could fill it.`, to: '/admin/pricing', label: 'Create a tariff' },
    idle.length > 0 && { id: 'rec-idle', title: `Win back ${idle.length} customer${idle.length === 1 ? '' : 's'} who have not booked in 30 days`, why: 'A promo code sent by bulk notification is a low-cost way to bring them back.', to: '/admin/notifications', label: 'Send a bulk message' },
    near.length > 0 && { id: 'rec-upgrade', title: `Offer a plan upgrade to ${near.length} subscriber${near.length === 1 ? '' : 's'}`, why: 'They are near their kWh limit this month.', to: '/admin/subscriptions', label: 'View usage limits' },
    A.drivers.some((d) => !d.verified) && { id: 'rec-verify', title: 'Verify your pending drivers', why: 'More verified drivers means more jobs can be assigned.', to: '/admin/drivers', label: 'Open drivers' },
    A.plans.some((p) => p.active && !p.price) && { id: 'rec-price', title: 'Set prices on your subscription plans', why: 'Plans without prices cannot be billed.', to: '/admin/subscriptions', label: 'Set prices' },
    A.payments.some((p) => p.status === 'Pending') && { id: 'rec-pend', title: 'Confirm pending bank transfers', why: 'Customers are waiting on these payments.', to: '/admin/payments', label: 'Open payments' },
  ].filter(Boolean)
  const recShown = recs.filter((r) => state(r.id) === 'New')

  
  const days = per === 'Today' ? 1 : per === 'Last 30 days' ? 30 : 7, from = now - days * DAY, bb = bks(from, now), sess = A.sessions.filter((s) => s.startedAt > from && s.status !== 'Active')
  const report = [
    `KleanCharge operations report, ${per.toLowerCase()}`, '',
    `Bookings: ${live(bb).length} (${bb.length - live(bb).length} cancelled). Completed jobs: ${bb.filter((b) => b.status === 'Completed').length}. Emergency requests: ${bb.filter((b) => b.service === 'emergency').length}.`,
    `Charging: ${sess.length} sessions finished, delivering ${Math.round(sum(sess, (s) => s.kwhDelivered))} kWh. ${sess.filter((s) => ['Failed', 'Interrupted'].includes(s.status)).length} failed or were interrupted.`,
    `Money: ${naira(rev(from, now))} collected. ${naira(sum(A.refunds.filter((r) => r.createdAt > from), (r) => r.amount))} in refund requests.`,
    `People: ${A.customers.filter((c) => ms(c.joined) > from).length} new customers. ${A.drivers.filter((d) => d.status === 'Active' && d.verified && !d.offDuty).length} of ${A.drivers.length} drivers ready for jobs.`, '',
    'Needs attention:',
    ...[[A.bookings.filter((b) => b.status === 'Confirmed' && !b.driverId).length, 'bookings waiting for a driver'], [A.tickets.filter((t) => t.status === 'Open').length, 'open support tickets'], [A.disputes.filter((d) => d.status !== 'Resolved').length, 'unresolved disputes'], [A.refunds.filter((r) => r.status === 'Pending').length, 'refunds pending review'], [A.incidents.filter((i) => i.status !== 'Resolved').length, 'open incidents'], [flags.filter((f) => state(f.id) === 'New').length, 'new transaction flags']].filter(([n]) => n > 0).map(([n, t]) => `- ${n} ${t}`),
  ].join('\n')
  const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([report], { type: 'text/plain' })); a.download = `kleancharge-report-${per.toLowerCase().replace(/ /g, '-')}.txt`; a.click() }
  const Off = ({ k }) => (<section className="panel"><p>This feature is switched off.</p><div className="actions"><button className="btn btn-green sm" onClick={() => A.setAi({ features: { ...ai.features, [k]: true } })}>Switch it on</button></div></section>)
  const Card = ({ r, actions }) => (<div className="mini" key={r.id || r.title}><b>{r.title}<small>{r.detail || r.why}</small></b>{r.level && <Pill s={r.level === 'action' ? 'High' : r.level === 'watch' ? 'Medium' : 'Low'} />}{actions}</div>)
  const kbMatch = (t) => answer(t.subject + ' ' + (t.messages[0]?.text || ''))
  return (<>
    <Head t="AI management" p="Smart tools built on your own data. No language model is connected yet." />
    <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={'bk-chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'support' && (off('support') ? <Off k="support" /> : <>
      <section className="panel"><h3>Try the assistant</h3>
      {/* <p className="note">Type what a customer might write. It looks for a saved answer and hands over to a person when none fits or the message mentions a sensitive topic.</p> */}
        <div className="inline"><input placeholder="e.g. my car battery is dead, help" value={msg} onChange={(e) => setMsg(e.target.value)} /></div>
        {msg.trim() && (() => { const r = answer(msg); return r.human ? <div className="mini"><b>Hand over to a person</b><span>{r.why}</span></div> : <div className="mini"><b>{ai.name}</b><span>{r.text}</span><span>Matched: {r.from}</span></div> })()}</section>
      <section className="panel"><h3>Open tickets with a suggested answer</h3>{open.map((t) => { const r = kbMatch(t); return <div className="mini" key={t.id}><b>{t.subject}<small>{t.ref} · {A.custName(t.customerId)}</small></b>{r.human ? <span>{r.why}. Needs a person.</span> : <><span>{r.text}</span><button className="btn btn-green sm" onClick={() => A.replyTicket(t.id, r.text, ai.name)}>Send this reply</button></>}</div> })}{!open.length && <p>No open tickets.</p>}</section>
      <section className="panel"><h3>Saved answers</h3>{A.kb.map((k) => <div className="mini" key={k.id}><b>{k.q}<small>Keywords: {k.keywords}</small></b><span>{k.answer.slice(0, 90)}{k.answer.length > 90 ? '…' : ''}</span><button className="link" onClick={() => setKf({ ...k })}>Edit</button><button className="link" onClick={() => A.deleteKb(k.id)}>Delete</button></div>)}
        <div className="actions"><button className="btn btn-green sm" onClick={() => setKf({ q: '', keywords: '', answer: '' })}>Add an answer</button></div></section></>)}
    {tab === 'chat' && (off('chat') ? <Off k="chat" /> : <section className="panel"><h3>Ask about your business</h3>
    {/* <p className="note">Answers come straight from your records for common question types.</p> */}
      <div className="bk-grid">{['Revenue this week', 'Bookings today', 'Which station is busiest?', 'Pending refunds', 'How many drivers are off duty?', 'Cancellations this month'].map((q) => <button key={q} className="bk-chip" onClick={() => send(q)}>{q}</button>)}</div>
      {chat.map((m, k) => <div className="mini" key={k}><b>{m.me ? 'You' : ai.name}</b><span>{m.t}</span></div>)}
      <form className="inline" onSubmit={(e) => { e.preventDefault(); send(ask) }}><input placeholder="Ask a question" value={ask} onChange={(e) => setAsk(e.target.value)} /><button className="btn btn-green sm" disabled={!ask.trim()}>Ask</button></form></section>)}
    {tab === 'insights' && (off('insights') ? <Off k="insights" /> : <section className="panel"><h3>What stands out</h3>{insights.map((r) => <Card key={r.title} r={r} />)}{!insights.length && <div className="empty"><Icon n="check" size={28} /><b>Nothing unusual right now</b></div>}</section>)}
    {tab === 'reports' && (off('reports') ? <Off k="reports" /> : <section className="panel"><div className="panel-h"><h3>Operations report</h3><Sel v={per} set={setPer} opts={['Today', 'Last 7 days', 'Last 30 days']} /></div>
      <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{report}</pre><div className="actions"><button className="btn btn-green sm" onClick={() => navigator.clipboard?.writeText(report)}>Copy</button><button className="btn btn-ghost-d sm" onClick={dl}>Download</button></div></section>)}
    {tab === 'monitoring' && (off('monitoring') ? <Off k="monitoring" /> : <section className="panel"><div className="panel-h"><h3>Flagged transactions</h3><Sel v={flt} set={setFlt} opts={['New', 'Reviewed', 'Dismissed']} /></div>
      {shown.map((f) => <Card key={f.id} r={f} actions={flt === 'New' ? <><button className="link" onClick={() => A.setAiFlag(f.id, 'Reviewed')}>Mark reviewed</button><button className="link" onClick={() => A.setAiFlag(f.id, 'Dismissed')}>Dismiss</button></> : <button className="link" onClick={() => A.setAiFlag(f.id, null)}>Move back to new</button>} />)}
      {!shown.length && <div className="empty"><Icon n="check" size={28} /><b>No {flt.toLowerCase()} flags</b></div>}
      {/* <p className="note">Flags come from fixed rules: large or duplicate payments, repeated failures, stale transfers, refunds missing on cancelled bookings, and large wallet adjustments. Thresholds are in Configuration.</p> */}
      </section>)}
    {tab === 'recs' && (off('recs') ? <Off k="recs" /> : <section className="panel"><h3>Suggested next steps</h3>{recShown.map((r) => <Card key={r.id} r={r} actions={<button className="link" onClick={() => A.setAiFlag(r.id, 'Dismissed')}>Dismiss</button>} />)}{!recShown.length && <div className="empty"><Icon n="check" size={28} /><b>No suggestions right now</b></div>}</section>)}
    {tab === 'config' && <><section className="panel"><h3>Features</h3>{TABS.slice(0, 6).map(([k, l]) => <div className="mini" key={k}><b>{l}</b><Toggle on={ai.features[k]} onChange={(v) => A.setAi({ features: { ...ai.features, [k]: v } })} label={`${l} on`} /></div>)}</section>
      <section className="panel"><h3>Assistant</h3><div className="form"><label>Name<input defaultValue={ai.name} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== ai.name && A.setAi({ name: e.target.value.trim() })} /></label>
        <label>Tone<Sel v={ai.tone} set={(v) => A.setAi({ tone: v })} opts={['Friendly', 'Professional', 'Concise']} /></label></div>
        {/* <p className="note">Name and tone apply once a language model is connected. Today the assistant uses your saved answers.</p> */}
        <label className="fl">Escalate to a person when a message contains (comma separated)<input defaultValue={ai.escalate} onBlur={(e) => e.target.value !== ai.escalate && A.setAi({ escalate: e.target.value })} /></label></section>
      <section className="panel"><h3>Monitoring thresholds</h3><div className="form">{[['largeX', 'Large payment (times the average)'], ['failCount', 'Failed payments before flagging a customer'], ['dupMinutes', 'Duplicate payment window (minutes)'], ['bigAdjust', 'Large wallet adjustment (₦)']].map(([k, l]) => <label key={k}>{l}<input type="number" min="1" defaultValue={ai[k]} onBlur={(e) => +e.target.value > 0 && +e.target.value !== ai[k] && A.setAi({ [k]: +e.target.value })} /></label>)}</div></section>
      <section className="panel"><h3>Language model</h3><div className="mini"><b>Provider</b><span>{ai.provider}</span><Pill s="Not connected" /></div>
      {/* <p className="note">Connecting a model needs a backend, because the API key must stay on the server and is never entered in the browser. Until then, every feature above works from your data using fixed rules.</p> */}
      </section></>}
    {kf && <Modal2 onClose={() => setKf(null)}><h3>{kf.id ? 'Edit answer' : 'Add an answer'}</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.saveKb({ ...kf, q: kf.q.trim(), keywords: kf.keywords.trim(), answer: kf.answer.trim() }); setKf(null) }}>
        <label>Question<input required value={kf.q} onChange={(e) => setKf({ ...kf, q: e.target.value })} /></label><label>Keywords (comma separated)<input required value={kf.keywords} onChange={(e) => setKf({ ...kf, keywords: e.target.value })} /></label>
        <label>Answer<textarea required rows="4" value={kf.answer} onChange={(e) => setKf({ ...kf, answer: e.target.value })} /></label><button className="btn btn-green">Save answer</button></form></Modal2>}
  </>)
}
