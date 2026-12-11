import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon, TrackMap, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
// Photo slots: replace these three files in src/assets with your Higgsfield photos (same names)
import hero from '../../assets/hero.jpg'
import privateImg from '../../assets/private.jpg'
import fleetImg from '../../assets/fleet.jpg'
import homeShot from '../../assets/home.png'
import bookShot from '../../assets/book.png'
import detailShot from '../../assets/details.png'
import '../../styles/home.css'
import { HowSteps, Audience, Newsletter } from '../../components/Sections.jsx'

const faq = [['Can I change or cancel a booking?', 'You can modify the vehicle, date, time or address up to 2 hours before your slot. You can cancel at any time. Plan users get their kWh back, and pay-per-use bookings are refunded to your bank account.'], ['Do I need a subscription?', 'No. Pay per use works for occasional drivers; plans suit regular charging with a fixed monthly kWh allowance.'], ['Where do you operate?', 'KleanCharge hubs currently serve Lekki and Ikeja in Lagos.'], ['Can I manage a fleet?', 'Yes. Choose Fleet Owner at sign-up and pick Government, Corporate/Commercial or Independent Fleet Partner.']]


const NOTE = ['Booking confirmed', 'Chinedu A. assigned to you', 'Arriving in 12 minutes', 'Charging at your location', 'Session complete']
const PCT = [18, 18, 18, 62, 100]

function LiveSession() {
  const [k, setK] = useState(2)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setK((x) => (x + 1) % 5), 2800); return () => clearInterval(t)
  }, [])
  return (
    <div className="h-live" role="img" aria-label="Example of a live KleanCharge booking moving from confirmed to completed">
      <div className="h-live-top"><div><small>Booking KC-782391</small><b>{STAGES[k]}</b></div><span className="h-on"><i />Live</span></div>
      <div className="h-live-map"><TrackMap /></div>
      <ol className="h-track">{STAGES.map((s, i) => <li key={s} className={i <= k ? 'on' : ''}><span>{s}</span></li>)}</ol>
      <div className="h-meter"><div><small>{NOTE[k]}</small><b>{PCT[k]}%</b></div><div className="h-bar"><i style={{ width: PCT[k] + '%' }} /></div></div>
      <dl className="h-meta"><div><dt>Vehicle</dt><dd>Tesla Model Y</dd></div><div><dt>Address</dt><dd>Admiralty Way, Lekki</dd></div><div><dt>Energy</dt><dd>25 kWh</dd></div></dl>
    </div>
  )
}


const steps = [['Book', 'Choose your EV, a hub and a time slot in six short steps, on the web or the app.'], ['We drive to you', 'A KleanCharge unit and driver are assigned and sent to your home, office or car park.'], ['Drive away charged', 'Follow every stage live until the session is complete. No station, no queue.']]
const blurbs = { Spark: 'Everyday city driving and short commutes.', Ampere: 'For drivers on the road most days.', Volt: 'High-mileage drivers and ride-hailing.' }

const SLIDES = [
  { img: hero, title: 'The charger comes to you.', text: 'Mobile EV charging delivered to wherever your car is parked. Book in minutes and track it live.' },
  { img: privateImg, title: 'Charge while you work.', text: 'We top up your car at home or the office while you get on with your day.' },
  { img: fleetImg, title: 'Keep your fleet moving.', text: 'Government, corporate and partner fleets charged without a single station run.' },
]

function HeroSlider() {
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  const play = !hold && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => { if (!play) return; const t = setTimeout(() => setI((i + 1) % SLIDES.length), 6000); return () => clearTimeout(t) }, [i, play])
  return (<>
    <div className="sl-bg" aria-hidden="true">{SLIDES.map((s, n) => <div key={s.title} className={n === i ? 'on' : ''} style={{ backgroundImage: `url(${s.img})` }} />)}</div>
    <div className="wrap x-hero-in">
      {/* <p className="x-where"><i />Now serving Lekki &amp; Ikeja, Lagos</p> */}
      <div className="sl-copy" key={i}><h1>{SLIDES[i].title}</h1><p className="x-sub">{SLIDES[i].text}</p></div>
      <div className="sl-cta"><Link to="/signup" className="btn btn-gold">Book a charge</Link><Link to="/plans" className="btn sl-ghost">View plans</Link></div>
      <div className="sl-tabs" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
        {SLIDES.map((x, n) => <button key={x.title} aria-label={'Slide ' + (n + 1)} className={n === i ? 'on' + (play ? ' run' : '') : ''} aria-current={n === i} onClick={() => setI(n)}><i /></button>)}
      </div>
    </div>
  </>)
}

export default function Home() {
  return (<div className="home">
    <section className="x-hero">
      <HeroSlider />
      <div className="wrap x-stats">
        {[['2', 'Lagos hubs'], ['6-step', 'booking'], ['Live', 'session tracking'], ['2 hrs', 'free changes']].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}
      </div>
    </section>

    <section className="x-sec"><div className="wrap">
      <header className="sx-head"><h2>How it works</h2><p>Three steps, and you never visit a charging station.</p></header>
      <HowSteps steps={steps} />
    </div></section>

    <Audience />

    <section className="x-gold"><div className="wrap x-track">
      <div><p className="x-tag dk">Live tracking</p><h2>Know exactly where your charge is.</h2><p>Confirmed, assigned, en route, in service, completed. Every booking moves through five clear stages you can watch in real time.</p><Link to="/how-it-works" className="btn btn-dark">See how it works</Link></div>
      <LiveSession />
    </div></section>

    <section className="x-sec"><div className="wrap">
      <div className="x-head split"><div><p className="x-tag">Plans</p><h2>Monthly plans, or pay as you go.</h2></div><p>Every plan includes live tracking, free changes up to two hours before your slot, and kWh back if you cancel.</p></div>
      <div className="x-plans">{PLANS.map((p) => { const hot = p.name === 'Ampere'; return (
        <article key={p.name} className={hot ? 'hot' : ''}>
          <header><h3>{p.name}</h3>{hot && <span>Most chosen</span>}</header>
          <p className="x-kwh"><b>{p.kwh}</b>kWh / month</p>
          <p>{blurbs[p.name]}</p>
          <Link to="/signup" className={'btn ' + (hot ? 'btn-gold' : 'btn-ghost-d')}>Choose {p.name}</Link>
        </article>) })}</div>
      <p className="x-note">Not ready for a plan? <Link to="/plans">Pay per use</Link> with any booking.</p>
    </div></section>

    <section className="x-app"><div className="wrap x-app-in">
      <div><p className="x-tag">Mobile app</p><h2>KleanCharge, in your pocket.</h2><p>Book, track and manage every session on iOS and Android.</p>
        <div className="stores"><a href="#" className="store-btn"><small>Download on the</small>App Store</a><a href="#" className="store-btn"><small>Get it on</small>Google Play</a></div></div>
      <div className="x-phones"><Phone src={bookShot} alt="Booking screen" /><Phone src={homeShot} alt="App home screen" /><Phone src={detailShot} alt="Booking details screen" /></div>
    </div></section>

    <section className="x-sec x-cream"><div className="wrap x-faq">
      <div><p className="x-tag">FAQ</p><h2>Questions people ask first.</h2><Link to="/faq" className="x-link dk">See every question <Icon n="arrow" size={16} /></Link></div>
      <div>{faq.map(([q, a]) => <details className="qa" key={q}><summary>{q}<Icon n="plus" size={18} /></summary><p>{a}</p></details>)}</div>
    </div></section>

    <Newsletter />

    <section className="x-cta"><div className="wrap">
      <h2>Your next charge is one booking away.</h2>
      <div><Link to="/signup" className="btn btn-dark">Get started</Link><Link to="/contact" className="btn btn-line">Talk to our team</Link></div>
    </div></section>
  </div>)
}
