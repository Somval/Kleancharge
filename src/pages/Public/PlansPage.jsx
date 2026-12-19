import { Link } from 'react-router-dom'
import { PLANS, EMERGENCY_FEE, RATE } from '../../context/StoreContext.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { Band } from './shared.jsx'
import { Services } from '../../components/Sections.jsx'
import '../../styles/plans.css'

const INFO = { Spark: 'Everyday city driving and short commutes.', Ampere: 'For drivers and small fleets on the road most days.', Volt: 'High-mileage drivers, ride-hailing and busy fleets.' }
const PERKS = ['Charging at your location', 'Live booking tracking', 'Works for scheduled and emergency charges', 'No emergency priority fee']
const max = Math.max(...PLANS.map((p) => p.kwh))
const ROWS = [
  ['Best for', 'Regular, predictable charging', 'Planned charging at a set time', 'Being stranded, right now'],
  ['How you book', 'Allowance is used automatically', 'Pick a date and time slot', 'One request, no scheduling'],
  ['Response', 'Your chosen slot', 'Your chosen slot', 'Dispatched immediately'],
  ['Pricing', 'Fixed monthly fee for a kWh allowance', 'Per kWh plus service fee', 'Per kWh plus priority fee (free for subscribers)'],
  ['Live tracking', '✓', '✓', '✓'],
  ['If you cancel', 'kWh back on your allowance', 'Bank refund', 'Bank refund, or kWh back for subscribers'],
]
const FAQ = [['How is my allowance used?', 'Energy is deducted from your monthly kWh each session, whether the session is scheduled or an emergency.'], ['When does my plan renew?', 'Plans renew monthly.'], ['Do I need a plan to book?', 'No. On-Demand and Emergency both work pay per use.'], ['Is there an extra fee for emergencies?', 'Pay-per-use emergency requests include a priority fee. Subscribers do not pay it.'], ['Can fleets use all three?', 'Yes. Fleet owners can subscribe, schedule charges and request emergency help for any vehicle on their account.']]

export function PlansPage() {
  const A = useAdmin()
  const prices = A?.plans || []
  const price = (n) => prices.find((x) => x.name === n)?.price
  const rate = A?.rate ?? RATE, fee = A?.emergencyFee ?? EMERGENCY_FEE
  return (<div className="pl">
    <header className="pl-head"><h1>Three ways to charge.</h1><p>Subscribe for the month, schedule a charge, or call for help when you are stuck. Built for private drivers and fleets.</p></header>
    <div className="wrap"><Services /></div>

    <section className="wrap pl-sec" id="subscription"><h2>Subscription plans</h2><p className="pl-lead">Pick a monthly kWh allowance. It covers scheduled and emergency charging, for one car or many.</p>
      <div className="pl-cards">{PLANS.map((p) => (
        <article key={p.name} className={p.name === 'Ampere' ? 'hot' : ''}>
          {p.name === 'Ampere' && <span className="pl-badge">Most popular</span>}
          <h3>{p.name}</h3><p>{INFO[p.name]}</p>
          <div className="pl-price">{price(p.name) ? <><b>₦{price(p.name).toLocaleString()}</b> / month</> : <b>Price coming soon</b>}</div>
          <div className="pl-kwh">{p.kwh} kWh every month</div>
          <div className="pl-bar"><i style={{ width: (p.kwh / max) * 100 + '%' }} /></div>
          <Link to="/signup" className={'btn ' + (p.name === 'Ampere' ? 'btn-gold' : 'pl-btn')}>Choose {p.name}</Link>
          <ul>{PERKS.map((x) => <li key={x}>{x}</li>)}</ul>
        </article>))}</div>
      <p className="pl-fleet">Running a fleet? <Link to="/contact">Talk to our team</Link> about plans for multiple vehicles.</p>
    </section>

    <section className="wrap pl-sec"><h2>Pay per use</h2><p className="pl-lead">No plan needed for On-Demand or Emergency. Current rates:</p>
      <div className="pl-rates"><div><small>Energy</small><b>₦{rate.toLocaleString()} / kWh</b></div><div><small>Emergency priority fee</small><b>₦{fee.toLocaleString()}</b></div></div><p><Link to="/order" className="btn btn-gold">Order a one-time charge</Link></p></section>

    <section className="wrap pl-sec"><h2>Compare the services</h2><div className="pl-scroll"><table>
      <thead><tr><th /><th>Subscription</th><th>On-Demand</th><th>Emergency</th></tr></thead>
      <tbody>{ROWS.map(([h, ...c]) => <tr key={h}><th>{h}</th>{c.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody>
    </table></div></section>
    <section className="wrap pl-sec"><h2>Plan questions</h2>{FAQ.map(([q, a]) => <details className="qa" key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
    <Band />
  </div>)
}
