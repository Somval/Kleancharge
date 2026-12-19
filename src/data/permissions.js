// What can be controlled, and starter permission sets for new roles.
const EXTRA = { approve: ['bookings', 'payments', 'wallets', 'refunds', 'disputes'], export: ['customers', 'payments', 'transactions', 'reports', 'audit'] }
export const MODULES = [['dashboard', 'Dashboard'], ['customers', 'Customers'], ['vehicles', 'Vehicles'], ['stations', 'Stations'], ['chargers', 'Charging points'], ['bookings', 'Bookings'], ['sessions', 'Sessions'], ['drivers', 'Drivers'], ['field', 'Field operations'], ['subscriptions', 'Subscriptions'], ['payments', 'Payments'], ['wallets', 'Wallets'], ['transactions', 'Transactions'], ['refunds', 'Refunds'], ['pricing', 'Pricing'], ['notifications', 'Notifications'], ['reports', 'Reports'], ['support', 'Support'], ['disputes', 'Disputes'], ['ai', 'AI'], ['staff', 'Staff'], ['roles', 'Roles & permissions'], ['admins', 'Administrators'], ['audit', 'Audit logs'], ['monitoring', 'System monitoring'], ['settings', 'Settings']].map(([key, label]) => ({ key, label, actions: ['view', 'create', 'edit', 'delete', ...Object.keys(EXTRA).filter((a) => EXTRA[a].includes(key))] }))
export const ACTIONS = { view: 'View', create: 'Create', edit: 'Edit', delete: 'Delete', approve: 'Approve', export: 'Export' }
export const allPerms = () => Object.fromEntries(MODULES.map((m) => [m.key, m.actions]))
const set = (o, keys, acts) => keys.forEach((k) => { o[k] = acts })
const mk = (f) => { const o = {}; f(o); return o }
const SENSITIVE = ['staff', 'roles', 'admins', 'audit', 'monitoring', 'settings']
export const TEMPLATES = {
  'Blank (no access)': {},
  'Read-only viewer': mk((o) => set(o, MODULES.map((m) => m.key).filter((k) => !SENSITIVE.includes(k)), ['view'])),
  'Operations manager': mk((o) => { set(o, ['dashboard', 'customers', 'reports', 'support', 'disputes', 'refunds'], ['view']); set(o, ['vehicles', 'stations', 'chargers', 'bookings', 'sessions', 'drivers', 'field'], ['view', 'create', 'edit']) }),
  'Support agent': mk((o) => { set(o, ['dashboard', 'customers', 'bookings', 'sessions', 'refunds'], ['view']); set(o, ['support', 'disputes', 'notifications'], ['view', 'create', 'edit']) }),
  'Finance officer': mk((o) => { set(o, ['dashboard', 'customers', 'subscriptions', 'pricing'], ['view']); set(o, ['payments'], ['view', 'approve', 'export']); set(o, ['wallets'], ['view', 'create', 'approve']); set(o, ['transactions', 'reports'], ['view', 'export']); set(o, ['refunds'], ['view', 'edit', 'approve']) }),
}
