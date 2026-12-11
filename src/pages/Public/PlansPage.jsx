import { Link } from 'react-router-dom'
import { PLANS } from '../../context/StoreContext.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { Band } from './shared.jsx'
import '../../styles/plans.css'

const INFO = { Spark: 'Everyday city driving and short commutes.', Ampere: 'For drivers on the road most days.', Volt: 'High-mileage drivers and ride-hailing.' }
const PERKS = ['Charging at your location', 'Live booking tracking', 'Changes up to 2 hours before', 'kWh returned if you cancel']
const max = Math.max(...PLANS.map((p) => p.kwh))
const ROWS = [['Monthly allowance', ...PLANS.map((p) => p.kwh + ' kWh'), 'No allowance'], ['Billing', 'Monthly', 'Monthly', 'Monthly', 'Per session'], ['Live tracking', '✓', '✓', '✓', '✓'], ['If you cancel', 'kWh back', 'kWh back', 'kWh back', 'Bank refund']]
const FAQ = [['How is my allowance used?', 'Energy is deducted from your monthly kWh each session.'], ['When does my plan renew?', 'Plans renew monthly.'], ['Do I need a plan to book?', 'No. You can pay per use with any booking.']]

export function PlansPage() {
  const prices = useAdmin()?.plans || []
  const price = (n) => prices.find((x) => x.name === n)?.price
  return (<div className="pl">
    <header className="pl-head"><h1>Pick your monthly charge.</h1><p>Three allowances, one service. Or skip the plan and pay per session.</p></header>
    <div className="wrap pl-cards">{PLANS.map((p) => (
      <article key={p.name} className={p.name === 'Ampere' ? 'hot' : ''}>
        {p.name === 'Ampere' && <span className="pl-badge">Most popular</span>}
        <h2>{p.name}</h2><p>{INFO[p.name]}</p>
        <div className="pl-price">{price(p.name) ? <><b>₦{price(p.name).toLocaleString()}</b> / month</> : <b>Price coming soon</b>}</div>
        <div className="pl-kwh">{p.kwh} kWh every month</div>
        <div className="pl-bar"><i style={{ width: (p.kwh / max) * 100 + '%' }} /></div>
        <Link to="/signup" className={'btn ' + (p.name === 'Ampere' ? 'btn-gold' : 'pl-btn')}>Choose {p.name}</Link>
        <ul>{PERKS.map((x) => <li key={x}>{x}</li>)}</ul>
      </article>))}</div>
    <section className="wrap pl-sec"><h2>Compare options</h2><div className="pl-scroll"><table>
      <thead><tr><th />{PLANS.map((p) => <th key={p.name}>{p.name}</th>)}<th>Pay per use</th></tr></thead>
      <tbody>{ROWS.map(([h, ...c]) => <tr key={h}><th>{h}</th>{c.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody>
    </table></div></section>
    <section className="wrap pl-sec"><h2>Plan questions</h2>{FAQ.map(([q, a]) => <details className="qa" key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
    <Band />
  </div>)
}
