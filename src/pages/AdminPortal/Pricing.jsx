import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { SLOTS, naira } from '../../context/StoreContext.jsx'
import { Pill, Toggle, Modal2, Head, Sel } from './shared.jsx'

const TABS = ['All tariffs', 'Charging rates', 'Per-kWh rates', 'Time-based', 'Location-based', 'Subscription pricing', 'Additional charges', 'Promotions'] // 'Calculator' is hidden from the tab bar (its panel below is kept)
const LABELS = { 'Per-kWh rates': 'Per-kWh pricing', 'Time-based': 'Time-based pricing', 'Location-based': 'Location-based pricing', Promotions: 'Promotional pricing' }
const KIND_TAB = { 'Time-based': 'Time-based', 'Location-based': 'Location-based', Promotional: 'Promotions' }
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const hh = (h) => `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`
const money = (v) => (v < 0 ? '−' : '+') + naira(Math.abs(v))
const rule = (t) => {
  const adj = t.kind === 'Promotional' ? (t.adjust === 'percent' ? `${t.value}% off energy` : `${naira(t.value)} off`) : t.adjust === 'percent' ? `${t.value > 0 ? '+' : ''}${t.value}% per kWh` : `${money(t.value)} per kWh`
  const where = t.kind === 'Time-based' ? `${t.days.map((d) => DAYS[d]).join(', ')} · ${t.from === t.to ? 'all day' : hh(t.from) + ' to ' + hh(t.to)}` : t.kind === 'Location-based' ? t.hubs.map((h) => h.replace('KleanCharge – ', '')).join(', ') : `Code ${t.code}${t.start || t.end ? ` · ${t.start || '…'} to ${t.end || '…'}` : ''}${t.minKwh ? ` · min ${t.minKwh} kWh` : ''}`
  return `${where} · ${adj}`
}
const blankT = (kind) => ({ kind, name: '', adjust: 'percent', value: '', days: [1, 2, 3, 4, 5], from: 18, to: 22, hubs: [], code: '', start: '', end: '', minKwh: 0, active: true })

export function Pricing() {
  const A = useAdmin()
  const [tab, setTab] = useState('All tariffs'), [tf, setTf] = useState(null), [cf, setCf] = useState(null), [rate, setRate] = useState(String(A.rate))
  const [c, setC] = useState({ service: 'ondemand', hub: A.hubs[0]?.name || '', date: '', slot: '', kwh: 30, code: '' })
  const by = (k) => A.tariffs.filter((t) => t.kind === k)
  const Row = ({ t }) => (<div className="mini" key={t.id}><b>{t.name}<small>{t.kind}</small></b><span>{rule(t)}</span><Toggle on={t.active} onChange={(v) => A.setTariffActive(t.id, v)} label={`${t.name} active`} /><button className="link" onClick={() => setTf({ ...t })}>Edit</button><button className="link" onClick={() => A.deleteTariff(t.id)}>Delete</button></div>)
  const List = ({ kind, empty }) => (<section className="panel">{by(kind).map((t) => <Row key={t.id} t={t} />)}{!by(kind).length && <div className="empty"><Icon n="sliders" size={28} /><b>{empty}</b></div>}<div className="actions"><button className="btn btn-green sm" onClick={() => setTf(blankT(kind))}>Add {kind.toLowerCase()} tariff</button></div></section>)
  const kind = tf?.kind, num = +tf?.value
  const valid = tf && tf.name.trim() && tf.value !== '' && !isNaN(num) && (kind !== 'Promotional' || (num > 0 && tf.code.trim() && !A.tariffs.some((x) => x.kind === 'Promotional' && x.id !== tf.id && x.code === tf.code.trim().toUpperCase()))) && (kind !== 'Time-based' || tf.days.length) && (kind !== 'Location-based' || tf.hubs.length)
  const q = A.quote(c), eff = (k) => A.quote({ service: 'ondemand', hub: '', kwh: k }).total, effE = (k) => A.quote({ service: 'emergency', hub: '', kwh: k }).total
  const save = (e) => { e.preventDefault(); A.saveTariff({ ...tf, name: tf.name.trim(), value: num, code: tf.code.trim().toUpperCase(), minKwh: +tf.minKwh || 0 }); setTf(null) }
  return (<>
    <Head t="Pricing & tariff management" p={`Base rate ${naira(A.rate)} per kWh · ${A.tariffs.filter((t) => t.active).length} active tariffs`}><button className="btn btn-green sm" onClick={() => setTf(blankT('Time-based'))}>Create tariff</button></Head>
    <div className="bk-grid tabs4" role="tablist" style={{ marginBottom: '1rem' }}>{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'bk-chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{LABELS[t] || t}</button>)}</div>
    {tab === 'All tariffs' && <section className="panel"><div className="mini"><b>Base rate<small>Per-kWh pricing</small></b><span>{naira(A.rate)} per kWh for pay-per-use</span><button className="link" onClick={() => setTab('Per-kWh rates')}>Edit</button></div>
      {A.tariffs.map((t) => <Row key={t.id} t={t} />)}{!A.tariffs.length && <p className="note">No time, location or promo tariffs yet. Use Create tariff to add one.</p>}
      {/* <p className="note">{A.charges.filter((x) => x.active).length} additional charges are active. Tariffs apply to pay-per-use orders only. Plan members are covered by their plan.</p> */}
      </section>}
    {tab === 'Charging rates' && <section className="panel"><h3>Charging rates</h3><p className="note">Every rate a pay-per-use customer can be charged, in one place.</p>
      <div className="mini"><b>Base rate<small>Applies to all pay-per-use charging</small></b><span>{naira(A.rate)} per kWh</span><button className="link" onClick={() => setTab('Per-kWh rates')}>Edit</button></div>
      <h4 className="h4">Price by energy</h4>
      {[10, 20, 30, 40].map((k) => <div className="mini" key={k}><b>{k} kWh</b><span>On-demand {naira(eff(k))}</span><span>Emergency {naira(effE(k))}</span></div>)}
      <h4 className="h4">Active rate changes</h4>
      {A.tariffs.filter((t) => t.active).map((t) => <div className="mini" key={t.id}><b>{t.name}<small>{t.kind}</small></b><span>{rule(t)}</span></div>)}
      {!A.tariffs.some((t) => t.active) && <p className="note">No active time, location or promo tariffs.</p>}
      <h4 className="h4">Additional charges</h4>
      {A.charges.filter((x) => x.active).map((x) => <div className="mini" key={x.id}><b>{x.name}<small>{x.appliesTo === 'all' ? 'All pay-per-use orders' : x.appliesTo === 'emergency' ? 'Emergency only' : 'On-demand only'}</small></b><span>{naira(x.amount)}</span></div>)}
      {!A.charges.some((x) => x.active) && <p className="note">No active additional charges.</p>}
      {/* <p className="note">Totals include the base rate, active tariffs and additional charges. Plan members are covered by their plan.</p> */}
      </section>}
    {tab === 'Per-kWh rates' && <section className="panel"><h3>Base rate per kWh</h3>
      <label className="fl">Rate (₦ per kWh)<input className="num" type="number" min="0" value={rate} onChange={(e) => setRate(e.target.value)} /></label>
      <div className="actions"><button className="btn btn-green sm" disabled={rate === '' || +rate === A.rate || +rate < 0} onClick={() => A.setRate(+rate)}>Save rate</button></div>
      <h4 className="h4">What customers pay at the base rate</h4>
      {[10, 20, 30, 40].map((k) => <div className="mini" key={k}><b>{k} kWh</b><span>Energy {naira(A.rate * k)}</span><span>Total with charges {naira(eff(k))}</span></div>)}
      {/* <p className="note">Time-based and location-based tariffs change this rate. Totals above include active additional charges for a scheduled order.</p> */}
      </section>}
    {tab === 'Time-based' && <List kind="Time-based" empty="No time-based tariffs. Add one for peak or off-peak pricing." />}
    {tab === 'Location-based' && <List kind="Location-based" empty="No location-based tariffs. Add one to price a station differently." />}
    {tab === 'Subscription pricing' && <section className="panel">{A.plans.map((p) => <div className="mini" key={p.name}><b>{p.name}</b><span>{p.kwh} kWh per month</span><span>{p.price ? naira(p.price) + ' per month' : 'Price not set'}</span><Pill s={p.active ? 'Active' : 'Inactive'} /></div>)}<div className="actions"><Link to="/admin/subscriptions" className="btn btn-green sm">Edit plans and prices</Link></div></section>}
    {tab === 'Additional charges' && <section className="panel">{A.charges.map((x) => <div className="mini" key={x.id}><b>{x.name}<small>{x.appliesTo === 'all' ? 'All pay-per-use orders' : x.appliesTo === 'emergency' ? 'Emergency only' : 'On-demand only'}</small></b><span>{naira(x.amount)}</span><Toggle on={x.active} onChange={(v) => A.setChargeActive(x.id, v)} label={`${x.name} active`} /><button className="link" onClick={() => setCf({ ...x })}>Edit</button><button className="link" onClick={() => A.deleteCharge(x.id)}>Delete</button></div>)}
      <div className="actions"><button className="btn btn-green sm" onClick={() => setCf({ name: '', amount: '', appliesTo: 'all', active: true })}>Add charge</button></div>
      {/* <p className="note">Plan members are not charged these.</p> */}
      </section>}
    {tab === 'Promotions' && <List kind="Promotional" empty="No promo codes yet." />}
    {tab === 'Calculator' && <section className="panel"><h3>Price calculator</h3><p className="note">Try an order to check the price customers will see.</p>
      <div className="form"><label>Service<Sel v={c.service} set={(v) => setC({ ...c, service: v })} opts={[{ v: 'ondemand', l: 'On-demand' }, { v: 'emergency', l: 'Emergency' }]} /></label><label>Station<Sel v={c.hub} set={(v) => setC({ ...c, hub: v })} opts={A.hubs.map((h) => h.name)} /></label>
        {c.service === 'ondemand' && <><label>Date<input type="date" value={c.date} onChange={(e) => setC({ ...c, date: e.target.value })} /></label><label>Time<Sel v={c.slot} set={(v) => setC({ ...c, slot: v })} all="Select time" opts={SLOTS} /></label></>}
        <label>Energy<Sel v={String(c.kwh)} set={(v) => setC({ ...c, kwh: +v })} opts={['10', '20', '30', '40']} /></label><label>Promo code<input value={c.code} onChange={(e) => setC({ ...c, code: e.target.value.toUpperCase() })} /></label></div>
      <h4 className="h4">Breakdown</h4>{q.lines.map((l, k) => <div className="mini" key={k}><b>{l.label}</b><b>{l.amount < 0 ? '−' : ''}{naira(Math.abs(l.amount))}</b></div>)}<div className="mini"><b>Total</b><b>{naira(q.total)}</b></div>{q.promo && <p className="note">{q.promo}</p>}</section>}
    {tf && <Modal2 onClose={() => setTf(null)}><h3>{tf.id ? 'Edit tariff' : 'Create tariff'}</h3>
      <form className="form" onSubmit={save}>
        {!tf.id && <label>Type<Sel v={tf.kind} set={(v) => setTf(blankT(v))} opts={['Time-based', 'Location-based', 'Promotional']} /></label>}
        <label>Name<input required value={tf.name} onChange={(e) => setTf({ ...tf, name: e.target.value })} /></label>
        <label>{kind === 'Promotional' ? 'Discount type' : 'Change rate by'}<Sel v={tf.adjust} set={(v) => setTf({ ...tf, adjust: v })} opts={[{ v: 'percent', l: 'Percent (%)' }, { v: 'fixed', l: 'Amount (₦)' }]} /></label>
        <label>{kind === 'Promotional' ? 'Discount' : 'Amount (use a minus for a discount)'}<input required type="number" step="any" value={tf.value} onChange={(e) => setTf({ ...tf, value: e.target.value })} /></label>
        {kind === 'Time-based' && <><div className="bk-grid" aria-label="Days">{DAYS.map((d, i) => <button type="button" key={d} aria-pressed={tf.days.includes(i)} className={'bk-chip' + (tf.days.includes(i) ? ' on' : '')} onClick={() => setTf({ ...tf, days: tf.days.includes(i) ? tf.days.filter((x) => x !== i) : [...tf.days, i] })}>{d}</button>)}</div>
          <label>From<Sel v={String(tf.from)} set={(v) => setTf({ ...tf, from: +v })} opts={[...Array(24)].map((_, h) => ({ v: String(h), l: hh(h) }))} /></label><label>Until<Sel v={String(tf.to)} set={(v) => setTf({ ...tf, to: +v })} opts={[...Array(24)].map((_, h) => ({ v: String(h), l: hh(h) }))} /></label></>}
        {kind === 'Location-based' && <div className="bk-grid" aria-label="Stations">{A.hubs.map((h) => <button type="button" key={h.id} aria-pressed={tf.hubs.includes(h.name)} className={'bk-chip' + (tf.hubs.includes(h.name) ? ' on' : '')} onClick={() => setTf({ ...tf, hubs: tf.hubs.includes(h.name) ? tf.hubs.filter((x) => x !== h.name) : [...tf.hubs, h.name] })}>{h.name.replace('KleanCharge – ', '')}</button>)}</div>}
        {kind === 'Promotional' && <><label>Promo code<input required value={tf.code} onChange={(e) => setTf({ ...tf, code: e.target.value.toUpperCase() })} /></label><label>Starts (optional)<input type="date" value={tf.start} onChange={(e) => setTf({ ...tf, start: e.target.value })} /></label><label>Ends (optional)<input type="date" value={tf.end} onChange={(e) => setTf({ ...tf, end: e.target.value })} /></label><label>Minimum kWh<input type="number" min="0" value={tf.minKwh} onChange={(e) => setTf({ ...tf, minKwh: e.target.value })} /></label></>}
        <button className="btn btn-green" disabled={!valid}>Save tariff</button></form></Modal2>}
    {cf && <Modal2 onClose={() => setCf(null)}><h3>{cf.id ? 'Edit charge' : 'Add charge'}</h3>
      <form className="form" onSubmit={(e) => { e.preventDefault(); A.saveCharge({ ...cf, name: cf.name.trim(), amount: +cf.amount }); setCf(null) }}>
        <label>Name<input required value={cf.name} onChange={(e) => setCf({ ...cf, name: e.target.value })} /></label><label>Amount (₦)<input required type="number" min="0" value={cf.amount} onChange={(e) => setCf({ ...cf, amount: e.target.value })} /></label>
        <label>Applies to<Sel v={cf.appliesTo} set={(v) => setCf({ ...cf, appliesTo: v })} opts={[{ v: 'all', l: 'All pay-per-use orders' }, { v: 'ondemand', l: 'On-demand only' }, { v: 'emergency', l: 'Emergency only' }]} /></label><button className="btn btn-green" disabled={!cf.name.trim() || cf.amount === ''}>Save charge</button></form></Modal2>}
  </>)
}
