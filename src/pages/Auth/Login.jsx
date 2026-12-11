import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/ui.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { Shell } from './shared.jsx'

export function Login() {
  const { login } = useStore(); const nav = useNavigate(); const [err, setErr] = useState('')
  const go = (e) => { e.preventDefault(); const f = new FormData(e.target); login(f.get('email'), f.get('password')) ? nav('/app') : setErr('Incorrect email or password, or no account found on this device.') }
  return (
    <Shell title="Welcome back" sub="Log in to manage your charging sessions.">
      <form className="form" onSubmit={go}>
        <label>Email address<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required /></label>
        {err && <p className="err">{err}</p>}
        <button className="btn btn-green">Log in</button>
        <p className="alt">New here? <Link to="/signup">Create account</Link></p>
      </form>
    </Shell>
  )
}
