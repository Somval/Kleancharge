import { HUBS, SLOTS, KWH, RATE, EMERGENCY_FEE } from '../context/StoreContext.jsx'
const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export const iso = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toISOString().slice(0, 10) }
export const ACTIVE = ['Assigned', 'En Route', 'In Service']
export const slotKey = (b) => b.date + String(SLOTS.indexOf(b.slot)).padStart(2, '0')

export function seed() {
  const r = rng(11), pick = (a) => a[Math.floor(r() * a.length)]
  const first = ['Ada', 'Chinedu', 'Tolu', 'Ngozi', 'Emeka', 'Funke', 'Ibrahim', 'Kemi']
  const last = ['Okafor', 'Adeyemi', 'Balogun', 'Nwosu', 'Bello', 'Eze', 'Olawale', 'Ogunleye', 'Musa', 'Chukwu']
  const cars = ['BYD Atto 3', 'Tesla Model Y', 'Hyundai Ioniq 5', 'Kia EV6', 'MG ZS EV', 'Nissan Leaf']
  const streets = { 'KleanCharge – Lekki': ['Admiralty Way', 'Chevron Drive', 'Ikate Elegushi', 'Jakande'], 'KleanCharge – Ikeja': ['Allen Avenue', 'Opebi Road', 'Maryland', 'Oregun Road'] }
  const cats = ['Government Fleet', 'Corporate / Commercial Fleet', 'Independent Fleet Partner']
  const customers = first.map((f, i) => {
    const fleet = i % 4 === 3, n = `${f} ${pick(last)}`
    return { id: 'c' + i, name: n, email: n.toLowerCase().replace(' ', '.') + '@example.com', phone: '+234 80' + Math.floor(10000000 + r() * 89999999), type: fleet ? 'Fleet' : 'Private', category: fleet ? pick(cats) : '', plan: pick([null, 'Spark', 'Ampere', 'Ampere', 'Volt']), joined: iso(-Math.floor(20 + r() * 200)), status: 'Active' }
  })
  const drivers = ['Sunday Eze', 'Musa Danjuma', 'Bisi Alabi', 'Kelechi Obi', 'Yemi Ariyo', 'Hassan Lawal'].map((name, i) => ({ id: 'd' + i, name, phone: '+234 81' + Math.floor(10000000 + r() * 89999999), van: 'KC-VAN-0' + (i + 1), hub: HUBS[i % 2], offDuty: i === 5 }))
  const bookings = [], refunds = []; let k = 0
  for (let off = -4; off <= 2; off++) {
    const n = 1 + Math.floor(r() * 2)
    for (let j = 0; j < n; j++) {
      const c = pick(customers), hub = pick(HUBS), kwh = 20 + Math.floor(r() * 6) * 5
      const status = off < 0 ? (r() < 0.9 ? 'Completed' : 'Cancelled') : off === 0 ? pick(['Completed', 'In Service', 'En Route', 'Assigned', 'Confirmed', 'Confirmed']) : pick(['Confirmed', 'Confirmed', 'Assigned'])
      const dr = ['Assigned', 'En Route', 'In Service', 'Completed'].includes(status) ? pick(drivers.filter((d) => d.hub === hub && !d.offDuty)).id : null
      const pay = !c.plan, emg = off >= 0 && r() < 0.3
      const b = { id: 'b' + k, ref: 'KC-' + (780000 + k * 37), customerId: c.id, vehicle: `${pick(cars)} · ${pick(['DEF', 'ABC', 'KJA', 'LND'])}-${100 + Math.floor(r() * 899)}-EV`, hub, address: `${1 + Math.floor(r() * 60)} ${pick(streets[hub])}`, date: iso(off), slot: pick(SLOTS), status, driverId: dr, service: emg ? 'emergency' : 'ondemand', coverage: pay ? 'pay' : 'plan', kwh, amount: pay ? kwh * RATE + (emg ? EMERGENCY_FEE : 0) : 0 }
      bookings.push(b)
      if (status === 'Cancelled' && pay) refunds.push({ id: 'r' + refunds.length, bookingId: b.id, customerId: c.id, amount: b.amount, bank: pick(['GTBank', 'Access Bank', 'Zenith Bank', 'UBA']), acct: String(Math.floor(1e9 + r() * 9e9)), holder: c.name.toUpperCase(), reason: pick(['Change of plans', 'Booking made by mistake', 'Vehicle unavailable']), status: off >= -4 ? 'Pending' : pick(['Approved', 'Approved', 'Rejected']), note: '' })
      k++
    }
  }
  const e0 = bookings.find((b) => b.date === iso(0) && b.status === 'Confirmed') || bookings[bookings.length - 1]
  Object.assign(e0, { service: 'emergency', status: 'Confirmed', driverId: null, date: iso(0) })
  // guarantee a few actionable items
  refunds.push({ id: 'rx', bookingId: bookings[0].id, customerId: customers[1].id, amount: 45000, bank: 'GTBank', acct: '0123456789', holder: customers[1].name.toUpperCase(), reason: 'Change of plans', status: 'Pending', note: '' })
  return {
    customers, drivers, bookings, refunds,
    hubs: HUBS.map((name, i) => ({ id: 'h' + i, name, active: true, capacity: 4 })),
    plans: [{ name: 'Spark', kwh: 160, price: 0, active: true }, { name: 'Ampere', kwh: 320, price: 0, active: true }, { name: 'Volt', kwh: 400, price: 0, active: true }],
    rate: RATE, emergencyFee: EMERGENCY_FEE, kwhDefault: KWH,
    announcements: [{ id: 'a0', title: 'New Charging Station Live!', body: 'You can now charge at our new location in Iyana Iyesi, Ota.', date: iso(-2), published: true }],
    audit: [
      { t: Date.now() - 36e5, msg: 'Pricing plans and pay-per-use rate loaded' },
      { t: Date.now() - 2 * 36e5, msg: 'Lekki and Ikeja hubs set to open' },
      { t: Date.now() - 3 * 36e5, msg: 'Admin console set up' },
    ],
  }
}
