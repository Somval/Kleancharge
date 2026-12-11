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
export const QA = [['What services do you offer?', 'Three: Subscription (a monthly kWh allowance), On-Demand (a charge scheduled for a date and time slot) and Emergency (immediate dispatch when you are stuck).'], ['How do I request emergency help?', 'Log in and tap Emergency charge. Choose your vehicle and location and confirm. The nearest unit is dispatched straight away and you can track it live.'], ['How do I schedule a charge?', 'Log in, tap Schedule a charge and follow the steps: service, vehicle, location, time, notes and review.'], ['Can I change my booking?', 'Yes. You can modify a scheduled booking up to 2 hours before the booked time. After that, please contact Support. Emergency requests can be cancelled but not rescheduled.'], ['How do refunds work?', 'If you cancel a pay-per-use booking, submit your bank details and we review and process the refund. Plan users get the kWh back on their allowance.'], ['What is the difference between Spark, Ampere and Volt?', 'They are the three subscription plans, with 160, 320 and 400 kWh monthly allowances. Any plan covers both scheduled and emergency charging.'], ['Which areas do you serve?', 'We currently operate from hubs in Lekki and Ikeja, Lagos.'], ['Can I register a fleet?', 'Yes. Choose Fleet Owner when you sign up, then select Government, Corporate/Commercial or Independent Fleet Partner.']]
