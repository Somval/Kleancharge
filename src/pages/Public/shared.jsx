import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'

export const Hero = ({ eyebrow, title, children }) => (
  <section className="phero"><div className="wrap"><p className="eyebrow gold">{eyebrow}</p><h1>{title}</h1>{children && <p>{children}</p>}</div></section>
)
export const Band = ({ title = 'Ready to stay charged?', to = '/signup', label = 'Create your account' }) => (
  <section className="download"><div className="wrap band"><h2>{title}</h2><Link to={to} className="btn btn-gold">{label} →</Link></div></section>
)
export const Feat = ({ t, d }) => <article className="card feat"><div className="ic"><Bolt /></div><h3>{t}</h3><p>{d}</p></article>
export const QA = [['How do I book a charging session?', 'Log in, tap Book a session and follow the six steps: service, vehicle, location, time, notes and review.'], ['Can I change my booking?', 'Yes. You can modify the vehicle, date, time or address up to 2 hours before the scheduled time. After that, please contact Support.'], ['How do refunds work?', 'If you cancel a pay-per-use booking, submit your bank details and we review and process the refund. Plan users get the kWh back on their allowance.'], ['What is the difference between Spark, Ampere and Volt?', 'They are monthly plans with 160, 320 and 400 kWh allowances.'], ['Which areas do you serve?', 'We currently operate from hubs in Lekki and Ikeja, Lagos.'], ['Can I register a fleet?', 'Yes. Choose Fleet Owner when you sign up, then select Government, Corporate/Commercial or Independent Fleet Partner.']]
