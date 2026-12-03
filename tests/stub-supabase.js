// Fausse base Supabase pour les tests : enregistre chaque envoi dans window.__log (voir tests/README.md)
const log = (window.__log = window.__log || []);
const U = { id: 'u1', email: 'vendeur@test.cg' };
const mk = (table, result) => { const p = new Proxy(function () {}, { get: (t, k) => {
  if (k === 'then') return res => res(result.list ?? { data: [], error: null, count: 0 });
  if (k === 'maybeSingle') return () => Promise.resolve(result.one ?? { data: null, error: null });
  if (k === 'single') return () => Promise.resolve(result.single ?? { data: { id: 1 }, error: null });
  if (k === 'select') return () => p;
  if (k === 'insert') return payload => { log.push([table, 'insert', payload]); const bad = window.__old && table === 'vehicles' && ('options' in payload || 'specs' in payload || 'country' in payload); return mk(table, { single: bad ? { data: null, error: { message: "Could not find the 'options' column of 'vehicles' in the schema cache", code: 'PGRST204' } } : { data: { id: 'v1' }, error: null }, list: { data: null, error: null } }) };
  return () => p }, apply: () => p }); return p };
export function createClient() { return {
  auth: { getSession: async () => ({ data: { session: { user: U } } }), onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } } }, signOut: async () => ({}) },
  from: t => t === 'profiles' ? mk(t, { one: { data: { id: 'u1', role: 'vendeur', full_name: 'Garage Test' }, error: null } }) : t === 'brands' ? mk(t, { list: { data: [{ id: 5, name: 'Toyota' }, { id: 9, name: 'Yamaha' }], error: null } }) : t === 'categories' ? mk(t, { single: { data: { id: 1 }, error: null } }) : mk(t, {}),
  storage: { from: () => ({ getPublicUrl: p => ({ data: { publicUrl: p } }), upload: async (path) => { log.push(['storage', 'upload', path]); return { error: null } } }) },
  channel: () => ({ on() { return this }, subscribe() { return this } }), removeChannel() {}, rpc: async () => ({}) } }
