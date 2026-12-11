import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'

export const Radio = ({ on, onClick, children }) => <button type="button" className={'radio' + (on ? ' on' : '')} onClick={onClick}><span>{children}</span><i /></button>
export const Modal = ({ onClose, children }) => <div className="modal-bg"><div className="modal"><button className="x" onClick={onClose} aria-label="Close">×</button>{children}</div></div>
export const Row = ({ l, v }) => <div className="row"><small>{l}</small><b>{v}</b></div>
export const today = () => new Date().toISOString().slice(0, 10)
export const openSlots = (date) => SLOTS.filter((s) => !date || startOf({ date, slot: s }) > Date.now())
export const NAV = [['/app', 'grid', 'Overview'], ['/app/book', 'bolt', 'Book'], ['/app/bookings', 'calendar', 'Bookings'], ['/app/vehicles', 'car', 'Vehicles'], ['/app/plans', 'layers', 'Subscription']]
export const Status = ({ s }) => <span className={'st st-' + s.toLowerCase().replace(' ', '')}>{s}</span>
export const BookingRows = ({ list }) => list.length ? (
  <div className="tbl"><div className="tr th"><span>Reference</span><span>Vehicle</span><span>When</span><span>Status</span><span /></div>
    {list.map((b) => <Link key={b.id} to={'/app/bookings/' + b.id} className="tr"><span><b>{b.ref}{b.service === 'emergency' && <em className="sos-tag">Emergency</em>}</b><small>{b.hub}</small></span><span>{b.vehicle}</span><span>{b.service === 'emergency' ? 'Emergency' : fmt(b.date)}<small>{b.service === 'emergency' ? 'Dispatched on request' : b.slot}</small></span><span><Status s={b.status} /></span><span><Icon n="arrow" size={16} /></span></Link>)}</div>
) : <div className="empty"><Icon n="calendar" size={30} /><b>No bookings here yet</b><Link to="/app/book" className="btn btn-green sm">Book a session</Link></div>
export const STEPS = ['Service', 'Vehicle', 'Location', 'Time', 'Notes', 'Review']
export const REASONS = ['Change of plans', 'Booking made by mistake', 'Found another charging option', 'Vehicle unavailable', 'Other']
