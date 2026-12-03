#!/usr/bin/env python3
"""Contrôle automatique : pages sans erreur ni vide, sans débordement, textes lisibles (clair et sombre).
Utilisation : cd public && python3 -m http.server 8000 &  puis  python3 tests/audit.py 8000
Ou sur la démo assemblée : python3 tests/audit.py file:///chemin/autoline-demo.html"""
import sys
from playwright.sync_api import sync_playwright
ARG = sys.argv[1] if len(sys.argv) > 1 else '8000'
BASE = ARG if ARG.startswith(('http', 'file')) else f'http://localhost:{ARG}/index.html'
CONTRAST = """(() => {
  const lum = c => { const [r,g,b] = c.match(/[\\d.]+/g).slice(0,3).map(Number).map(v => { v/=255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055,2.4) }); return .2126*r+.7152*g+.0722*b };
  const alpha = c => { const m = c.match(/[\\d.]+/g); return m.length > 3 ? +m[3] : 1 };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== 'none') return null; if (alpha(cs.backgroundColor) > .5) return cs.backgroundColor } return 'rgb(255,255,255)' };
  const bad = [], seen = new Set();
  document.querySelectorAll('#app *, header.top *').forEach(el => {
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cs = getComputedStyle(el), bg = bgOf(el); if (!bg) return;
    const l1 = lum(cs.color), l2 = lum(bg), cr = (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
    if (cr < 3) { const k = el.className + '|' + el.textContent.trim().slice(0,20); if (!seen.has(k)) { seen.add(k); bad.push([String(el.className || el.tagName), el.textContent.trim().slice(0,26), Math.round(cr*10)/10]) } }
  });
  return bad })()"""
ROUTES = ['#/', '#/acheter', '#/acheter?cat=moto&brand=Yamaha', '#/acheter?cat=electrique', '#/louer', '#/louer?city=*', '#/pieces', '#/p/p9', '#/services', '#/e/s1', '#/feed', '#/feed?section=acheter&type=moto', '#/v/d1', '#/v/d1?m=location', '#/v/d2', '#/v/d1hk', '#/v/d7', '#/v/d9', '#/v/d18', '#/marques', '#/comparer?a=d1&b=d5', '#/quiz', '#/reprise', '#/livraison', '#/credit', '#/connexion', '#/inscription', '#/messages', '#/image', '#/vendre', '#/video', '#/entreprise', '#/profil/cs-autiva-premium', '#/ntessa?demo=1', '#/ntessa?demo=1&tab=annonces', '#/diagnostic']
bad_total = 0
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for (w, h, cs) in [(390, 844, 'light'), (390, 844, 'dark'), (1280, 800, 'light'), (1280, 800, 'dark')]:
        m = b.new_page(viewport={'width': w, 'height': h}, color_scheme=cs); m.on('pageerror', lambda e: errs.append(e.message))
        m.goto(BASE); m.wait_for_timeout(1500); vide = []; dep = []; low = []
        for r in ROUTES:
            m.evaluate(f"location.hash='{r}'"); m.wait_for_timeout(450)
            if len(m.evaluate("document.querySelector('#app').innerText.trim()")) < 20: vide.append(r)
            if m.evaluate("document.documentElement.scrollWidth") > w + 1: dep.append(r)
            for x in m.evaluate(CONTRAST): low.append((r, x))
        print(f'{w}px {cs:5}: {len(ROUTES)} pages | vides : {vide or "aucune"} | débordements : {dep or "aucun"} | textes peu lisibles : {len(low)}')
        for r, x in low[:6]: print('     ', r, x)
        bad_total += len(vide) + len(dep) + len(low)
    print('Erreurs JavaScript :', errs or 'aucune'); b.close()
sys.exit(1 if bad_total or errs else 0)
