
const KEY = 'kc-orders'
export const readOrders = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export const pushOrder = (o) => { try { localStorage.setItem(KEY, JSON.stringify([o, ...readOrders().filter((x) => x.ref !== o.ref)])) } catch {} }
export const newRef = () => 'KC-' + Math.floor(100000 + Math.random() * 900000)
const digits = (s = '') => String(s).replace(/\D/g, '').slice(-9)
export const samePhone = (a, b) => !!digits(a) && digits(a) === digits(b)
export const payStatusFor = (method) => (method === 'Bank Transfer' ? 'Pending' : 'Paid')
