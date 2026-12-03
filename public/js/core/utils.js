// Utilitaires partagés
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = n => Number(n).toLocaleString('fr-FR') + ' FCFA';
export const toast = m => { const t = $('#ts'); t.textContent = m; t.classList.add('on'); clearTimeout(t.h); t.h = setTimeout(() => t.classList.remove('on'), 2200) };

// Fonctions à exécuter quand on quitte la page (ex. arrêter un suivi en direct)
export const leave = [];
export const runLeave = () => { leave.splice(0).forEach(f => { try { f() } catch (x) {} }) };

// Abandonne une opération trop lente (réseau faible, service indisponible)
export const tmo = (p, ms = 7000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('Délai dépassé')), ms))]);
