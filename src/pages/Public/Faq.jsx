import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'
import { Hero, Band, Feat, QA } from './shared.jsx'

export function Faq() {
  return (<>
    <Hero eyebrow="FAQ" title="Frequently asked questions" />
    <section className="section"><div className="wrap narrow">{QA.map(([q, a]) => <details className="card qa" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <Band title="Still have questions?" to="/contact" label="Contact us" />
  </>)
}
