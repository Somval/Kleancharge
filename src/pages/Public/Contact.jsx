import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'
import { Hero, Band, Feat, QA } from './shared.jsx'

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
