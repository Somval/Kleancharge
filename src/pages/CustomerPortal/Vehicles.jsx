import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'
import { Radio, Modal, Row, today, openSlots, NAV, Status, BookingRows, STEPS, REASONS } from './shared.jsx'

export function Vehicles() {
  const { vehicles, addVehicle, removeVehicle, user } = useStore(); const fleet = user?.type === 'fleet'; const [v, setV] = useState({ model: '', plate: '' })
  return (<><div className="ph"><div><h1>{fleet ? 'Fleet vehicles' : 'Vehicles'}</h1><p>{fleet ? 'Every EV in your fleet that you charge with KleanCharge.' : 'The EVs you charge with KleanCharge.'}</p></div></div>
    {vehicles.map((x) => <div key={x.id} className="card next"><b>{x.model}</b><span>{x.plate}<button className="link" onClick={() => removeVehicle(x.id)}>Remove</button></span></div>)}
    {!vehicles.length && <p className="note">{fleet ? 'No vehicles yet. Add the first EV in your fleet below.' : 'No vehicles yet. Add your first EV below.'}</p>}
    <form className="card pad form" onSubmit={(e) => { e.preventDefault(); addVehicle(v); setV({ model: '', plate: '' }) }}><h3>Add Vehicle</h3>
      <label>Model<input required value={v.model} onChange={(e) => setV({ ...v, model: e.target.value })} placeholder="BYD Atto 3" /></label>
      <label>Plate number<input required value={v.plate} onChange={(e) => setV({ ...v, plate: e.target.value })} placeholder="DEF-456-EV" /></label><button className="btn btn-green">+ Add Vehicle</button></form></>)
}
