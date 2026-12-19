import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { naira } from '../../context/StoreContext.jsx'
import { Pill, Toolbar, Head, Sel } from './shared.jsx'

const TABS = ['System logs', 'Admin activity', 'Customer activity', 'Financial activity', 'Login history', 'Security events', 'System changes']
const RANGE = { Today: 1, 'Last 7 days': 7, 'Last 30 days': 30 }
const CATS = [[/administrator|role|permission|password|signed/i, 'Access'], [/tariff|^charge |^rate|pricing|^plan/i, 'Pricing'], [/payment|refund|wallet|subscription|gateway|reconcil/i, 'Money'], [/notification|template|ticket|support|dispute|incident|announcement/i, 'Service'], [/booking|session|station|charging|maintenance|driver|vehicle|customer|order/i, 'Operations'], [/ai |assistant|settings|admin profile|categor|department|staff/i, 'Configuration']]
const cat = (m) => CATS.find(([re]) => re.test(m))?.[1] || 'General'
const isChange = (e) => ['Access', 'Pricing', 'Configuration'].includes(e.cat) || /gateway|methods? (enabled|disabled)|payments? (enabled|disabled)|^Charging (station|point)|^Plan|template|vehicle category|^Support (response|categories|agents)/i.test(e.text)
const time = (t) => new Date(t).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
const ms = (d) => +new Date(d + 'T12:00:00')

export function Audit() {
    const A = useAdmin(), can = A.can('audit', 'export')
    const [tab, setTab] = useState('System logs'), [q, setQ] = useState(''), [rg, setRg] = useState(''), [who, setWho] = useState(''), [ct, setCt] = useState(''), [st, setSt] = useState('New')
    const cn = (id) => A.custName(id)
    const admin = A.audit.map((a) => ({ at: a.t, who: a.by || 'System', cat: cat(a.msg), text: a.msg }))
    const logins = A.loginLog.map((l) => ({ at: l.at, who: l.name || l.email, cat: 'Access', text: l.ok ? 'Signed in' : `Failed sign-in attempt (${l.reason})`, ok: l.ok }))
    const customer = [
        ...A.customers.map((c) => ({ at: ms(c.joined), who: c.name, cat: 'Account', text: 'Account created' })),
        ...A.sessions.map((s) => ({ at: s.startedAt, who: cn(s.customerId), cat: 'Charging', text: `Charging session ${s.status.toLowerCase()} (${s.kwhDelivered} of ${s.kwhRequested} kWh)` })),
        ...A.payments.filter((p) => p.kind !== 'Wallet funding').map((p) => ({ at: p.createdAt, who: cn(p.customerId), cat: 'Payment', text: `Payment ${p.ref} ${p.status.toLowerCase()}, ${naira(p.amount)}` })),
        ...A.tickets.map((t) => ({ at: t.createdAt, who: cn(t.customerId), cat: 'Support', text: `Opened ticket ${t.ref}: ${t.subject}` })),
        ...A.disputes.map((d) => ({ at: d.createdAt, who: cn(d.customerId), cat: 'Dispute', text: `Dispute ${d.ref} raised: ${d.title}` })),
        ...A.refunds.map((r) => ({ at: r.createdAt, who: cn(r.customerId), cat: 'Refund', text: `Refund requested, ${naira(r.amount)}` })),
    ]
    const money = [
        ...A.payments.filter((p) => p.kind !== 'Wallet funding').map((p) => ({ at: p.createdAt, who: cn(p.customerId), cat: 'Payment', text: `${p.ref} ${p.status.toLowerCase()}: ${naira(p.amount)} by ${p.method}${p.reconciled ? ' (reconciled)' : ''}` })),
        ...A.walletTx.map((t) => ({ at: t.createdAt, who: cn(t.customerId), cat: 'Wallet', text: `${t.ref} ${t.kind.toLowerCase()} ${t.direction === 'credit' ? '+' : '−'}${naira(t.amount)}${t.reason ? ' (' + t.reason + ')' : ''}` })),
        ...A.refunds.flatMap((r) => r.history.map((h) => ({ at: h.at, who: cn(r.customerId), cat: 'Refund', text: `Refund ${h.event.toLowerCase()}, ${naira(r.amount)}${h.note ? ': ' + h.note : ''}` }))),
        ...A.subscriptions.flatMap((s) => s.history.map((h) => ({ at: h.at, who: cn(s.customerId), cat: 'Subscription', text: `${h.type}${h.from !== h.to ? `: ${h.from} to ${h.to}` : ''}` }))),
    ]
    // security events: repeated failed sign-ins, account problems, and changes to access or passwords
    const fails = [...A.loginLog].filter((l) => !l.ok).sort((a, b) => a.at - b.at), sec = []
    fails.forEach((l, i) => {
        const burst = fails.filter((x) => x.email === l.email && x.at <= l.at && l.at - x.at < 15 * 6e4).length
        if (burst === 3) sec.push({ at: l.at, who: l.email, level: 'High', text: `Repeated failed sign-ins for ${l.email} (3 in 15 minutes)` })
        if (l.reason === 'Account suspended') sec.push({ at: l.at, who: l.email, level: 'Medium', text: `Suspended account tried to sign in: ${l.email}` })
        if (burst < 3 && l.reason !== 'Account suspended') sec.push({ at: l.at, who: l.email, level: 'Low', text: `Failed sign-in for ${l.email}` })
    })
    A.audit.filter((a) => /password|role|permission|administrator/i.test(a.msg)).forEach((a) => sec.push({ at: a.t, who: a.by || 'System', level: /password|role|permission/i.test(a.msg) ? 'Medium' : 'Low', text: a.msg }))
    const sid = (e) => `${e.at}:${e.text}`, secs = sec.map((e) => ({ ...e, id: sid(e), cat: 'Security' })), state = (e) => A.secReviewed[e.id] || 'New'
    const src = { 'System logs': [...admin, ...logins, ...customer, ...money].filter((e, i, a) => a.findIndex((x) => x.at === e.at && x.text === e.text && x.who === e.who) === i), 'Admin activity': admin.filter((e) => e.who !== 'System'), 'Customer activity': customer, 'Financial activity': money, 'Login history': logins, 'Security events': secs.filter((e) => state(e) === st), 'System changes': admin.filter(isChange) }[tab]
    const rows = src.filter((e) => (!rg || e.at >= Date.now() - RANGE[rg] * 864e5) && (!who || e.who === who) && (!ct || e.cat === ct) && (!q || (e.who + e.text + e.cat).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.at - a.at)
    const names = [...new Set(src.map((e) => e.who))].sort(), cats = [...new Set(src.map((e) => e.cat))].sort()
    const csv = () => {
        const r = [['Time', 'Who', 'Category', 'Event'], ...rows.map((e) => [new Date(e.at).toISOString(), e.who, e.cat, e.text])], a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([r.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' })); a.download = `kleancharge-${tab.toLowerCase().replace(/ /g, '-')}.csv`; a.click()
    }
    const high = secs.filter((e) => state(e) === 'New' && e.level === 'High').length
    return (<>
        <Head t="Audit logs & activity monitoring" p={`${rows.length} events shown${high ? ` · ${high} high-risk security event${high === 1 ? '' : 's'} to review` : ''}`}>{can && <button className="btn btn-ghost-d sm" disabled={!rows.length} onClick={csv}>Export CSV</button>}</Head>
        <div className="bk-grid" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => { setTab(t); setWho(''); setCt(''); setQ('') }}>{t}</button>)}</div>
        <Toolbar q={q} setQ={setQ}><Sel v={rg} set={setRg} all="All time" opts={Object.keys(RANGE)} />{['Admin activity', 'Login history', 'Customer activity', 'Financial activity', 'System logs'].includes(tab) && <Sel v={who} set={setWho} all={tab === 'Customer activity' || tab === 'Financial activity' ? 'All customers' : 'Everyone'} opts={names} />}{['System logs', 'Admin activity'].includes(tab) && <Sel v={ct} set={setCt} all="All categories" opts={cats} />}{tab === 'Security events' && <Sel v={st} set={setSt} opts={['New', 'Reviewed', 'Dismissed']} />}</Toolbar>
        <section className="panel flush"><div className="tbl scroll" style={{ '--cols': tab === 'Security events' ? '1.2fr 1.1fr .7fr 2.2fr 1.3fr' : '1.3fr 1.2fr .9fr 2.6fr' }}><div className="tr th"><span>Time</span><span>Who</span><span>{tab === 'Security events' ? 'Risk' : 'Category'}</span><span>Event</span>{tab === 'Security events' && <span />}</div>
            {rows.slice(0, 150).map((e, k) => <div className="tr" key={k}><span>{time(e.at)}</span><span><b>{e.who}</b></span><span>{tab === 'Security events' ? <Pill s={e.level} /> : e.cat}</span><span>{e.text}</span>{tab === 'Security events' && <span>{st === 'New' ? <><button className="link" onClick={() => A.setSecFlag(e.id, 'Reviewed')}>Mark reviewed</button> <button className="link" onClick={() => A.setSecFlag(e.id, 'Dismissed')}>Dismiss</button></> : <button className="link" onClick={() => A.setSecFlag(e.id, null)}>Move back to new</button>}</span>}</div>)}
            {!rows.length && <div className="empty"><Icon n="layers" size={28} /><b>No events match</b></div>}</div>
            {rows.length > 150 && <p className="note">Showing the latest 150 of {rows.length}. Narrow the date range or export the full list.</p>}</section>

    </>)
}
