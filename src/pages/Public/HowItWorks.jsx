import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'
import { Hero, Band, Feat, QA } from './shared.jsx'
import '../../styles/sections.css'

export function HowItWorks() {
  const steps = [['Create your account', 'Sign up, verify your phone number with a 6-digit code and choose Private EV Owner or Fleet Owner.'], ['Add your vehicle', 'Save the EVs you want charged with their model and plate number.'], ['Book a session', 'Pick a service, vehicle, KleanCharge hub, address, date and time slot, then review and confirm.'], ['Track your charge', 'Follow your booking through every stage until your session is completed.'], ['Manage anytime', 'Modify up to 2 hours before your slot, or cancel and request a refund if you need to.']]
  return (<>
    <Hero eyebrow="How it works" title="Book it. Track it. Stay charged." />
    <section className="section"><div className="wrap hw">
      <ol>{steps.map(([t, d], i) => <li key={t}><span>{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
      <div className="hw-phone"><Phone src={details} alt="Booking details" /></div>
    </div></section>
    <section className="section cream"><div className="wrap"><p className="eyebrow">Booking status</p><h2>Know where your charge is.</h2>
      <ol className="stages">{STAGES.map((s) => <li key={s}>{s}</li>)}</ol></div></section>
    <Band />
  </>)
}
