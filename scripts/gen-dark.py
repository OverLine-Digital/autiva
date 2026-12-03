#!/usr/bin/env python3
"""Génère public/css/dark.css (mode sombre) à partir des feuilles de style claires.
Principe : chaque règle qui utilise un fond clair, une bordure claire ou un texte foncé en dur reçoit une version sombre, sous « html.dark ».
À relancer après toute modification des feuilles de style : python3 scripts/gen-dark.py"""
import re, colorsys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(n): return open(f'{ROOT}/public/css/{n}.css', encoding='utf-8').read()

def hex2rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def rgb2hex(r, g, b): return '#%02x%02x%02x' % tuple(max(0, min(255, round(x * 255))) for x in (r, g, b))
def hls(h): r, g, b = hex2rgb(h); return colorsys.rgb_to_hls(r, g, b)
def L(h): return hls(h)[1]
def conv(h, nl, ns=0.8):
    hh, l, s = hls(h)
    if s < 0.12: hh, s, ns = 215 / 360, 0.30, 1  # gris / blanc -> bleu nuit (même teinte que la palette)
    return rgb2hex(*colorsys.hls_to_rgb(hh, nl, s * ns))
def dark_bg(h): return conv(h, 0.12 + (1 - L(h)) * 0.6, 0.7)
def dark_border(h): return conv(h, 0.2 + (1 - L(h)) * 0.7, 0.6)
def light_text(h): l = L(h); return conv(h, min(0.86, 0.84 - l * 0.45), 0.75)
HEX = re.compile(r'#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])')

def strip_comments(s): return re.sub(r'/\*.*?\*/', '', s, flags=re.S)
def split_top(s, ch):
    out, cur, depth, q = [], '', 0, None
    for c in s:
        if q:
            cur += c
            if c == q: q = None
            continue
        if c in '"\'': q = c; cur += c; continue
        if c == '(': depth += 1
        if c == ')': depth -= 1
        if c == ch and depth == 0: out.append(cur); cur = ''; continue
        cur += c
    if cur.strip(): out.append(cur)
    return out
def parse(css):
    nodes, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        head = css[i:j].strip(); depth, k = 1, j + 1
        while k < n and depth:
            depth += (css[k] == '{') - (css[k] == '}'); k += 1
        body = css[j + 1:k - 1]
        if head.startswith('@media') or head.startswith('@supports'): nodes.append(('at', head, parse(body)))
        elif head.startswith('@'): pass
        else: nodes.append(('rule', head, body))
        i = k
    return nodes

def override(body):
    decls = [d for d in split_top(body, ';') if ':' in d]
    out, bg_changed, has_bg, color_hex = [], False, False, None
    for d in decls:
        p, v = d.split(':', 1); p, v = p.strip().lower(), v.strip()
        if p in ('background', 'background-color'):
            has_bg = True
            hexes = [h for h in HEX.findall(v) if L(h) > 0.72]
            if hexes:
                nv = HEX.sub(lambda m: dark_bg(m.group(0)) if L(m.group(0)) > 0.72 else m.group(0), v)
                out.append(f'{p}:{nv}'); bg_changed = True
        elif p == 'border' or p.startswith('border-') or p == 'outline':
            if any(L(h) > 0.72 for h in HEX.findall(v)):
                out.append(f'{p}:' + HEX.sub(lambda m: dark_border(m.group(0)) if L(m.group(0)) > 0.72 else m.group(0), v))
        elif p == 'color':
            m = HEX.fullmatch(v)
            if m and L(v) < 0.5: color_hex = v
            elif v in ('var(--navy)', 'var(--navy-2)'): color_hex = 'NAVY'
    if color_hex and (bg_changed or not has_bg): out.append('color:' + ('var(--ink)' if color_hex == 'NAVY' else light_text(color_hex)))
    return ';'.join(out)

def emit(nodes, prefix=':where(html.dark) '):
    res = []
    for t in nodes:
        if t[0] == 'rule':
            ov = override(t[2])
            if not ov: continue
            sels = []
            for s in split_top(t[1], ','):
                s = s.strip()
                if s.startswith(':root') or s.startswith('html'): continue
                sels.append(prefix + s)
            if sels: res.append(','.join(sels) + '{' + ov + '}')
        else:
            inner = emit(t[2])
            if inner: res.append(t[1] + '{' + ''.join(inner) + '}')
    return res

css = strip_comments(''.join(rd(n) for n in ('layout', 'components')))
rules = emit(parse(css))
tokens = """/* Mode sombre — GÉNÉRÉ par scripts/gen-dark.py (ne pas modifier à la main) */
html.dark{--bg:#0b1220;--card:#121c2e;--ink:#eaf0f8;--mute:#9db0c6;--line:#27384f;--blue:#7aa5ff;--ok:#34d399;--shadow:0 1px 3px rgba(0,0,0,.5),0 6px 18px rgba(0,0,0,.35);color-scheme:dark}
html.dark body{background:var(--bg);color:var(--ink)}
html.dark img,html.dark video{filter:brightness(.92)}
html.dark .ph img,html.dark .rmd img{filter:none}
"""
open(f'{ROOT}/public/css/dark.css', 'w', encoding='utf-8').write(tokens + '\n'.join(rules) + '\n')
print(len(rules), 'règles sombres générées')
