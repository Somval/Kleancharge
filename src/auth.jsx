import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from './ui.jsx'
import { useStore } from './store.jsx'

const Shell = ({ title, sub, children }) => (
  <main className="auth"><div className="authcard"><Logo /><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}{children}</div></main>
)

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

export function Signup() {
  const { register, verify, setAccount } = useStore(); const nav = useNavigate()
  const [step, setStep] = useState('form'); const [err, setErr] = useState(''); const [acc, setAcc] = useState({})
  const [code, setCode] = useState(Array(6).fill('')); const [sec, setSec] = useState(300)
  const [type, setType] = useState('private'); const [cat, setCat] = useState('')
  useEffect(() => { if (step !== 'otp') return; const t = setInterval(() => setSec((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t) }, [step])

  const submit = (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target))
    if (f.password.length < 6) return setErr('Password must be at least 6 characters.')
    if (f.password !== f.confirm) return setErr('Passwords do not match.')
    if (!f.terms) return setErr('Please accept the Terms of Service and Privacy Policy.')
    const a = { name: f.name, phone: f.phone, email: f.email, password: f.password }; setAcc(a); register(a); setErr(''); setStep('otp')
  }
  if (step === 'otp') return (
    <Shell title="Verify your phone number" sub={`Enter the 6-digit verification code sent to ${acc.phone}. (Demo: any 6 digits work.)`}>
      <div className="otp">{code.map((c, i) => <input key={i} inputMode="numeric" maxLength="1" value={c} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setCode(code.map((x, j) => (j === i ? v : x))); if (v) e.target.nextSibling?.focus() }} />)}</div>
      <p className="sub">Code expires in <b>{String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</b></p>
      <button className="btn btn-green" disabled={code.join('').length < 6} onClick={() => { verify(); setStep('type') }}>Verify & Continue</button>
      <p className="alt"><a href="#" onClick={(e) => { e.preventDefault(); setSec(300) }}>Resend code</a> · <a href="#" onClick={(e) => { e.preventDefault(); setStep('form') }}>Use a different phone number</a></p>
    </Shell>
  )
  if (step === 'type') return (
    <Shell title="Select account type" sub="Choose the option that best describes you.">
      <div className="form">
        {[['private', 'Private EV Owner', 'I own a personal electric vehicle and want to charge, book sessions and track my usage.'], ['fleet', 'Fleet Owner', 'I manage a fleet of electric vehicles for my organisation or business.']].map(([v, t, d]) => (
          <button type="button" key={v} className={'radio big' + (type === v ? ' on' : '')} onClick={() => setType(v)}><span><b>{t}</b><small>{d}</small></span><i /></button>))}
        {type === 'fleet' && <><b>Fleet Category</b>{['Government Fleet', 'Corporate / Commercial Fleet', 'Independent Fleet Partner'].map((c) => <button type="button" key={c} className={'radio' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}><span>{c}</span><i /></button>)}</>}
        <button className="btn btn-green" disabled={type === 'fleet' && !cat} onClick={() => { setAccount({ type, category: cat }); nav('/app') }}>Continue</button>
      </div>
    </Shell>
  )
  return (
    <Shell title="Create account" sub="Register to access KleanCharge services.">
      <form className="form" onSubmit={submit}>
        <label>Full Name<input name="name" placeholder="Enter your full name" required /></label>
        <label>Phone Number<input name="phone" type="tel" placeholder="+234 812 345 6789" required /></label>
        <label>Email Address<input name="email" type="email" placeholder="Enter your email address" required /></label>
        <label>Password<input name="password" type="password" placeholder="Create a password" required /></label>
        <label>Confirm Password<input name="confirm" type="password" placeholder="Re-enter your password" required /></label>
        <label className="chk"><input name="terms" type="checkbox" /> I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>.</label>
        <label className="chk"><input type="checkbox" /> I'd like to receive updates, offers and news from KleanCharge (optional).</label>
        {err && <p className="err">{err}</p>}
        <button className="btn btn-green">Sign Up</button>
        <p className="alt">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </Shell>
  )
}
