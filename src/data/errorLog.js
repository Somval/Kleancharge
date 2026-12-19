// Records errors that happen in this browser so they can be reviewed under System monitoring.
const KEY = 'kc-errors'
export const readErrors = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export const clearErrors = () => { try { localStorage.removeItem(KEY) } catch {} }
export const recordError = (msg, src = '', stack = '') => {
  try {
    if (!msg || /ResizeObserver/.test(msg)) return
    const list = readErrors(); list.unshift({ at: Date.now(), msg: String(msg).slice(0, 300), src: String(src).slice(0, 200), stack: String(stack).split('\n').slice(0, 3).join('\n').slice(0, 400), path: window.location.pathname })
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)))
  } catch {}
}
let on = false
export const installErrorLog = () => {
  if (on || typeof window === 'undefined') return; on = true
  window.addEventListener('error', (e) => recordError(e.message, e.filename ? `${e.filename}:${e.lineno}` : '', e.error?.stack))
  window.addEventListener('unhandledrejection', (e) => recordError(e.reason?.message || String(e.reason), 'Unhandled promise', e.reason?.stack))
}
