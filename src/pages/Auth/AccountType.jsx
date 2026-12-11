import { useState } from 'react'
import privateImg from '../../assets/type-private.jpg'
import fleetImg from '../../assets/type-fleet.jpg'
import '../../styles/choose.css'
import '../../styles/sections.css'
import { Logo } from '../../components/ui.jsx'

const TYPES = [
  { id: 'private', title: 'Private EV Owner', img: privateImg, text: 'I own a personal electric vehicle and want to subscribe, schedule charges or request emergency help.' },
  { id: 'fleet', title: 'Fleet Owner', img: fleetImg, text: 'I manage a fleet of electric vehicles and want scheduled charging and emergency response for my organisation.' },
]

const CATEGORIES = [
  ['Government Fleet', 'M3 9l9-5 9 5H3zm2 2v7m5-7v7m4-7v7m5-7v7M3 21h18'],
  ['Corporate / Commercial Fleet', 'M4 21V4h10v17M14 9h6v12M3 21h18M8 8h2M8 12h2M8 16h2M17 13h0M17 17h0'],
  ['Independent Fleet Partner', 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-6 8c0-3 2.5-5 6-5s6 2 6 5M16 5.5a3 3 0 0 1 0 5.5m2 3.5c2 .7 3 2.3 3 4.5'],
]

export function AccountType({ onBack, onDone }) {
  const [type, setType] = useState('private')
  const [cat, setCat] = useState('')
  const fleet = type === 'fleet'

  const submit = (e) => {
    e.preventDefault()
    onDone({ type, category: fleet ? cat : '' })
  }

  return (
    <main className="ch">
      <form className="ch-in" onSubmit={submit}>
        <button type="button" className="ch-back" onClick={onBack}>‹ Back</button>
        <header className="ch-head">
          <Logo />
          <h1>Select account type</h1>
          <p>Choose the option that best describes you.</p>
        </header>

        <fieldset className="ch-types">
          <legend>Account type</legend>
          {TYPES.map((t) => (
            <label key={t.id} className="ch-type">
              <input type="radio" name="type" checked={type === t.id} onChange={() => setType(t.id)} />
              <img src={t.img} alt="" />
              <span className="ch-body">
                <b>{t.title}</b>
                <small>{t.text}</small>
              </span>
              <i className="ch-tick" aria-hidden="true">✓</i>
            </label>
          ))}
        </fieldset>

        {fleet && (
          <fieldset className="ch-cats">
            <legend>Fleet Category</legend>
            {CATEGORIES.map(([name, path]) => (
              <label key={name} className="ch-cat">
                <input type="radio" name="category" checked={cat === name} onChange={() => setCat(name)} />
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
                <span>{name}</span>
                <i className="ch-tick" aria-hidden="true">✓</i>
              </label>
            ))}
          </fieldset>
        )}

        <button className="ch-go" disabled={fleet && !cat}>Continue</button>
      </form>
    </main>
  )
}
