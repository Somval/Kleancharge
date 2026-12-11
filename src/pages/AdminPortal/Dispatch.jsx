import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function Dispatch() {
  const A = useAdmin(); const today = iso(0)
  const un = A.bookings.filter((b) => b.status === 'Confirmed' && !b.driverId && b.date >= today).sort((a, b) => slotKey(a).localeCompare(slotKey(b)))
  return (<>
    <Head t="Dispatch" p="Assign drivers and manage availability" />
    <div className="grid3 tight3">{A.drivers.map((d) => { const job = A.bookings.find((b) => b.driverId === d.id && ACTIVE.includes(b.status)); const s = d.offDuty ? 'Off duty' : job ? 'On job' : 'Available'
      return <div className="card dcard" key={d.id}><div className="dtop"><span className="av">{d.name[0]}</span><div><b>{d.name}</b><small>{d.van} · {d.hub.replace('KleanCharge – ', '')}</small></div><Pill s={s} /></div>
        <p>{job ? <>{job.ref} · {job.status}<br /><small>{job.address}</small></> : d.offDuty ? 'Not taking jobs' : 'Ready for next assignment'}</p>
        <div className="dfoot"><small>{d.phone}</small><label className="tgl">On duty <Toggle on={!d.offDuty} onChange={() => A.toggleDriver(d.id)} label={`${d.name} on duty`} /></label></div></div> })}</div>
    <section className="panel"><div className="panel-h"><h3>Unassigned bookings</h3><span className="muted2">{un.length} waiting</span></div>
      {un.length ? <div className="tbl scroll" style={{ '--cols': '1fr 1.2fr 1.3fr 1.3fr' }}><div className="tr th"><span>Booking</span><span>When</span><span>Location</span><span>Assign</span></div>
        {un.map((b) => <div className="tr" key={b.id}><span><b>{b.ref}</b><small>{A.custName(b.customerId)}</small></span><span>{fmt(b.date)}<small>{b.slot}</small></span><span>{b.hub.replace('KleanCharge – ', '')}<small>{b.address}</small></span><span><Sel v="" set={(v) => A.assign(b.id, v)} all="Select driver" opts={A.drivers.filter((d) => d.hub === b.hub && !d.offDuty).map((d) => ({ v: d.id, l: d.name }))} /></span></div>)}</div>
        : <div className="empty"><Icon n="check" size={28} /><b>Nothing waiting. Great work.</b></div>}</section>
  </>)
}
