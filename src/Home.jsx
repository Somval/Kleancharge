import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon, Ring, Reveal, TrackMap, Phone } from './ui.jsx'
import { HUBS, SLOTS, PLANS, STAGES, useStore } from './store.jsx'
import car from './assets/car.jpg'
import arch from './assets/arch.jpg'
import homeShot from './assets/home.png'
import bookShot from './assets/book.png'
import detailShot from './assets/details.png'

function QuickBook() {
  const nav = useNavigate(); const { user } = useStore()
  const [hub, setHub] = useState(HUBS[0]); const [date, setDate] = useState(''); const [slot, setSlot] = useState(SLOTS[1])
  return (
    <form className="qb" onSubmit={(e) => { e.preventDefault(); nav(user ? '/app/book' : '/signup') }}>
      <label><Icon n="pin" size={16} />Location<select value={hub} onChange={(e) => setHub(e.target.value)}>{HUBS.map((h) => <option key={h}>{h}</option>)}</select></label>
      <label><Icon n="calendar" size={16} />Date<input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} /></label>
      <label><Icon n="clock" size={16} />Time<select value={slot} onChange={(e) => setSlot(e.target.value)}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></label>
      <button className="btn btn-gold">Book a session <Icon n="arrow" size={16} /></button>
    </form>
  )
}

const steps = [['calendar', 'Pick a time', 'Choose your vehicle, a KleanCharge hub and a slot that suits you. Six quick steps, under two minutes.'], ['pin', 'We come to you', 'A mobile charging unit is assigned and drives to your home, office or car park anywhere near Lekki and Ikeja.'], ['bolt', 'Drive away charged', 'Follow every stage live, from confirmed to completed, and get updates along the way.']]
const plans = [{ ...PLANS[0], blurb: 'Everyday city driving and light commutes.' }, { ...PLANS[1], blurb: 'Our most popular plan for regular drivers.', hot: true }, { ...PLANS[2], blurb: 'High-mileage drivers who never want to worry.' }]
const perks = ['Monthly kWh allowance', 'Live booking tracking', 'Modify up to 2 hours before', 'Private & fleet accounts']
const faq = [['Can I change or cancel a booking?', 'You can modify the vehicle, date, time or address up to 2 hours before your slot. You can cancel at any time. Plan users get their kWh back, and pay-per-use bookings are refunded to your bank account.'], ['Do I need a subscription?', 'No. Pay per use works for occasional drivers; plans suit regular charging with a fixed monthly kWh allowance.'], ['Where do you operate?', 'KleanCharge hubs currently serve Lekki and Ikeja in Lagos.'], ['Can I manage a fleet?', 'Yes. Choose Fleet Owner at sign-up and pick Government, Corporate/Commercial or Independent Fleet Partner.']]

export default function Home() {
  return (<>
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="pill"><span className="dot" /> Now serving Lekki &amp; Ikeja</span>
          <h1>EV charging,<br />brought <em>to&nbsp;you.</em></h1>
          <p>Book a mobile charging unit to your home, office or wherever you're parked in Lagos. No queues, no detours, no range anxiety.</p>
          <QuickBook />
          <ul className="facts"><li><b>2</b> Lagos hubs</li><li><b>6</b> step booking</li><li><b>2 hr</b> free changes</li></ul>
        </div>
        <div className="hero-art">
          <svg className="arc" viewBox="0 0 500 500" aria-hidden="true"><defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fd14f" /><stop offset="1" stopColor="#e6c35c" /></linearGradient></defs><circle cx="250" cy="250" r="235" fill="none" stroke="url(#ag)" strokeWidth="10" strokeDasharray="38 12" strokeLinecap="round" /></svg>
          <img className="photo" src={car} alt="Electric car charging with a glowing charge port" />
          <div className="chip-card c1"><div className="chip-ic"><Icon n="bolt" size={18} /></div><div><small>Charging in progress</small><div className="mini-bar"><i /></div></div></div>
          <div className="chip-card c2"><div className="chip-ic g"><Icon n="car" size={18} /></div><div><small>Driver en route</small><b>Arriving soon</b></div></div>
          <div className="chip-card c3"><small>Ampere plan</small><b>288 kWh left</b></div>
        </div>
      </div>
      <div className="marquee" aria-hidden="true"><div>{[...Array(2)].map((_, k) => <span key={k}>At home <i>⚡</i> At work <i>⚡</i> On the go <i>⚡</i> Lekki <i>⚡</i> Ikeja <i>⚡</i> Spark · Ampere · Volt <i>⚡</i> Private &amp; Fleet <i>⚡</i></span>)}</div></div>
    </section>

    <section className="section">
      <div className="wrap">
        <Reveal className="head"><p className="eyebrow">How it works</p><h2>Charging, without leaving your day.</h2></Reveal>
        <div className="steps">{steps.map(([ic, t, d], i) => <Reveal key={t} delay={i * 120} className="step"><span className="step-n">0{i + 1}</span><div className="step-ic"><Icon n={ic} size={26} /></div><h3>{t}</h3><p>{d}</p></Reveal>)}</div>
      </div>
    </section>

    <section className="section dark tracking">
      <div className="wrap split">
        <Reveal>
          <p className="eyebrow gold">Live tracking</p><h2>Know exactly where your charge is.</h2>
          <p className="lead">Every booking moves through five clear stages. Watch your driver approach and get notified the moment your session starts.</p>
          <ul className="checks">{['Confirmed → Assigned → En Route → In Service → Completed', 'Session estimate before you confirm', 'Booking reference you can share with support'].map((t) => <li key={t}><Icon n="check" size={18} />{t}</li>)}</ul>
        </Reveal>
        <Reveal delay={150} className="win">
          <div className="win-bar"><i /><i /><i /><span>Booking KC-782391</span></div>
          <div className="win-body">
            <div className="win-side"><small>Status</small><b>En Route</b><ol>{STAGES.map((s, k) => <li key={s} className={k <= 2 ? 'on' : ''}>{s}</li>)}</ol><div className="win-meta"><small>Location</small><b>KleanCharge – Lekki</b></div></div>
            <TrackMap />
          </div>
        </Reveal>
      </div>
    </section>

    <section className="section" id="plans">
      <div className="wrap">
        <Reveal className="head center-h"><p className="eyebrow">Plans</p><h2>A plan that works for you.</h2><p className="lead dk">Choose a monthly kWh allowance, or pay per use. Switch any time.</p></Reveal>
        <div className="plans3">{plans.map((p, i) => (
          <Reveal key={p.name} delay={i * 100} className={'plan-c' + (p.hot ? ' hot' : '')}>
            {p.hot && <span className="badge">Most popular</span>}
            <Ring pct={(p.kwh / 400) * 100} label={p.kwh} sub="kWh / mo" />
            <h3>{p.name}</h3><p>{p.blurb}</p>
            <ul>{perks.map((x) => <li key={x}><Icon n="check" size={16} />{x}</li>)}</ul>
            <Link to="/signup" className={'btn ' + (p.hot ? 'btn-gold' : 'btn-green')}>Choose {p.name}</Link>
          </Reveal>))}</div>
        <p className="note center-h">Prefer no commitment? <Link to="/plans">Pay per use</Link> works with every booking.</p>
      </div>
    </section>

    <section className="section cream">
      <div className="wrap">
        <Reveal className="head"><p className="eyebrow">Everything handled</p><h2>Built for real life in Lagos.</h2></Reveal>
        <div className="bento">
          <Reveal className="tile w2"><Icon n="refresh" /><h3>Plans change. Bookings can too.</h3><p>Modify your vehicle, time or address up to 2 hours before your session.</p><div className="swap"><span>Dec 2 · 10:00 AM</span><Icon n="arrow" size={16} /><span className="on">Dec 2 · 11:30 AM</span></div></Reveal>
          <Reveal delay={80} className="tile"><Icon n="list" /><h3>Live status</h3><p>Five stages, always visible.</p><div className="dots">{[1, 1, 1, 0, 0].map((x, k) => <i key={k} className={x ? 'on' : ''} />)}</div></Reveal>
          <Reveal delay={160} className="tile"><Icon n="shield" /><h3>Simple refunds</h3><p>Cancel a pay-per-use booking and submit your bank details.</p></Reveal>
          <Reveal className="tile w2 fleet"><Icon n="building" /><h3>Fleets, sorted.</h3><p>Government, corporate and independent partner accounts, managed in one place.</p><div className="chips2"><span>Government</span><span>Corporate / Commercial</span><span>Independent Partner</span></div></Reveal>
          <Reveal delay={80} className="tile"><Icon n="car" /><h3>Your garage</h3><p>Save every EV once. Book in two taps.</p></Reveal>
          <Reveal delay={160} className="tile"><Icon n="headset" /><h3>Real support</h3><p>Reach the team from any booking.</p></Reveal>
        </div>
      </div>
    </section>

    <section className="section">
      <div className="wrap app-grid">
        <Reveal className="app-copy"><p className="eyebrow">Mobile app</p><h2>Take it with you.</h2><p className="lead dk">Everything on the web is in your pocket too. Book, track and manage sessions on iOS and Android.</p>
          <div className="stores"><a href="#" className="store-btn"><small>Download on the</small>App Store</a><a href="#" className="store-btn"><small>Get it on</small>Google Play</a></div></Reveal>
        <Reveal delay={150} className="fan"><Phone src={bookShot} alt="Book a charging session" className="f1" /><Phone src={homeShot} alt="Home dashboard" className="f2" /><Phone src={detailShot} alt="Booking details" className="f3" /></Reveal>
      </div>
    </section>

    <section className="section cream">
      <div className="wrap narrow">
        <Reveal className="head center-h"><p className="eyebrow">FAQ</p><h2>Good questions.</h2></Reveal>
        {faq.map(([q, a]) => <details className="qa" key={q}><summary>{q}<Icon n="plus" size={18} /></summary><p>{a}</p></details>)}
        <p className="note center-h"><Link to="/faq">See all questions →</Link></p>
      </div>
    </section>

    <section className="cta">
      <div className="wrap cta-in">
        <div><h2>Your next charge is one booking away.</h2><p>Create an account in a minute and book your first session.</p><div className="cta-row"><Link to="/signup" className="btn btn-gold">Get started <Icon n="arrow" size={16} /></Link><Link to="/contact" className="btn btn-ghost">Talk to us</Link></div></div>
        <img src={arch} alt="Lagos cable-stayed bridge at sunset" className="archimg" />
      </div>
    </section>
  </>)
}
