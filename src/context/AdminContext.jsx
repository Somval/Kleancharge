import { createContext, useContext, useEffect, useState } from 'react'
import { seed } from '../data/adminSeed.js'
import { allPerms } from '../data/permissions.js'
import { installErrorLog } from '../data/errorLog.js'
import { STAGES, startOf, FEE, EMERGENCY_FEE } from './StoreContext.jsx'
const Ctx = createContext(null)
export const useAdmin = () => useContext(Ctx)
const KEY = 'kc-admin-v3'
export const DEFAULT_SETTINGS = {
  name: 'Administrator', email: 'admin@kleancharge.com', phone: '', password: 'admin123',
  company: 'KleanCharge', supportEmail: '', supportPhone: '', openTime: '07:00', closeTime: '20:00',
  notify: { newBooking: true, unassigned: true, refunds: true, daily: false },
}
const OLD_MSG = 'System seeded with demo data'
const guestOrSeedUnverified = (c) => c.id.startsWith('g') || ['c1', 'c3'].includes(c.id)
export const DEFAULT_CATEGORIES = ['SUV', 'Sedan', 'Hatchback', 'Van / Bus', 'Uncategorised']
const guessCat = (m) => (/atto|model y|ioniq|ev6|zs|suv/i.test(m) ? 'SUV' : /leaf|dolphin|id\.3/i.test(m) ? 'Hatchback' : /model 3|sedan/i.test(m) ? 'Sedan' : /van|bus|truck/i.test(m) ? 'Van / Bus' : 'Uncategorised')
const vehiclesFrom = (bs = []) => { const seen = new Map(); bs.forEach((b) => { if (!seen.has(b.vehicle)) { const [model, plate = ''] = b.vehicle.split(' · '); seen.set(b.vehicle, { id: 'v' + seen.size, model, plate, category: guessCat(model), ownerId: b.customerId }) } }); return [...seen.values()] }
const fillHub = (h) => ({ ...h, address: h.address ?? '', area: h.area ?? h.name.split('– ')[1] ?? '', status: h.status ?? (h.active ? 'Operational' : 'Offline'), maintenance: h.maintenance ?? [] })
export const CONNECTORS = ['CCS2', 'Type 2', 'CHAdeMO', 'GB/T']
const SPECS = [{ model: 'AC 22 kW', type: 'AC', powerKw: 22, connectors: ['Type 2'] }, { model: 'AC 22 kW', type: 'AC', powerKw: 22, connectors: ['Type 2'] }, { model: 'DC 50 kW', type: 'DC', powerKw: 50, connectors: ['CCS2', 'CHAdeMO'] }, { model: 'DC 50 kW', type: 'DC', powerKw: 50, connectors: ['CCS2', 'CHAdeMO'] }]
const chargersFrom = (hubs) => hubs.flatMap((h) => [...Array(h.capacity || 0)].map((_, i) => ({ id: `${h.id}-c${i}`, hubId: h.id, code: `${(h.area || h.name).replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${String(i + 1).padStart(2, '0')}`, ...SPECS[i % 4], serial: '', status: 'Operational', enabled: true, lastSeen: Date.now(), maintenance: [] })))
// a station's capacity is the number of enabled, operational charging points
const withCap = (p, chargers) => ({ chargers, hubs: p.hubs.map((h) => ({ ...h, capacity: Math.max(1, chargers.filter((c) => c.hubId === h.id && c.enabled && c.status === 'Operational').length) })) })
// Charging sessions. Energy delivered so far is estimated from charger power and elapsed time.
export const progress = (s, now = Date.now()) => Math.round(Math.min(s.kwhRequested, (s.powerKw * (now - s.startedAt)) / 3.6e6) * 10) / 10
const sessionsFrom = (bs, chargers, hubs) => { const cnt = {}; return bs.filter((b) => ['Completed', 'In Service'].includes(b.status)).map((b, i) => { const hub = hubs.find((h) => h.name === b.hub), cs = chargers.filter((c) => c.hubId === hub?.id), c = cs[(cnt[b.hub] = (cnt[b.hub] ?? -1) + 1) % (cs.length || 1)], kw = c?.powerKw || 22, st = +startOf(b)
  const base = { id: 's' + i, bookingId: b.id, customerId: b.customerId, vehicle: b.vehicle, hub: b.hub, chargerCode: c?.code || '—', powerKw: kw, kwhRequested: b.kwh, reason: '' }
  return b.status === 'Completed' ? { ...base, startedAt: st, endedAt: st + (b.kwh / kw) * 36e5, status: 'Completed', kwhDelivered: b.kwh, cost: b.coverage === 'pay' ? b.amount : 0 } : { ...base, startedAt: Date.now() - 20 * 6e4, endedAt: null, status: 'Active', kwhDelivered: 0, cost: 0 } }) }
const newSession = (p, b) => { const hub = p.hubs.find((h) => h.name === b.hub), cs = p.chargers.filter((c) => c.hubId === hub?.id && c.enabled && c.status === 'Operational'), n = p.sessions.filter((s) => s.status === 'Active' && s.hub === b.hub).length, c = cs[n % (cs.length || 1)]
  return { id: 's' + Date.now(), bookingId: b.id, customerId: b.customerId, vehicle: b.vehicle, hub: b.hub, chargerCode: c?.code || '—', powerKw: c?.powerKw || 22, startedAt: Date.now(), endedAt: null, status: 'Active', kwhRequested: b.kwh, kwhDelivered: 0, cost: 0, reason: '' } }
const finish = (s, b, status, rate, reason = '') => { const end = Date.now(), got = status === 'Completed' ? s.kwhRequested : progress(s, end); return { ...s, status, endedAt: end, kwhDelivered: got, reason, cost: b.coverage === 'plan' || status === 'Failed' ? 0 : status === 'Completed' ? b.amount : Math.round(got * rate) } }
// Subscriptions: one per customer with a plan. Usage is worked out from their plan-covered bookings.
const dIso = (off) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toISOString().slice(0, 10) }
const subsFrom = (cs) => cs.filter((c) => c.plan).map((c) => { const n = [...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0), left = (n * 7) % 25 + 3; return { id: 'sub-' + c.id, customerId: c.id, plan: c.plan, status: 'Active', startedAt: c.joined, periodStart: dIso(left - 30), renewsOn: dIso(left), autoRenew: true, history: [] } })
const syncCust = (p, subs) => ({ subscriptions: subs, customers: p.customers.map((c) => { const s = subs.find((x) => x.customerId === c.id && x.status === 'Active'); return { ...c, plan: s ? s.plan : null } }) })
// Payments. Card payments are simulated until a gateway is connected; bank transfers wait for admin confirmation.
const mkPay = (f) => ({ id: 'pay' + Date.now() + Math.random().toString(36).slice(2, 5), ref: 'PAY-' + String(Date.now()).slice(-7), status: 'Successful', createdAt: Date.now(), gateway: 'Manual entry', gatewayRef: '', reconciled: false, note: '', ...f })
const paymentsFrom = (bs) => bs.filter((b) => b.coverage === 'pay').map((b, i) => { const bank = i % 3 === 0, at = Math.min(Date.now() - 6e4 * (i + 1), +startOf(b) - 864e5); return { id: 'pay-' + b.id, ref: 'PAY-' + b.ref.slice(3), kind: 'Booking', bookingId: b.id, customerId: b.customerId, amount: b.amount, method: bank ? 'Bank Transfer' : 'Card', gateway: bank ? 'Bank transfer' : 'Paystack', gatewayRef: bank ? '' : 'PSK_' + b.ref.slice(3), status: 'Successful', createdAt: at, reconciled: at < Date.now() - 7 * 864e5, note: '' } })
// Wallets: a balance is the sum of a customer's wallet transactions.
export const balOf = (txs, id) => txs.filter((t) => t.customerId === id).reduce((s, t) => s + (t.direction === 'credit' ? t.amount : -t.amount), 0)
// Refunds keep a dated history. Seeded refunds are dated to their booking because no request time was recorded.
const fillRefund = (r, bs) => { const b = bs.find((x) => x.id === r.bookingId), at = r.createdAt ?? (b ? +startOf(b) : Date.now()); return { ...r, createdAt: at, history: r.history ?? [{ at, event: 'Requested' }, ...(r.status === 'Pending' ? [] : [{ at, event: r.status, note: r.note }])] } }
// Pricing. Time-based and location-based tariffs adjust the per-kWh rate, a promo code discounts the energy cost,
// and additional charges are added last. Subscribers are not charged these fees.
export const quote = (s, o) => {
  const at = o.service === 'emergency' ? new Date() : o.date && o.slot ? startOf(o) : null, hr = at ? at.getHours() + at.getMinutes() / 60 : 0
  const hit = (t) => (t.kind === 'Time-based' ? !!at && t.days.includes(at.getDay()) && (t.from === t.to || (t.from < t.to ? hr >= t.from && hr < t.to : hr >= t.from || hr < t.to)) : t.kind === 'Location-based' ? t.hubs.includes(o.hub) : false)
  let rate = s.rate; s.tariffs.filter((t) => t.active && hit(t)).forEach((t) => { rate = t.adjust === 'percent' ? rate * (1 + t.value / 100) : rate + t.value })
  rate = Math.max(0, Math.round(rate)); const energy = rate * o.kwh, lines = [{ label: `Energy (${o.kwh} kWh at ₦${rate.toLocaleString('en-NG')}/kWh)`, amount: energy }]
  let discount = 0, promo = ''; const code = (o.code || '').trim().toUpperCase()
  if (code) { const p = s.tariffs.find((t) => t.kind === 'Promotional' && t.code === code), day = new Date().toISOString().slice(0, 10)
    if (!p || !p.active) promo = 'That code is not valid.'; else if (p.start && day < p.start) promo = 'That code is not active yet.'; else if (p.end && day > p.end) promo = 'That code has expired.'; else if (o.kwh < p.minKwh) promo = `That code needs at least ${p.minKwh} kWh.`
    else { discount = p.adjust === 'percent' ? Math.round((energy * p.value) / 100) : Math.min(p.value, energy); lines.push({ label: `Promo ${code}`, amount: -discount }); promo = 'Code applied.' } }
  s.charges.filter((c) => c.active && (c.appliesTo === 'all' || c.appliesTo === o.service)).forEach((c) => lines.push({ label: c.name, amount: c.amount }))
  return { lines, rate, promo, total: Math.max(0, lines.reduce((t, l) => t + l.amount, 0)) }
}
// Notifications are recorded but not delivered until push, email and SMS services are connected.
const seedTemplates = [
  { id: 'tpl-confirmed', name: 'Booking confirmed', channel: 'SMS', subject: '', body: 'Hi {{name}}, your KleanCharge booking is confirmed. We will message you when your driver is on the way.' },
  { id: 'tpl-ontheway', name: 'Driver on the way', channel: 'Push', subject: '', body: 'Hi {{name}}, your KleanCharge driver is on the way.' },
  { id: 'tpl-payment', name: 'Payment received', channel: 'Email', subject: 'We received your payment', body: 'Hi {{name}},\n\nThank you. We have received your payment.\n\nKleanCharge' },
  { id: 'tpl-renewal', name: 'Subscription renewal reminder', channel: 'Email', subject: 'Your {{plan}} plan renews soon', body: 'Hi {{name}},\n\nYour {{plan}} plan renews soon. Open the app to review it.\n\nKleanCharge' },
]
// Customer support: tickets with a message thread. Replies are also recorded as emails (delivery simulated).
const seedCanned = [
  { id: 'cr-hello', title: 'Acknowledge a request', text: 'Hi {{name}}, thank you for contacting KleanCharge. We have your request and are looking into it.' },
  { id: 'cr-ref', title: 'Ask for booking reference', text: 'Hi {{name}}, could you please send us your booking reference so we can check this for you?' },
  { id: 'cr-refund', title: 'Refund under review', text: 'Hi {{name}}, your refund request is being reviewed. We will update you as soon as it is decided.' },
  { id: 'cr-done', title: 'Issue resolved', text: 'Hi {{name}}, we have resolved this. Please reply if anything is still wrong.' },
]
// AI settings. Insights, monitoring and recommendations are rule-based and computed from the data. No language model is connected yet.
const seedAi = { features: { support: true, chat: true, insights: true, reports: true, monitoring: true, recs: true }, name: 'KleanCharge Assistant', tone: 'Friendly', greeting: 'Hi! How can we help with your charging today?', escalate: 'refund, complaint, accident, fire, injured, angry, lawyer', largeX: 3, failCount: 3, dupMinutes: 10, bigAdjust: 50000, provider: 'Anthropic Claude' }
const seedKb = [
  { id: 'kb-book', q: 'How do I book a charge?', keywords: 'book, order, schedule, charge, how', answer: 'Choose On-Demand, pick your station, date and time, then pay. Your driver will come to you.' },
  { id: 'kb-emergency', q: 'My battery is flat and I am stranded', keywords: 'stranded, flat, emergency, battery, dead, help', answer: 'Choose Emergency, share your location and pay. We dispatch the nearest driver straight away.' },
  { id: 'kb-pay', q: 'How can I pay?', keywords: 'pay, payment, card, transfer, wallet', answer: 'You can pay by card or bank transfer. Bank transfers are confirmed once we receive them.' },
]
// Staff and departments. Each staff member keeps a dated activity log.
const seedDepartments = [{ name: 'Operations', head: '', description: 'Drivers, dispatch and field work' }, { name: 'Customer Support', head: '', description: 'Tickets, complaints and disputes' }, { name: 'Finance', head: '', description: 'Payments, refunds and reconciliation' }, { name: 'Management', head: '', description: '' }]
// Roles. The Super Administrator role is built in and always has full access. Rules are enforced once administrators have their own sign-ins.
export const SUPER_ROLE = 'role-super'
// Administrator accounts. The owner (from Settings) is always a Super Administrator. Sign-in is demo-grade: passwords live in this browser.
let GUARD = null
export const setGuard = (g) => { GUARD = g }
const withSettings = (x) => ({ ...x, monitor: { apiUrl: '', auto: false, checks: [], ...(x.monitor || {}) }, sysDismissed: x.sysDismissed || {}, secReviewed: x.secReviewed || {}, admins: x.admins || [], loginLog: x.loginLog || [], roles: (x.roles || []).some((r) => r.id === SUPER_ROLE) ? x.roles.map((r) => (r.id === SUPER_ROLE ? { ...r, permissions: allPerms() } : r)) : [{ id: SUPER_ROLE, name: 'Super Administrator', description: 'Full access to everything', system: true, permissions: allPerms() }, ...(x.roles || [])], permSettings: { newRoleView: true, refundLimit: 0, hideRestricted: true, ...(x.permSettings || {}) }, staff: x.staff || [], departments: x.departments || seedDepartments, ai: { ...seedAi, ...(x.ai || {}), features: { ...seedAi.features, ...(x.ai?.features || {}) } }, kb: x.kb || seedKb, aiReviewed: x.aiReviewed || {}, disputes: x.disputes || [], tickets: x.tickets || [], ticketCategories: x.ticketCategories || ['Booking', 'Payment', 'Charging session', 'Subscription', 'Account', 'Other'], cannedResponses: x.cannedResponses || seedCanned, agents: x.agents || [], notifications: x.notifications || [], templates: x.templates || seedTemplates, tariffs: x.tariffs || [], charges: x.charges || [{ id: 'ch-service', name: 'Service fee', amount: FEE, appliesTo: 'all', active: true }, { id: 'ch-emergency', name: 'Emergency priority fee', amount: x.emergencyFee ?? EMERGENCY_FEE, appliesTo: 'emergency', active: true }], refunds: (x.refunds || []).map((r) => fillRefund(r, x.bookings || [])), walletTx: x.walletTx || [], payments: x.payments || paymentsFrom(x.bookings || []), paymentMethods: x.paymentMethods || [{ name: 'Card', enabled: true }, { name: 'Bank Transfer', enabled: true }, { name: 'Wallet', enabled: false }], gateway: x.gateway || { default: 'Paystack', Paystack: { enabled: true, mode: 'Test' }, Flutterwave: { enabled: false, mode: 'Test' } }, subscriptions: x.subscriptions || subsFrom(x.customers || []), incidents: x.incidents || [], drivers: (x.drivers || []).map((d) => ({ ...d, status: d.status ?? 'Active', verified: d.verified ?? true })), sessions: x.sessions || sessionsFrom(x.bookings || [], x.chargers || chargersFrom((x.hubs || []).map(fillHub)), (x.hubs || []).map(fillHub)), chargers: x.chargers || chargersFrom((x.hubs || []).map(fillHub)), hubs: (x.hubs || []).map(fillHub), vehicles: x.vehicles || vehiclesFrom(x.bookings), vehicleCategories: x.vehicleCategories || DEFAULT_CATEGORIES, customers: (x.customers || []).map((c) => ({ ...c, verified: c.verified ?? !guestOrSeedUnverified(c) })), audit: (x.audit || []).map((a) => (a.msg === OLD_MSG ? { ...a, msg: 'Admin console set up' } : a)), settings: { ...DEFAULT_SETTINGS, ...x.settings, notify: { ...DEFAULT_SETTINGS.notify, ...(x.settings && x.settings.notify) } } })

export function AdminProvider({ children }) {
  const [s, set] = useState(() => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) return withSettings(x) } catch {} return withSettings({ ...seed(), authed: false }) })
  useEffect(() => { installErrorLog() }, [])
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem('kc-announcements', JSON.stringify(s.announcements.filter((a) => a.published))) } catch {}
  }, [s])
  const up = (fn, msg) => { if (GUARD && !GUARD.write) { window.dispatchEvent(new Event('kc-denied')); return } set((p) => { const n = { ...p, ...fn(p) }; return msg ? { ...n, audit: [{ t: Date.now(), msg, by: GUARD?.actor || '' }, ...p.audit].slice(0, 500) } : n }) }
  const meId = s.authed ? s.adminId || 'owner' : ''
  const me = meId === 'owner' ? { id: 'owner', name: s.settings.name, email: s.settings.email, roleId: SUPER_ROLE, owner: true } : s.admins.find((x) => x.id === meId && x.status === 'Active')
  const perms = (me && s.roles.find((r) => r.id === me.roleId)?.permissions) || {}
  const mapB = (id, f) => (p) => ({ bookings: p.bookings.map((b) => (b.id === id ? { ...b, ...f(b) } : b)) })
  const cust = (p, id) => p.customers.find((c) => c.id === id)?.name
  const api = {
    ...s,
    me, perms, can: (m, a = 'view') => !!perms[m]?.includes(a), canWrite: (m) => ['create', 'edit', 'delete', 'approve'].some((a) => perms[m]?.includes(a)),
    login: (e, pw) => {
      const em = e.trim().toLowerCase(), t = Date.now(); let who = null, why = 'Wrong email or password'
      if (em === s.settings.email.toLowerCase() && pw === s.settings.password) who = { id: 'owner', name: s.settings.name }
      else { const a = s.admins.find((x) => x.email.toLowerCase() === em && x.password === pw); if (a) { if (a.status === 'Active') who = { id: a.id, name: a.name }; else why = 'Account suspended' } }
      set((p) => ({ ...p, ...(who ? { authed: true, adminId: who.id, admins: p.admins.map((x) => (x.id === who.id ? { ...x, lastLogin: t, logins: (x.logins || 0) + 1 } : x)) } : {}), loginLog: [{ at: t, email: em, ok: !!who, adminId: who?.id || '', name: who?.name || '', reason: who ? '' : why }, ...(p.loginLog || [])].slice(0, 300) }))
      return !!who
    },
    logout: () => set((p) => ({ ...p, authed: false, adminId: '' })),
    addAdmin: (a) => up((p) => { const at = Date.now(); return { admins: [{ id: 'ad' + at, status: 'Active', createdAt: at, lastLogin: null, logins: 0, ...a, activity: [{ at, event: 'Account created', note: p.roles.find((r) => r.id === a.roleId)?.name }] }, ...p.admins] } }, 'Administrator added'),
    updateAdmin: (id, patch, event, note = '') => up((p) => ({ admins: p.admins.map((x) => (x.id === id ? { ...x, ...patch, activity: event ? [...x.activity, { at: Date.now(), event, note }] : x.activity } : x)) }), event ? 'Administrator: ' + event.toLowerCase() : undefined),
    // one-time order: no account or subscription needed
    addOrder: (o) => {
      const t = Date.now(), customerId = 'g' + t
      const booking = { id: 'o' + t, ref: 'KC-' + String(t).slice(-6), customerId, vehicle: `${o.vehicle} · ${o.plate}`, hub: o.hub, address: o.address, date: o.date, slot: o.slot, kwh: o.kwh, amount: o.amount, method: o.method, service: o.service, coverage: 'pay', status: 'Confirmed', driverId: null }
      const guest = { id: customerId, name: o.name, email: o.email, phone: o.phone, type: 'Guest', category: '', plan: null, joined: new Date().toISOString().slice(0, 10), status: 'Active' }
      const veh = { id: 'v' + t, model: o.vehicle, plate: o.plate, category: guessCat(o.vehicle), ownerId: customerId }
      const card = o.method === 'Card'
      const pay = mkPay({ kind: 'Booking', bookingId: booking.id, customerId, amount: o.amount, method: o.method, status: card ? 'Successful' : 'Pending', gateway: card ? s.gateway.default : 'Bank transfer', gatewayRef: card ? 'SIM_' + booking.ref.slice(3) : '' })
      up((p) => ({ bookings: [booking, ...p.bookings], customers: [...p.customers, guest], vehicles: [...p.vehicles, veh], payments: [pay, ...p.payments] }), `One-time order ${booking.ref} paid`)
      return booking
    },
    reset: () => set((p) => withSettings({ ...seed(), authed: true, settings: p.settings })),
    setSettings: (patch, msg) => up((p) => ({ settings: { ...p.settings, ...patch } }), msg),
    assign: (id, driverId) => up((p) => mapB(id, (b) => ({ driverId: driverId || null, status: driverId ? (b.status === 'Confirmed' ? 'Assigned' : b.status) : b.status === 'Assigned' ? 'Confirmed' : b.status }))(p), driverId ? 'Driver assigned to booking' : 'Driver unassigned'),
    advance: (id) => up((p) => {
      const b = p.bookings.find((x) => x.id === id), next = STAGES[Math.min(STAGES.indexOf(b.status) + 1, 4)]
      const sessions = next === 'In Service' ? [newSession(p, b), ...p.sessions] : next === 'Completed' ? p.sessions.map((s) => (s.bookingId === id && s.status === 'Active' ? finish(s, b, 'Completed', p.rate) : s)) : p.sessions
      return { ...mapB(id, () => ({ status: next }))(p), sessions }
    }, 'Booking status advanced'),
    // interrupted or failed sessions send the booking back to the driver to resume
    endSession: (id, status, reason) => up((p) => { const s = p.sessions.find((x) => x.id === id), b = p.bookings.find((x) => x.id === s.bookingId); return { ...mapB(b.id, () => ({ status: 'Assigned' }))(p), sessions: p.sessions.map((x) => (x.id === id ? finish(x, b, status, p.rate, reason) : x)) } }, 'Charging session ' + status.toLowerCase()),
    cancel: (id, reason) => up((p) => {
      const b = p.bookings.find((x) => x.id === id)
      const rf = b.coverage === 'pay' ? [{ id: 'r' + Date.now(), bookingId: id, customerId: b.customerId, amount: b.amount, bank: '', acct: '', holder: '', reason, status: 'Pending', note: 'Awaiting customer bank details', createdAt: Date.now(), history: [{ at: Date.now(), event: 'Requested' }] }, ...p.refunds] : p.refunds
      return { ...mapB(id, () => ({ status: 'Cancelled', driverId: null }))(p), refunds: rf }
    }, 'Booking cancelled by admin'),
    decide: (id, status, note = '', event = status) => up((p) => ({ refunds: p.refunds.map((r) => (r.id === id ? { ...r, status, note, history: [...r.history, { at: Date.now(), event, note }] } : r)) }), `Refund ${event.toLowerCase()}`),
    saveRefundBank: (id, bank, acct, holder) => up((p) => ({ refunds: p.refunds.map((r) => (r.id === id ? { ...r, bank, acct, holder } : r)) }), 'Refund bank details saved'),
    processRefund: (id, method, ref = '') => up((p) => {
      const r = p.refunds.find((x) => x.id === id), t = Date.now(), done = { ...r, status: 'Processed', method, processedRef: ref || 'RFD-' + String(t).slice(-6), history: [...r.history, { at: t, event: 'Processed', note: method === 'Wallet' ? 'Credited to wallet' : 'Paid to bank account' }] }
      const out = { refunds: p.refunds.map((x) => (x.id === id ? done : x)) }
      if (method === 'Wallet') out.walletTx = [{ id: 'wt' + t, ref: 'WLT-' + String(t).slice(-7), createdAt: t, customerId: r.customerId, kind: 'Refund', direction: 'credit', amount: r.amount, reason: 'Refund to wallet', note: p.bookings.find((b) => b.id === r.bookingId)?.ref || '', balanceAfter: balOf(p.walletTx, r.customerId) + r.amount }, ...p.walletTx]
      return out
    }, 'Refund processed'),
    toggleDriver: (id) => up((p) => ({ drivers: p.drivers.map((d) => (d.id === id ? { ...d, offDuty: !d.offDuty } : d)) }), 'Driver availability changed'),
    toggleCustomer: (id) => up((p) => ({ customers: p.customers.map((c) => (c.id === id ? { ...c, status: c.status === 'Active' ? 'Suspended' : 'Active' } : c)) }), 'Customer status changed'),
    setVerified: (id, verified) => up((p) => ({ customers: p.customers.map((c) => (c.id === id ? { ...c, verified } : c)) }), verified ? 'Customer verified' : 'Customer verification revoked'),
    suspend: (id, reason) => up((p) => ({ customers: p.customers.map((c) => (c.id === id ? { ...c, status: 'Suspended', suspendReason: reason, suspendedOn: Date.now() } : c)) }), 'Customer suspended'),
    reactivate: (id) => up((p) => ({ customers: p.customers.map((c) => (c.id === id ? { ...c, status: 'Active', suspendReason: '' } : c)) }), 'Customer reactivated'),
    addVehicle: (v) => up((p) => ({ vehicles: [{ ...v, id: 'v' + Date.now() }, ...p.vehicles] }), 'Vehicle added'),
    updateVehicle: (id, patch, msg = 'Vehicle updated') => up((p) => ({ vehicles: p.vehicles.map((v) => (v.id === id ? { ...v, ...patch } : v)) }), msg),
    removeVehicle: (id) => up((p) => ({ vehicles: p.vehicles.filter((v) => v.id !== id) }), 'Vehicle removed'),
    addCategory: (n) => up((p) => ({ vehicleCategories: [...p.vehicleCategories, n] }), 'Vehicle category added'),
    removeCategory: (n) => up((p) => ({ vehicleCategories: p.vehicleCategories.filter((c) => c !== n) }), 'Vehicle category removed'),
    addHub: (h) => up((p) => { const hub = fillHub({ ...h, id: 'h' + Date.now(), active: true, status: 'Operational' }); return { hubs: [...p.hubs, hub], chargers: [...p.chargers, ...chargersFrom([hub])] } }, 'Charging station added'),
    logMaintenance: (id, note) => up((p) => ({ hubs: p.hubs.map((h) => (h.id === id ? { ...h, status: 'Maintenance', maintenance: [{ id: 'm' + Date.now(), date: new Date().toISOString().slice(0, 10), note, done: false }, ...h.maintenance] } : h)) }), 'Station maintenance logged'),
    closeMaintenance: (id, mid) => up((p) => ({ hubs: p.hubs.map((h) => { if (h.id !== id) return h; const m = h.maintenance.map((x) => (x.id === mid ? { ...x, done: true } : x)); return { ...h, maintenance: m, status: m.some((x) => !x.done) ? h.status : 'Operational' } }) }), 'Station maintenance completed'),
    addCharger: (c) => up((p) => withCap(p, [...p.chargers, { ...c, id: 'c' + Date.now(), status: 'Operational', enabled: true, lastSeen: Date.now(), maintenance: [] }]), 'Charging point added'),
    updateCharger: (id, patch, msg = 'Charging point updated') => up((p) => withCap(p, p.chargers.map((c) => (c.id === id ? { ...c, ...patch } : c))), msg),
    removeCharger: (id) => up((p) => withCap(p, p.chargers.filter((c) => c.id !== id)), 'Charging point removed'),
    logChargerIssue: (id, note) => up((p) => withCap(p, p.chargers.map((c) => (c.id === id ? { ...c, status: 'Maintenance', maintenance: [{ id: 'm' + Date.now(), date: new Date().toISOString().slice(0, 10), note, done: false }, ...c.maintenance] } : c))), 'Charging point maintenance logged'),
    closeChargerIssue: (id, mid) => up((p) => withCap(p, p.chargers.map((c) => { if (c.id !== id) return c; const m = c.maintenance.map((x) => (x.id === mid ? { ...x, done: true } : x)); return { ...c, maintenance: m, status: m.some((x) => !x.done) ? c.status : 'Operational' } })), 'Charging point maintenance completed'),
    pingChargers: (ids) => up((p) => ({ chargers: p.chargers.map((c) => (ids.includes(c.id) ? { ...c, lastSeen: Date.now() } : c)) })),
    reschedule: (id, date, slot) => up(mapB(id, (b) => ({ date, slot, reschedules: [...(b.reschedules || []), { date: b.date, slot: b.slot }] })), 'Booking rescheduled'),
    addDriver: (d) => up((p) => ({ drivers: [{ ...d, id: 'd' + Date.now(), offDuty: false, status: 'Active', verified: false }, ...p.drivers] }), 'Driver added'),
    updateDriver: (id, patch, msg = 'Driver updated') => up((p) => ({ drivers: p.drivers.map((d) => (d.id === id ? { ...d, ...patch } : d)) }), msg),
    addIncident: (i) => up((p) => ({ incidents: [{ ...i, id: 'i' + Date.now(), t: Date.now(), status: 'Open', notes: [] }, ...p.incidents] }), 'Incident reported'),
    updateIncident: (id, status) => up((p) => ({ incidents: p.incidents.map((i) => (i.id === id ? { ...i, status, resolvedAt: status === 'Resolved' ? Date.now() : null } : i)) }), 'Incident marked ' + status.toLowerCase()),
    addIncidentNote: (id, msg) => up((p) => ({ incidents: p.incidents.map((i) => (i.id === id ? { ...i, notes: [{ t: Date.now(), msg }, ...i.notes] } : i)) })),
    createPlan: (pl) => up((p) => ({ plans: [...p.plans, { ...pl, active: true }] }), `Plan ${pl.name} created`),
    addSubscription: (customerId, plan) => up((p) => ({ subscriptions: [{ id: 'sub' + Date.now(), customerId, plan, status: 'Pending', startedAt: null, periodStart: null, renewsOn: null, autoRenew: true, history: [] }, ...p.subscriptions] }), 'Subscription created'),
    activateSubscription: (id) => up((p) => { const s = p.subscriptions.find((x) => x.id === id), amt = p.plans.find((x) => x.name === s.plan)?.price || 0; return { ...syncCust(p, p.subscriptions.map((s) => (s.id === id ? { ...s, status: 'Active', startedAt: dIso(0), periodStart: dIso(0), renewsOn: dIso(30) } : s))), payments: amt ? [mkPay({ kind: 'Subscription', subId: id, customerId: s.customerId, amount: amt, method: 'Bank Transfer' }), ...p.payments] : p.payments } }, 'Subscription activated'),
    renewSubscription: (id) => up((p) => { const s = p.subscriptions.find((x) => x.id === id), amt = p.plans.find((x) => x.name === s.plan)?.price || 0; return { ...syncCust(p, p.subscriptions.map((s) => (s.id === id ? { ...s, status: 'Active', periodStart: dIso(0), renewsOn: dIso(30), history: [{ type: 'Renewal', from: s.plan, to: s.plan, at: Date.now() }, ...s.history] } : s))), payments: amt ? [mkPay({ kind: 'Subscription', subId: id, customerId: s.customerId, amount: amt, method: 'Bank Transfer' }), ...p.payments] : p.payments } }, 'Subscription renewed'),
    changeSubPlan: (id, to) => up((p) => { const kw = (n) => p.plans.find((x) => x.name === n)?.kwh || 0; return syncCust(p, p.subscriptions.map((s) => (s.id === id ? { ...s, plan: to, history: [{ type: kw(to) > kw(s.plan) ? 'Upgrade' : 'Downgrade', from: s.plan, to, at: Date.now() }, ...s.history] } : s))) }, 'Subscription plan changed'),
    cancelSubscription: (id, reason) => up((p) => syncCust(p, p.subscriptions.map((s) => (s.id === id ? { ...s, status: 'Expired', endReason: reason } : s))), 'Subscription ended'),
    setAutoRenew: (id, v) => up((p) => ({ subscriptions: p.subscriptions.map((s) => (s.id === id ? { ...s, autoRenew: v } : s)) })),
    setPaymentStatus: (id, status, note = '') => up((p) => ({ payments: p.payments.map((x) => (x.id === id ? { ...x, status, note, reconciled: status === 'Successful' ? x.reconciled : false } : x)) }), 'Payment marked ' + status.toLowerCase()),
    reconcilePayments: (ids, v = true) => up((p) => ({ payments: p.payments.map((x) => (ids.includes(x.id) ? { ...x, reconciled: v } : x)) }), v ? 'Payments reconciled' : 'Payments un-reconciled'),
    setPayMethod: (name, enabled) => up((p) => ({ paymentMethods: p.paymentMethods.map((m) => (m.name === name ? { ...m, enabled } : m)) }), `${name} payments ${enabled ? 'enabled' : 'disabled'}`),
    setGateway: (patch) => up((p) => ({ gateway: { ...p.gateway, ...patch } }), 'Payment gateway settings changed'),
    walletEntry: (e) => up((p) => {
      const bal = balOf(p.walletTx, e.customerId), after = bal + (e.direction === 'credit' ? e.amount : -e.amount)
      if (!(e.amount > 0) || after < 0) return {}
      const tx = { id: 'wt' + Date.now(), ref: 'WLT-' + String(Date.now()).slice(-7), createdAt: Date.now(), balanceAfter: after, ...e }
      const out = { walletTx: [tx, ...p.walletTx] }
      if (e.kind === 'Funding') out.payments = [mkPay({ kind: 'Wallet funding', customerId: e.customerId, amount: e.amount, method: e.method, gateway: e.method === 'Card' ? p.gateway.default : e.method === 'Cash' ? 'Cash' : 'Bank transfer' }), ...p.payments]
      return out
    }, `Wallet ${e.kind.toLowerCase()} recorded`),
    assignees: [...new Set([...s.agents, ...s.staff.filter((x) => x.status === 'Active').map((x) => x.name)])],
    quote: (o) => quote(s, o),
    saveTariff: (t) => up((p) => ({ tariffs: t.id ? p.tariffs.map((x) => (x.id === t.id ? t : x)) : [{ ...t, id: 't' + Date.now() }, ...p.tariffs] }), `Tariff ${t.name} saved`),
    setTariffActive: (id, active) => up((p) => ({ tariffs: p.tariffs.map((x) => (x.id === id ? { ...x, active } : x)) }), active ? 'Tariff switched on' : 'Tariff switched off'),
    deleteTariff: (id) => up((p) => ({ tariffs: p.tariffs.filter((x) => x.id !== id) }), 'Tariff deleted'),
    saveCharge: (c) => up((p) => ({ charges: c.id ? p.charges.map((x) => (x.id === c.id ? c : x)) : [...p.charges, { ...c, id: 'ch' + Date.now() }] }), `Charge ${c.name} saved`),
    setChargeActive: (id, active) => up((p) => ({ charges: p.charges.map((x) => (x.id === id ? { ...x, active } : x)) }), active ? 'Charge switched on' : 'Charge switched off'),
    deleteCharge: (id) => up((p) => ({ charges: p.charges.filter((x) => x.id !== id) }), 'Charge deleted'),
    sendNotification: (n) => up((p) => ({ notifications: [{ ...n, id: 'n' + Date.now(), createdAt: Date.now() }, ...p.notifications] }), `${n.channel} notification sent to ${n.recipientIds.length}`),
    saveTemplate: (t) => up((p) => ({ templates: t.id ? p.templates.map((x) => (x.id === t.id ? t : x)) : [...p.templates, { ...t, id: 'tpl' + Date.now() }] }), `Template ${t.name} saved`),
    deleteTemplate: (id) => up((p) => ({ templates: p.templates.filter((x) => x.id !== id) }), 'Template deleted'),
    addTicket: (t) => up((p) => { const at = Date.now(); return { tickets: [{ id: 'tk' + at, ref: 'TKT-' + (1001 + p.tickets.length), createdAt: at, updatedAt: at, status: 'Open', assignee: '', resolvedAt: null, ...t, messages: [{ from: 'Customer', at, text: t.description }] }, ...p.tickets] } }, 'Support ticket created'),
    setTicket: (id, patch, msg) => up((p) => ({ tickets: p.tickets.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: Date.now() } : x)) }), msg),
    replyTicket: (id, text, by) => up((p) => { const at = Date.now(), t = p.tickets.find((x) => x.id === id), c = p.customers.find((x) => x.id === t.customerId)
      const out = { tickets: p.tickets.map((x) => (x.id === id ? { ...x, status: 'Pending', resolvedAt: null, updatedAt: at, messages: [...x.messages, { from: 'Support', by, at, text }] } : x)) }
      if (c?.email) out.notifications = [{ id: 'n' + at, createdAt: at, channel: 'Email', audience: 'One customer', subject: 'Re: ' + t.subject, body: text, recipientIds: [c.id], skipped: 0, templateId: '' }, ...p.notifications]
      return out }, 'Support reply sent'),
    customerReply: (id, text) => up((p) => ({ tickets: p.tickets.map((x) => (x.id === id ? { ...x, status: 'Open', resolvedAt: null, updatedAt: Date.now(), messages: [...x.messages, { from: 'Customer', at: Date.now(), text }] } : x)) }), 'Customer reply logged'),
    saveCanned: (r) => up((p) => ({ cannedResponses: r.id ? p.cannedResponses.map((x) => (x.id === r.id ? r : x)) : [...p.cannedResponses, { ...r, id: 'cr' + Date.now() }] }), 'Support response saved'),
    deleteCanned: (id) => up((p) => ({ cannedResponses: p.cannedResponses.filter((x) => x.id !== id) }), 'Support response deleted'),
    setTicketCats: (list) => up(() => ({ ticketCategories: list }), 'Support categories changed'),
    setAgents: (list) => up(() => ({ agents: list }), 'Support agents changed'),
    addDispute: (d) => up((p) => { const at = Date.now(); return { disputes: [{ id: 'dp' + at, ref: 'DSP-' + (2001 + p.disputes.length), createdAt: at, status: 'Open', assignee: '', notes: [], outcome: '', ...d, history: [{ at, event: 'Raised', note: d.title }] }, ...p.disputes] } }, 'Dispute raised'),
    setDispute: (id, patch, event, note = '') => up((p) => ({ disputes: p.disputes.map((x) => (x.id === id ? { ...x, ...patch, history: event ? [...x.history, { at: Date.now(), event, note }] : x.history } : x)) }), event ? 'Dispute: ' + event.toLowerCase() : undefined),
    addDisputeNote: (id, text) => up((p) => ({ disputes: p.disputes.map((x) => (x.id === id ? { ...x, notes: [{ at: Date.now(), text }, ...x.notes], history: [...x.history, { at: Date.now(), event: 'Note added', note: text }] } : x)) })),
    resolveDispute: (id, r) => up((p) => {
      const d = p.disputes.find((x) => x.id === id), at = Date.now(), money = r.remedy !== 'None' && r.amount > 0, out = {}
      const did = r.remedy === 'Refund request' ? ' · refund requested' : r.remedy === 'Wallet credit' ? ' · wallet credited' : ''
      out.disputes = p.disputes.map((x) => (x.id === id ? { ...x, status: 'Resolved', outcome: r.outcome, resolution: r.note, remedy: money ? r.remedy : 'None', remedyAmount: money ? r.amount : 0, resolvedAt: at, history: [...x.history, { at, event: 'Resolved', note: `${r.outcome}${money ? did : ''}: ${r.note}` }] } : x))
      if (money && r.remedy === 'Refund request') out.refunds = [{ id: 'r' + at, bookingId: d.bookingId || '', customerId: d.customerId, amount: r.amount, bank: '', acct: '', holder: '', reason: 'Dispute ' + d.ref, status: 'Pending', note: 'Created from dispute ' + d.ref, createdAt: at, history: [{ at, event: 'Requested', note: 'From dispute ' + d.ref }] }, ...p.refunds]
      if (money && r.remedy === 'Wallet credit') out.walletTx = [{ id: 'wt' + at, ref: 'WLT-' + String(at).slice(-7), createdAt: at, customerId: d.customerId, kind: 'Adjustment', direction: 'credit', amount: r.amount, reason: 'Goodwill credit', note: 'Dispute ' + d.ref, balanceAfter: balOf(p.walletTx, d.customerId) + r.amount }, ...p.walletTx]
      return out }, 'Dispute resolved'),
    setAi: (patch, msg = 'AI settings changed') => up((p) => ({ ai: { ...p.ai, ...patch } }), msg),
    saveKb: (k) => up((p) => ({ kb: k.id ? p.kb.map((x) => (x.id === k.id ? k : x)) : [...p.kb, { ...k, id: 'kb' + Date.now() }] }), 'Assistant answer saved'),
    deleteKb: (id) => up((p) => ({ kb: p.kb.filter((x) => x.id !== id) }), 'Assistant answer deleted'),
    setAiFlag: (id, status) => up((p) => { const m = { ...p.aiReviewed }; if (status) m[id] = status; else delete m[id]; return { aiReviewed: m } }),
    addStaff: (m) => up((p) => { const at = Date.now(); return { staff: [{ id: 'st' + at, status: 'Active', createdAt: at, ...m, activity: [{ at, event: 'Added to staff', note: m.department }] }, ...p.staff] } }, 'Staff member added'),
    updateStaff: (id, patch, event, note = '') => up((p) => ({ staff: p.staff.map((x) => (x.id === id ? { ...x, ...patch, activity: event ? [...x.activity, { at: Date.now(), event, note }] : x.activity } : x)) }), event ? 'Staff: ' + event.toLowerCase() : undefined),
    saveDepartment: (d, oldName) => up((p) => ({ departments: oldName ? p.departments.map((x) => (x.name === oldName ? d : x)) : [...p.departments, d], staff: oldName && oldName !== d.name ? p.staff.map((x) => (x.department === oldName ? { ...x, department: d.name } : x)) : p.staff }), `Department ${d.name} saved`),
    deleteDepartment: (name) => up((p) => ({ departments: p.departments.filter((x) => x.name !== name) }), 'Department deleted'),
    saveRole: (r) => up((p) => ({ roles: r.id ? p.roles.map((x) => (x.id === r.id && !x.system ? { ...x, ...r } : x)) : [...p.roles, { ...r, id: 'role' + Date.now(), system: false }] }), `Role ${r.name} saved`),
    deleteRole: (id) => up((p) => ({ roles: p.roles.filter((x) => x.id !== id || x.system), staff: p.staff.map((m) => (m.roleId === id ? { ...m, roleId: '' } : m)) }), 'Role deleted'),
    setPermSettings: (patch) => up((p) => ({ permSettings: { ...p.permSettings, ...patch } }), 'Permission settings changed'),
    setSecFlag: (id, status) => up((p) => { const m = { ...p.secReviewed }; if (status) m[id] = status; else delete m[id]; return { secReviewed: m } }),
    setMonitor: (patch, msg = 'Monitoring settings changed') => up((p) => ({ monitor: { ...p.monitor, ...patch } }), msg),
    addApiCheck: (c) => set((p) => ({ ...p, monitor: { ...p.monitor, checks: [c, ...p.monitor.checks].slice(0, 50) } })),
    dismissSys: (id, on = true) => up((p) => { const m = { ...p.sysDismissed }; if (on) m[id] = true; else delete m[id]; return { sysDismissed: m } }),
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
