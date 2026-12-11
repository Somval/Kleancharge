import { createContext, useContext, useEffect, useState } from 'react'
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export const KWH = 25, RATE = 450, FEE = 2000 // from the app design: 40 kWh = ₦18,000 + ₦2,000 fee
export const HUBS = ['KleanCharge – Lekki', 'KleanCharge – Ikeja']
export const SLOTS = ['7:30 AM – 9:00 AM', '9:00 AM – 10:30 AM', '10:30 AM – 12:00 PM', '12:00 PM – 1:30 PM', '2:00 PM – 3:30 PM', '4:00 PM – 5:30 PM']
export const PLANS = [{ name: 'Spark', kwh: 160 }, { name: 'Ampere', kwh: 320 }, { name: 'Volt', kwh: 400 }]
export const EMERGENCY_FEE = 5000 // priority call-out fee for pay-per-use emergency requests (admin can change it)
export const SERVICES = {
  ondemand: { name: 'On-Demand', tag: 'Scheduled', text: 'Pick a date and time slot that suits you. We arrive and charge on schedule.' },
  emergency: { name: 'Emergency', tag: 'Right now', text: 'Stuck with a flat battery? Request help and the nearest unit is dispatched straight away.' },
}
export const STAGES = ['Confirmed', 'Assigned', 'En Route', 'In Service', 'Completed']
export const naira = (n) => '₦' + n.toLocaleString('en-NG')
export const fmt = (iso) => new Date(iso + 'T00:00').toLocaleDateString('en-NG', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
export const startOf = (b) => {
  const [t, ap] = b.slot.split(' – ')[0].split(' '); let [h, m] = t.split(':').map(Number)
  if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0
  const d = new Date(b.date + 'T00:00'); d.setHours(h, m); return d
}
export const canModify = (b) => startOf(b) - Date.now() >= 2 * 3600e3
const init = { account: null, authed: false, vehicles: [], bookings: [], plan: null }
const uid = () => Math.random().toString(36).slice(2, 9)

export function StoreProvider({ children }) {
  const [s, set] = useState(() => { try { return JSON.parse(localStorage.getItem('kc-state')) || init } catch { return init } })
  useEffect(() => { try { localStorage.setItem('kc-state', JSON.stringify(s)) } catch {} }, [s])
  const up = (fn) => set((p) => ({ ...p, ...fn(p) }))
  const api = {
    ...s, user: s.authed ? s.account : null,
    register: (account) => up(() => ({ account, authed: false })),
    verify: () => up(() => ({ authed: true })),
    setAccount: (patch) => up((p) => ({ account: { ...p.account, ...patch } })),
    login: (email, pw) => { const a = s.account; if (a && a.email === email && a.password === pw) { up(() => ({ authed: true })); return true } return false },
    logout: () => up(() => ({ authed: false })),
    addVehicle: (v) => { const id = uid(); up((p) => ({ vehicles: [...p.vehicles, { ...v, id }] })); return id },
    removeVehicle: (id) => up((p) => ({ vehicles: p.vehicles.filter((v) => v.id !== id) })),
    addBooking: (b) => {
      const nb = { ...b, id: uid(), ref: 'KC-' + Math.floor(100000 + Math.random() * 900000), status: 'Confirmed', kwh: b.kwh || KWH, service: b.service || 'ondemand', coverage: b.coverage || (s.plan ? 'plan' : 'pay') }
      up((p) => ({ bookings: [nb, ...p.bookings], plan: nb.coverage === 'plan' && p.plan ? { ...p.plan, left: p.plan.left - nb.kwh } : p.plan })); return nb
    },
    addAddress: (a) => up((p) => ({ addresses: [...(p.addresses || []), { ...a, id: uid() }] })),
    updateBooking: (id, patch) => up((p) => ({ bookings: p.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
    cancelBooking: (id, reason) => up((p) => {
      const b = p.bookings.find((x) => x.id === id)
      return { bookings: p.bookings.map((x) => (x.id === id ? { ...x, status: 'Cancelled', reason } : x)), plan: b.coverage === 'plan' && p.plan ? { ...p.plan, left: p.plan.left + (b.kwh || KWH) } : p.plan }
    }),
    subscribe: (name) => { const pl = PLANS.find((x) => x.name === name); const r = new Date(Date.now() + 30 * 864e5); up(() => ({ plan: { ...pl, left: pl.kwh, renews: r.toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' }) } })) },
    unsubscribe: () => up(() => ({ plan: null })),
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export const getAnnouncements = () => { try { return JSON.parse(localStorage.getItem('kc-announcements')) || [] } catch { return [] } }
