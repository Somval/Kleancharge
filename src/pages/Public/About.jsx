import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'
import { Hero, Band, Feat, QA } from './shared.jsx'

export function About() {
  return (<>
    <Hero eyebrow="About us" title="Clean energy, delivered to your door.">KleanCharge is a mobile EV charging solution serving private drivers and fleets across Lagos, whether you plan ahead or need help right now.</Hero>
    <section className="section"><div className="wrap split">
      <div><p className="eyebrow">Our mission</p><h2>Charging that comes to you.</h2>
        <p className="lead dk">We believe going electric should be effortless. Instead of searching for a charger, you book a session and our mobile unit meets you at home, at work, or wherever your vehicle is parked, and when you are stranded we come to you.</p>
        <p className="lead dk">Lorem ipsum dolor sit amet, consectetur adipisicing elit. Dignissimos asperiores nam vitae commodi accusamus facilis quod ab illum sint similique maxime nobis, ex ipsum fugit velit libero? Cumque, id doloribus! Lorem ipsum dolor sit amet consectetur adipisicing elit. Iste placeat deleniti delectus amet, voluptatibus nostrum harum expedita voluptatum. Repellendus id aut voluptatem officia aliquid non aspernatur, eos magnam mollitia cum.</p></div>
      <div className="center"><Phone src={onb3} alt="Track your charging" /></div></div></section>
    <section className="section cream"><div className="wrap"><p className="eyebrow">Our values</p><h2>What we stand for</h2>
      <div className="grid3">{[['Clean','Supporting a cleaner, electric future for Lagos.'],['Convenient','Book in minutes and charge wherever your vehicle is.'],['Reliable','Live status updates from confirmed to completed.'],['Transparent','Clear estimates, plan allowances and refunds.'],['Flexible','Subscribe, schedule a charge, or request emergency help.'],['Local','Hubs in Lekki and Ikeja, built for Lagos.']].map(([t, d]) => <Feat key={t} t={t} d={d} />)}</div></div></section>
    <Band />
  </>)
}
