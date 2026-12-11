import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'
import { Hero, Band, Feat, QA } from './shared.jsx'

export const NotFound = () => (<><Hero eyebrow="404" title="Page not found" /><section className="section"><div className="wrap"><Link to="/" className="btn btn-gold">Back home</Link></div></section></>)
