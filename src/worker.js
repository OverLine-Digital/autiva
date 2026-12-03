// Worker Cloudflare :
//  - /api/geo       : pays et ville déduits de l'adresse IP de la personne
//  - /api/identify  : reconnaissance d'un véhicule sur une photo (nécessite le secret ANTHROPIC_API_KEY)
//  - le reste       : le site (dossier public/)
const JSON_H = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: JSON_H });
const CATS = ['voiture', 'electrique', 'moto', 'autobus', 'semi-remorque', 'remorque', 'transport-voitures', 'municipal', 'none'];
const PROMPT = `Look at this photo and identify the vehicle. Answer with ONLY a JSON object, no other text:
{"category": one of ${JSON.stringify(CATS)} ("electrique" only if clearly an electric car; "none" if there is no road vehicle),
 "brand": the make in English (e.g. "Toyota") or null, "model": the model name (e.g. "Prado") or null, "color": main body color in French (e.g. "noir") or null, "confidence": number between 0 and 1}`;

export async function identify(request, env, fetchFn = fetch) {
  if (request.method !== 'POST') return out({ error: 'POST requis' }, 405);
  if (!env.ANTHROPIC_API_KEY) return out({ error: 'identification non configurée' }, 503);
  let body; try { body = await request.json() } catch { return out({ error: 'JSON invalide' }, 400) }
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body?.image || '');
  if (!m) return out({ error: 'image invalide (JPEG, PNG ou WebP)' }, 400);
  if (m[2].length > 5_500_000) return out({ error: 'image trop lourde' }, 413);
  const r = await fetchFn('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: env.IDENTIFY_MODEL || 'claude-haiku-5-5', max_tokens: 200, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } }, { type: 'text', text: PROMPT }] }] }) });
  if (!r.ok) return out({ error: 'service d\'analyse indisponible' }, 502);
  let j; try { j = await r.json() } catch { return out({ error: 'réponse illisible' }, 502) }
  const txt = (j.content || []).map(c => c.text || '').join(''), mm = /\{[\s\S]*\}/.exec(txt);
  let p; try { p = JSON.parse(mm?.[0] || '') } catch { return out({ error: 'réponse illisible' }, 502) }
  return out({ category: CATS.includes(p.category) ? p.category : 'none', brand: typeof p.brand === 'string' ? p.brand.slice(0, 40) : null, model: typeof p.model === 'string' ? p.model.slice(0, 60) : null, color: typeof p.color === 'string' ? p.color.slice(0, 30) : null, confidence: Math.max(0, Math.min(1, +p.confidence || 0)) });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/geo') { const cf = request.cf || {}; return out({ country: cf.country || null, city: cf.city || null, region: cf.region || null, lat: cf.latitude ? +cf.latitude : null, lon: cf.longitude ? +cf.longitude : null }) }
    if (url.pathname === '/api/identify') return identify(request, env);
    return env.ASSETS.fetch(request);
  }
};
