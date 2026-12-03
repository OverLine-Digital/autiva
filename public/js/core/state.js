// État global : client Supabase, utilisateur connecté, profil, favoris
import { SUPABASE_URL as U, SUPABASE_KEY as K } from '../config.js';
import { $, tmo } from './utils.js';
export let sb = null, user = null, prof = null;
export const favs = new Set();
try { const m = await tmo(import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'), 6000); sb = m.createClient(U, K) } catch (x) { console.warn('Supabase indisponible : mode démonstration', x) }

export async function session() { if (!sb) return; const { data } = await tmo(sb.auth.getSession(), 6000); user = data.session?.user ?? null; prof = null; favs.clear(); if (user) { prof = (await sb.from('profiles').select('*').eq('id', user.id).maybeSingle()).data; (await sb.from('favorites').select('vehicle_id').eq('user_id', user.id)).data?.forEach(x => favs.add(x.vehicle_id)) } $('#acc').textContent = user ? 'Mon espace' : 'Connexion'; $('#acc').href = user ? '#/espace' : '#/connexion' }
