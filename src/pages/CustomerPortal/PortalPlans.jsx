import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'
import { Radio, Modal, Row, today, openSlots, NAV, Status, BookingRows, STEPS, REASONS } from './shared.jsx'

export function PortalPlans() {
  const { plan, subscribe, unsubscribe } = useStore()
  return (<><div className="ph"><div><h1>Subscription plan</h1><p>A monthly kWh allowance that covers on-demand and emergency charging.</p></div></div><p className="note">{plan ? `You're on ${plan.name}. Renews ${plan.renews}.` : 'You are on pay per use. Subscribe for a monthly kWh allowance and no emergency priority fee.'}</p>
    <div className="grid3 tight">{PLANS.map((p) => <div key={p.name} className={'card pcard' + (plan?.name === p.name ? ' hot' : '')}><h3>{p.name}</h3><strong>{p.kwh} kWh <small>/ month</small></strong>
      <button className="btn btn-green sm" disabled={plan?.name === p.name} onClick={() => subscribe(p.name)}>{plan?.name === p.name ? 'Current plan' : plan ? 'Switch' : 'Subscribe'}</button></div>)}</div>
    {plan && <button className="link" onClick={unsubscribe}>Cancel plan (use pay per use)</button>}</>)
}
