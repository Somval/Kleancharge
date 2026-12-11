import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'
import { Hero, Band, Feat, QA } from './shared.jsx'

export function Fleet() {
  return (<>
    <Hero eyebrow="Fleet solutions" title="Charging for fleets of every size.">Manage vehicles, bookings and usage for your organisation in one place.</Hero>
    <section className="section"><div className="wrap"><div className="grid3">
      {[['Government Fleet', 'Public-sector vehicles charged on schedule.'], ['Corporate / Commercial Fleet', 'Keep delivery and staff vehicles on the road.'], ['Independent Fleet Partner', 'Ride-hail and logistics operators charging between jobs.']].map(([t, d]) => <Feat key={t} t={t} d={d} />)}</div></div></section>
    <Band title="Set up your fleet account" label="Sign up as a Fleet Owner" />
  </>)
}
