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
  const steps = [['Create your account', 'Sign up, verify your phone number with a 6-digit code and choose Private EV Owner or Fleet Owner.'], ['Add your vehicles', 'Save the EVs you want charged with their model and plate number. Fleets can add as many as they need.'], ['Choose a service', 'Subscribe to a monthly plan, schedule an on-demand charge for a date and time slot, or send an emergency request when you are stuck.'], ['Track your charge', 'Follow your request through every stage until the session is completed. Emergency requests are dispatched immediately.'], ['Manage anytime', 'Modify a scheduled booking up to 2 hours before your slot, or cancel and request a refund if you need to.']]
  return (<>
    <Hero eyebrow="How it works" title="Subscribe. Schedule. Or call for help." />
    <section className="section"><div className="wrap hw">
      <ol>{steps.map(([t, d], i) => <li key={t}><span>{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
      <div className="hw-phone"><Phone src={details} alt="Booking details" /></div>
    </div></section>
    <section className="section cream"><div className="wrap"><p className="eyebrow">Booking status</p><h2>Know where your charge is.</h2>
      <ol className="stages">{STAGES.map((s) => <li key={s}>{s}</li>)}</ol></div></section>
    <Band />
  </>)
}
