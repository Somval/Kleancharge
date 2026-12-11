import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function Pricing() {
  const A = useAdmin()
  return (<>
    <Head t="Plans & pricing" p="Changes here are what customers see (once connected to the API)" />
    <section className="panel"><h3>Subscription plans</h3><div className="tbl scroll" style={{ '--cols': '1fr 1fr 1.3fr .8fr' }}><div className="tr th"><span>Plan</span><span>Monthly kWh</span><span>Monthly price (₦)</span><span>Active</span></div>
      {A.plans.map((p) => <div className="tr" key={p.name}><span><b>{p.name}</b></span><span><input className="num" type="number" min="0" value={p.kwh} onChange={(e) => A.setPlan(p.name, { kwh: +e.target.value })} /></span><span><input className="num" type="number" min="0" value={p.price} placeholder="Set price" onChange={(e) => A.setPlan(p.name, { price: +e.target.value })} /></span><span><Toggle on={p.active} onChange={(v) => A.setPlan(p.name, { active: v })} label={`${p.name} active`} /></span></div>)}</div></section>
    <section className="panel"><h3>On-demand and emergency pricing</h3><label className="fl">Emergency priority fee (₦)<input className="num" type="number" min="0" value={A.emergencyFee ?? 0} onChange={(e) => A.setEmergencyFee(+e.target.value)} /></label><p className="note">Added to pay-per-use emergency requests. Subscribers are not charged this fee.</p></section>
    <section className="panel"><h3>Pay per use</h3><label className="fl">Rate per kWh (₦)<input className="num" type="number" min="0" value={A.rate} onChange={(e) => A.setRate(+e.target.value)} /></label><p className="note">A 25 kWh session currently costs <b>{naira(25 * A.rate)}</b>.</p></section>
  </>)
}
