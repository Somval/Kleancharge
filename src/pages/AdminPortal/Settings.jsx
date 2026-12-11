import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { Toggle, Head } from './shared.jsx'

const NOTIFY = [
  ['newBooking', 'New bookings', 'Alert me when a customer books a charge'],
  ['unassigned', 'Bookings that need a driver', 'Alert me when a booking has no driver assigned'],
  ['refunds', 'Refund requests', 'Alert me when a customer asks for a refund'],
  ['daily', 'Daily summary', 'A short summary of the day before, each morning'],
]

// small helper: shows a message for a few seconds after saving
function useFlash() {
  const [msg, setMsg] = useState('')
  return [msg, (t) => { setMsg(t); setTimeout(() => setMsg(''), 2500) }]
}

function Profile() {
  const A = useAdmin(); const S = A.settings
  const [f, setF] = useState({ name: S.name, email: S.email, phone: S.phone })
  const [msg, flash] = useFlash()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    A.setSettings({ name: f.name.trim() || 'Administrator', email: f.email.trim().toLowerCase(), phone: f.phone.trim() }, 'Admin profile updated')
    flash('Profile saved')
  }
  return (
    <section className="panel set-card">
      <div className="set-h"><span className="set-ic"><Icon n="user" size={18} /></span><div><h3>My profile</h3><p>How you appear in the console.</p></div></div>
      <form className="form" onSubmit={save}>
        <label>Full name<input required value={f.name} onChange={set('name')} /></label>
        <label>Work email<input required type="email" value={f.email} onChange={set('email')} /><small className="hint">This is the email you sign in with.</small></label>
        <label>Phone<input type="tel" value={f.phone} onChange={set('phone')} placeholder="+234 …" /></label>
        <div className="set-save"><button className="btn btn-green sm">Save profile</button>{msg && <span className="ok">{msg}</span>}</div>
      </form>
    </section>
  )
}

function Security() {
  const A = useAdmin(); const S = A.settings
  const [f, setF] = useState({ cur: '', nw: '', cf: '' })
  const [err, setErr] = useState('')
  const [msg, flash] = useFlash()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    if (f.cur !== S.password) return setErr('Your current password is not correct.')
    if (f.nw.length < 8) return setErr('The new password must be at least 8 characters.')
    if (f.nw !== f.cf) return setErr('The new passwords do not match.')
    A.setSettings({ password: f.nw }, 'Admin password changed')
    setF({ cur: '', nw: '', cf: '' }); setErr(''); flash('Password changed')
  }
  return (
    <section className="panel set-card">
      <div className="set-h"><span className="set-ic"><Icon n="lock" size={18} /></span><div><h3>Password</h3><p>Use at least 8 characters.</p></div></div>
      <form className="form" onSubmit={save}>
        <label>Current password<input type="password" autoComplete="current-password" value={f.cur} onChange={set('cur')} required /></label>
        <label>New password<input type="password" autoComplete="new-password" value={f.nw} onChange={set('nw')} required /></label>
        <label>Confirm new password<input type="password" autoComplete="new-password" value={f.cf} onChange={set('cf')} required /></label>
        {err && <p className="err">{err}</p>}
        <div className="set-save"><button className="btn btn-green sm">Change password</button>{msg && <span className="ok">{msg}</span>}</div>
      </form>
    </section>
  )
}

function Business() {
  const A = useAdmin(); const S = A.settings
  const [f, setF] = useState({ company: S.company, supportEmail: S.supportEmail, supportPhone: S.supportPhone, openTime: S.openTime, closeTime: S.closeTime })
  const [msg, flash] = useFlash()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = (e) => { e.preventDefault(); A.setSettings({ ...f, company: f.company.trim() || 'KleanCharge' }, 'Business details updated'); flash('Details saved') }
  return (
    <section className="panel set-card">
      <div className="set-h"><span className="set-ic"><Icon n="pin" size={18} /></span><div><h3>Business details</h3><p>Contact details and the hours you take bookings.</p></div></div>
      <form className="form" onSubmit={save}>
        <label>Business name<input required value={f.company} onChange={set('company')} /></label>
        <div className="set-two">
          <label>Support email<input type="email" value={f.supportEmail} onChange={set('supportEmail')} placeholder="support@…" /></label>
          <label>Support phone<input type="tel" value={f.supportPhone} onChange={set('supportPhone')} placeholder="+234 …" /></label>
        </div>
        <div className="set-two">
          <label>Opens<input type="time" value={f.openTime} onChange={set('openTime')} /></label>
          <label>Closes<input type="time" value={f.closeTime} onChange={set('closeTime')} /></label>
        </div>
        <div className="set-save"><button className="btn btn-green sm">Save details</button>{msg && <span className="ok">{msg}</span>}</div>
      </form>
    </section>
  )
}

function Notifications() {
  const A = useAdmin(); const N = A.settings.notify
  return (
    <section className="panel set-card">
      <div className="set-h"><span className="set-ic"><Icon n="bell" size={18} /></span><div><h3>Notifications</h3><p>Choose which alerts you want. Changes save straight away.</p></div></div>
      <ul className="set-list">
        {NOTIFY.map(([k, t, d]) => (
          <li key={k}><div><b>{t}</b><small>{d}</small></div><Toggle on={!!N[k]} label={t} onChange={(v) => A.setSettings({ notify: { ...N, [k]: v } }, `${t} alerts ${v ? 'on' : 'off'}`)} /></li>
        ))}
      </ul>
    </section>
  )
}

function Data() {
  const A = useAdmin()
  const [ask, setAsk] = useState(false)
  return (
    <section className="panel set-card">
      <div className="set-h"><span className="set-ic"><Icon n="list" size={18} /></span><div><h3>Activity and data</h3><p>The latest changes made in this console.</p></div></div>
      <ul className="feed set-feed">
        {A.audit.slice(0, 6).map((a, i) => <li key={i}><i /><div>{a.msg}<small>{new Date(a.t).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div></li>)}
      </ul>
      <div className="set-danger">
        <div><b>Reset demo data</b><small>Puts bookings, customers, refunds, hubs and prices back to the starting demo data. Your settings stay.</small></div>
        {!ask
          ? <button className="btn btn-ghost-d sm" onClick={() => setAsk(true)}>Reset data</button>
          : <div className="set-confirm"><span>Are you sure?</span><button className="btn btn-green sm" onClick={() => { A.reset(); setAsk(false) }}>Yes, reset</button><button className="btn btn-ghost-d sm" onClick={() => setAsk(false)}>Cancel</button></div>}
      </div>
    </section>
  )
}

export function Settings() {
  return (<>
    <Head t="Settings" p="Manage your profile, business details and alerts" />
    <div className="set-grid">
      <Profile /><Security />
      <Business /><Notifications />
      <div className="set-wide"><Data /></div>
    </div>
  </>)
}
