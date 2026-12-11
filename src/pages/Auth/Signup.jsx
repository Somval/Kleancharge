import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import { Shell } from './shared.jsx'
import { AccountType } from './AccountType.jsx'

export function Signup() {
  const { register, verify, setAccount } = useStore(); const nav = useNavigate()
  const [step, setStep] = useState('form'); const [err, setErr] = useState(''); const [acc, setAcc] = useState({})
  const [code, setCode] = useState(Array(6).fill('')); const [sec, setSec] = useState(300)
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
  if (step === 'type') return <AccountType onBack={() => setStep('otp')} onDone={(account) => { setAccount(account); nav('/app') }} />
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
