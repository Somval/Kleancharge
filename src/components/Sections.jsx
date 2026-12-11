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
  { title: 'Private EV owners', text: 'Charge at home or at work while you get on with your day.', cta: 'Create a personal account',
    points: ['Save your cars once and rebook in seconds', 'Follow every session live', 'Pay per use or pick a monthly plan'] },
  { title: 'Fleet owners', text: 'Keep your vehicles charged without a single station run.', cta: 'Create a fleet account', dark: true,
    points: ['Government fleets', 'Corporate and commercial fleets', 'Independent fleet partners'] },
]

export function Audience() {
  return (
    <section className="au"><div className="wrap">
      <header className="sx-head"><h2>Who it’s for</h2><p>One service, whether you drive one car or manage many.</p></header>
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
