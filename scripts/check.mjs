// Vérifie la syntaxe de tous les modules JavaScript du projet
import { readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [] });
let bad = 0;
for (const f of walk('public/js')) { try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }) } catch (e) { bad++; console.error('Erreur de syntaxe :', f, String(e.stderr)) } }
if (bad) process.exit(1); console.log('Tous les modules sont valides.');
