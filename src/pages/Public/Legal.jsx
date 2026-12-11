import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bolt, Phone } from '../../components/ui.jsx'
import { PLANS, STAGES } from '../../context/StoreContext.jsx'
import onb2 from '../../assets/onb2.png'
import onb3 from '../../assets/onb3.png'
import details from '../../assets/details.png'
import { Hero, Band, Feat, QA } from './shared.jsx'

export const Legal = ({ title }) => (<><Hero eyebrow="Legal" title={title} /><section className="section"><div className="wrap narrow"><p className="lead dk">[Placeholder] Replace this page with your {title.toLowerCase()} text.</p></div></section></>)
