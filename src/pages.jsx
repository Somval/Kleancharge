import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from './ui.jsx'
import { PLANS, STAGES } from './store.jsx'
import onb2 from './assets/onb2.png'
import onb3 from './assets/onb3.png'
import details from './assets/details.png'

const Hero = ({ eyebrow, title, children }) => (
  <section className="phero"><div className="wrap"><p className="eyebrow gold">{eyebrow}</p><h1>{title}</h1>{children && <p>{children}</p>}</div></section>
)
const Band = ({ title = 'Ready to stay charged?', to = '/signup', label = 'Create your account' }) => (
  <section className="download"><div className="wrap band"><h2>{title}</h2><Link to={to} className="btn btn-gold">{label} →</Link></div></section>
)
const Feat = ({ t, d }) => <article className="card feat"><div className="ic"><Bolt /></div><h3>{t}</h3><p>{d}</p></article>

export function About() {
  return (<>
    <Hero eyebrow="About us" title="Clean energy, delivered to your door.">KleanCharge is a mobile EV charging solution serving drivers and fleets across Lagos.</Hero>
    <section className="section"><div className="wrap split">
      <div><p className="eyebrow">Our mission</p><h2>Charging that comes to you.</h2>
        <p className="lead dk">We believe going electric should be effortless. Instead of searching for a charger, you book a session and our mobile unit meets you at home, at work, or wherever you are.</p>
        <p className="lead dk">[Placeholder: replace with your company story, founding year and team.]</p></div>
      <div className="center"><Phone src={onb3} alt="Track your charging" /></div></div></section>
    <section className="section cream"><div className="wrap"><p className="eyebrow">Our values</p><h2>What we stand for</h2>
      <div className="grid3">{[['Clean','Supporting a cleaner, electric future for Lagos.'],['Convenient','Book in minutes and charge wherever you are.'],['Reliable','Live status updates from confirmed to completed.'],['Transparent','Clear estimates, plan allowances and refunds.'],['Flexible','Subscribe by monthly kWh or pay per use.'],['Local','Hubs in Lekki and Ikeja, built for Lagos.']].map(([t, d]) => <Feat key={t} t={t} d={d} />)}</div></div></section>
    <Band />
  </>)
}

export function HowItWorks() {
  const steps = [['Create your account', 'Sign up, verify your phone number with a 6-digit code and choose Private EV Owner or Fleet Owner.'], ['Add your vehicle', 'Save the EVs you want charged with their model and plate number.'], ['Book a session', 'Pick a service, vehicle, KleanCharge hub, address, date and time slot, then review and confirm.'], ['Track your charge', 'Follow your booking through every stage until your session is completed.'], ['Manage anytime', 'Modify up to 2 hours before your slot, or cancel and request a refund if you need to.']]
  return (<>
    <Hero eyebrow="How it works" title="Book it. Track it. Stay charged." />
    <section className="section"><div className="wrap split"><div className="timeline">
      {steps.map(([t, d], i) => <div className="tl" key={t}><span>{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></div>)}</div>
      <div className="center"><Phone src={details} alt="Booking details" /></div></div></section>
    <section className="section cream"><div className="wrap"><p className="eyebrow">Booking status</p><h2>Know where your charge is.</h2>
      <ol className="stages">{STAGES.map((s) => <li key={s}>{s}</li>)}</ol></div></section>
    <Band />
  </>)
}

export function PlansPage() {
  return (<>
    <Hero eyebrow="Subscriptions" title="A plan that works for you.">Choose a flexible subscription with the right charging allowance, or simply pay per use.</Hero>
    <section className="section"><div className="wrap"><div className="grid3">
      {PLANS.map((p, i) => <article key={p.name} className={'card pcard' + (i === 1 ? ' hot' : '')}>{i === 1 && <span className="tag">Popular</span>}<Bolt /><h3>{p.name}</h3><strong>{p.kwh} kWh <small>/ month</small></strong><p>Renews monthly. Allowance is deducted per session.</p><Link to="/signup" className="btn btn-gold sm">Choose {p.name}</Link></article>)}</div>
      <p className="note">Prices are not shown in the app designs. Add your plan pricing here.</p>
      <div className="split sp"><div><h3 className="h3">Pay per use</h3><p className="lead dk">No subscription needed. Book a session and pay for the energy you use. Cancelled pay-per-use bookings are refunded to your bank account.</p></div><div className="center"><Phone src={onb2} alt="Plans in the app" /></div></div></div></section>
    <Band />
  </>)
}

export function Fleet() {
  return (<>
    <Hero eyebrow="Fleet solutions" title="Charging for fleets of every size.">Manage vehicles, bookings and usage for your organisation in one place.</Hero>
    <section className="section"><div className="wrap"><div className="grid3">
      {[['Government Fleet', 'Public-sector vehicles charged on schedule.'], ['Corporate / Commercial Fleet', 'Keep delivery and staff vehicles on the road.'], ['Independent Fleet Partner', 'Ride-hail and logistics operators charging between jobs.']].map(([t, d]) => <Feat key={t} t={t} d={d} />)}</div></div></section>
    <Band title="Set up your fleet account" label="Sign up as a Fleet Owner" />
  </>)
}

export function Contact() {
  const [sent, setSent] = useState(false)
  return (<>
    <Hero eyebrow="Contact" title="We're here to help." />
    <section className="section"><div className="wrap split">
      <form className="form card" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
        {sent ? <><h3>Message sent ✓</h3><p>Thanks, we'll get back to you shortly. (Demo: connect this form to your backend or email service.)</p></> : <>
          <label>Full name<input required /></label><label>Email<input type="email" required /></label>
          <label>Topic<select><option>Booking help</option><option>Plans & billing</option><option>Fleet enquiry</option><option>Other</option></select></label>
          <label>Message<textarea rows="5" required /></label><button className="btn btn-gold">Send message</button></>}
      </form>
      <div className="acc"><div className="card"><h3>Hubs</h3><p>KleanCharge – Lekki, Lagos</p><p>KleanCharge – Ikeja, Lagos</p></div>
        <div className="card"><h3>Reach us</h3><p>support@yourdomain.com</p><p>+234 800 000 0000</p><p className="note">Placeholder details. Replace with your own.</p></div></div></div></section>
  </>)
}

const QA = [['How do I book a charging session?', 'Log in, tap Book a session and follow the six steps: service, vehicle, location, time, notes and review.'], ['Can I change my booking?', 'Yes. You can modify the vehicle, date, time or address up to 2 hours before the scheduled time. After that, please contact Support.'], ['How do refunds work?', 'If you cancel a pay-per-use booking, submit your bank details and we review and process the refund. Plan users get the kWh back on their allowance.'], ['What is the difference between Spark, Ampere and Volt?', 'They are monthly plans with 160, 320 and 400 kWh allowances.'], ['Which areas do you serve?', 'We currently operate from hubs in Lekki and Ikeja, Lagos.'], ['Can I register a fleet?', 'Yes. Choose Fleet Owner when you sign up, then select Government, Corporate/Commercial or Independent Fleet Partner.']]
export function Faq() {
  return (<>
    <Hero eyebrow="FAQ" title="Frequently asked questions" />
    <section className="section"><div className="wrap narrow">{QA.map(([q, a]) => <details className="card qa" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <Band title="Still have questions?" to="/contact" label="Contact us" />
  </>)
}

export const Legal = ({ title }) => (<><Hero eyebrow="Legal" title={title} /><section className="section"><div className="wrap narrow"><p className="lead dk">[Placeholder] Replace this page with your {title.toLowerCase()} text.</p></div></section></>)
export const NotFound = () => (<><Hero eyebrow="404" title="Page not found" /><section className="section"><div className="wrap"><Link to="/" className="btn btn-gold">Back home</Link></div></section></>)
