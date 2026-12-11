import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/sections.css'

export function HowSteps({ steps }) {
  return (
    <ol className="hs">
      {steps.map(([title, text], i) => (
        <li key={title}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p></li>
      ))}
    </ol>
  )
}

const AUDIENCE = [
  { title: 'Private EV owners', text: 'Charge at home, at work, or get rescued when your battery runs out on the road.', cta: 'Create a personal account',
    points: ['Save your car once and rebook in seconds', 'Emergency help if you are ever stranded', 'Pay per use or pick a monthly subscription'] },
  { title: 'Fleet owners', text: 'Keep every vehicle charged and on the road, from one account.', cta: 'Create a fleet account', dark: true,
    points: ['Government, corporate and independent fleets', 'Scheduled charging for the whole fleet at your depot', 'Priority emergency response when a vehicle is stranded'] },
]

export function Audience() {
  return (
    <section className="au"><div className="wrap">
      <header className="sx-head"><h2>Who it’s for</h2><p>One service, whether you drive one car or manage a whole fleet.</p></header>
      <div className="au-grid">
        {AUDIENCE.map((a) => (
          <article key={a.title} className={a.dark ? 'dk' : ''}>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
            <ul>{a.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <Link to="/signup" className={'btn ' + (a.dark ? 'btn-gold' : 'btn-green')}>{a.cta}</Link>
          </article>
        ))}
      </div>
    </div></section>
  )
}

export const SERVICE_CARDS = [
  { id: 'subscription', tag: 'Monthly', title: 'Subscription', text: 'A monthly kWh allowance for regular charging. Pick a plan and every booking draws from it.', points: ['Spark, Ampere or Volt allowance', 'Covers scheduled and emergency charges', 'No priority fee on emergency requests'], cta: 'See subscription plans', to: '/plans' },
  { id: 'ondemand', tag: 'Scheduled', title: 'On-Demand', text: 'Choose a date and time slot. We arrive, charge your vehicle and you carry on with your day.', points: ['Home, office, depot or car park', 'Pick any open time slot', 'Pay per use, no plan needed'], cta: 'Schedule a charge', to: '/signup' },
  { id: 'emergency', tag: 'Right now', title: 'Emergency', text: 'Stuck with a flat battery? Send a request and the nearest unit is dispatched straight away.', points: ['Immediate dispatch to your location', 'Live tracking until we arrive', 'Available to private drivers and fleets'], cta: 'Request emergency help', to: '/signup', sos: true },
]

export function Services({ plans = true }) {
  return (
    <div className="sv">
      {SERVICE_CARDS.map((c) => (
        <article key={c.id} id={c.id} className={c.sos ? 'sos' : ''}>
          <header><h3>{c.title}</h3><span>{c.tag}</span></header>
          <p>{c.text}</p>
          <ul>{c.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <Link to={c.to} className={'btn ' + (c.sos ? 'btn-gold' : 'btn-ghost-d')}>{c.cta}</Link>
        </article>
      ))}
    </div>
  )
}

export function Newsletter() {
  const [done, setDone] = useState(false)
  // TODO: send the email to your backend or mailing service before showing success
  const submit = (e) => { e.preventDefault(); setDone(true) }
  return (
    <section className="nl"><div className="wrap nl-in">
      <div><h2>Get KleanCharge news</h2><p>New hubs, plan offers and service updates in your inbox.</p></div>
      {done ? <p className="nl-done" role="status">Thanks, you’re on the list.</p> : (
        <form onSubmit={submit}>
          <input type="email" required placeholder="Your email address" aria-label="Email address" />
          <button className="btn btn-green">Subscribe</button>
        </form>
      )}
    </div></section>
  )
}
