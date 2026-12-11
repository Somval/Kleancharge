import { createContext, useContext, useEffect, useState } from 'react'
import { seed } from '../data/adminSeed.js'
import { STAGES } from './StoreContext.jsx'
const Ctx = createContext(null)
export const useAdmin = () => useContext(Ctx)
const KEY = 'kc-admin-v3'
export const DEFAULT_SETTINGS = {
  name: 'Administrator', email: 'admin@kleancharge.com', phone: '', password: 'admin123',
  company: 'KleanCharge', supportEmail: '', supportPhone: '', openTime: '07:00', closeTime: '20:00',
  notify: { newBooking: true, unassigned: true, refunds: true, daily: false },
}
const OLD_MSG = 'System seeded with demo data'
const withSettings = (x) => ({ ...x, audit: (x.audit || []).map((a) => (a.msg === OLD_MSG ? { ...a, msg: 'Admin console set up' } : a)), settings: { ...DEFAULT_SETTINGS, ...x.settings, notify: { ...DEFAULT_SETTINGS.notify, ...(x.settings && x.settings.notify) } } })

export function AdminProvider({ children }) {
  const [s, set] = useState(() => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) return withSettings(x) } catch {} return withSettings({ ...seed(), authed: false }) })
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem('kc-announcements', JSON.stringify(s.announcements.filter((a) => a.published))) } catch {}
  }, [s])
  const up = (fn, msg) => set((p) => { const n = { ...p, ...fn(p) }; return msg ? { ...n, audit: [{ t: Date.now(), msg }, ...p.audit].slice(0, 30) } : n })
  const mapB = (id, f) => (p) => ({ bookings: p.bookings.map((b) => (b.id === id ? { ...b, ...f(b) } : b)) })
  const cust = (p, id) => p.customers.find((c) => c.id === id)?.name
  const api = {
    ...s,
    login: (e, pw) => (e.trim().toLowerCase() === s.settings.email.toLowerCase() && pw === s.settings.password ? (up(() => ({ authed: true })), true) : false),
    logout: () => up(() => ({ authed: false })),
    reset: () => set((p) => withSettings({ ...seed(), authed: true, settings: p.settings })),
    setSettings: (patch, msg) => up((p) => ({ settings: { ...p.settings, ...patch } }), msg),
    assign: (id, driverId) => up((p) => mapB(id, (b) => ({ driverId: driverId || null, status: driverId ? (b.status === 'Confirmed' ? 'Assigned' : b.status) : b.status === 'Assigned' ? 'Confirmed' : b.status }))(p), driverId ? 'Driver assigned to booking' : 'Driver unassigned'),
    advance: (id) => up(mapB(id, (b) => ({ status: STAGES[Math.min(STAGES.indexOf(b.status) + 1, 4)] })), 'Booking status advanced'),
    cancel: (id, reason) => up((p) => {
      const b = p.bookings.find((x) => x.id === id)
      const rf = b.coverage === 'pay' ? [{ id: 'r' + Date.now(), bookingId: id, customerId: b.customerId, amount: b.amount, bank: '', acct: '', holder: '', reason, status: 'Pending', note: 'Awaiting customer bank details' }, ...p.refunds] : p.refunds
      return { ...mapB(id, () => ({ status: 'Cancelled', driverId: null }))(p), refunds: rf }
    }, 'Booking cancelled by admin'),
    decide: (id, status, note = '') => up((p) => ({ refunds: p.refunds.map((r) => (r.id === id ? { ...r, status, note } : r)) }), `Refund ${status.toLowerCase()}`),
    toggleDriver: (id) => up((p) => ({ drivers: p.drivers.map((d) => (d.id === id ? { ...d, offDuty: !d.offDuty } : d)) }), 'Driver availability changed'),
    toggleCustomer: (id) => up((p) => ({ customers: p.customers.map((c) => (c.id === id ? { ...c, status: c.status === 'Active' ? 'Suspended' : 'Active' } : c)) }), 'Customer status changed'),
    setHub: (id, patch) => up((p) => ({ hubs: p.hubs.map((h) => (h.id === id ? { ...h, ...patch } : h)) }), 'Hub updated'),
    setPlan: (name, patch) => up((p) => ({ plans: p.plans.map((x) => (x.name === name ? { ...x, ...patch } : x)) }), `Plan ${name} updated`),
    setEmergencyFee: (emergencyFee) => up(() => ({ emergencyFee }), 'Emergency call-out fee updated'),
    setRate: (rate) => up(() => ({ rate }), 'Pay-per-use rate updated'),
    addAnn: (a) => up((p) => ({ announcements: [{ ...a, id: 'a' + Date.now(), date: new Date().toISOString().slice(0, 10), published: true }, ...p.announcements] }), 'Announcement published'),
    toggleAnn: (id) => up((p) => ({ announcements: p.announcements.map((a) => (a.id === id ? { ...a, published: !a.published } : a)) })),
    delAnn: (id) => up((p) => ({ announcements: p.announcements.filter((a) => a.id !== id) }), 'Announcement deleted'),
    custName: (id) => cust(s, id) || '—',
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
