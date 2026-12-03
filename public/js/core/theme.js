// Thème : Auto (suit le téléphone), Clair ou Sombre. Le choix est mémorisé sur cet appareil.
import { $, $$ } from './utils.js';
import { ico } from '../components/ui.js';

const THEME_KEY = 'theme';
const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
export const getPref = () => { try { return localStorage.getItem(THEME_KEY) || 'auto' } catch { return 'auto' } };
export function applyTheme() {
  const p = getPref(), d = p === 'dark' || (p === 'auto' && !!mq?.matches);
  document.documentElement.classList.toggle('dark', d);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', d ? '#0b1220' : '#0b1a30');
  $$('[data-theme-set]').forEach(b => { b.classList.toggle('on', b.dataset.themeSet === p); b.setAttribute('aria-pressed', b.dataset.themeSet === p) });
  const t = $('#thm'); if (t) { t.innerHTML = ico(d ? 'sun' : 'moon'); t.setAttribute('aria-label', d ? 'Passer en mode clair' : 'Passer en mode sombre'); t.title = d ? 'Mode clair' : 'Mode sombre' }
}
export function setTheme(p) { try { localStorage.setItem(THEME_KEY, p) } catch { } applyTheme() }
export function initTheme() {
  mq?.addEventListener?.('change', applyTheme);
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-theme-set]'); if (b) return setTheme(b.dataset.themeSet);
    if (ev.target.closest('#thm')) setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
  });
  applyTheme();
}
