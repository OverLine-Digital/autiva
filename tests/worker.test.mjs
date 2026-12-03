// Test du Worker sans réseau : node tests/worker.test.mjs
import worker, { identify } from '../src/worker.js';
import assert from 'node:assert/strict';
const req = (body, method = 'POST') => new Request('https://x/api/identify', { method, body: body == null ? undefined : JSON.stringify(body) });
const img = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/';
// 1. géolocalisation
const g = await worker.fetch(Object.assign(new Request('https://x/api/geo'), { cf: { country: 'CM', city: 'Douala' } }), {});
assert.deepEqual((await g.json()).country, 'CM');
// 2. refus sans clé, mauvaise méthode, image invalide
assert.equal((await identify(req({ image: img }), {})).status, 503);
assert.equal((await identify(req(null, 'GET'), { ANTHROPIC_API_KEY: 'k' })).status, 405);
assert.equal((await identify(req({ image: 'http://evil/x.jpg' }), { ANTHROPIC_API_KEY: 'k' })).status, 400);
// 3. réponse valide de l'IA (simulée)
let sent; const fake = async (u, o) => { sent = { u, o: JSON.parse(o.body), key: o.headers['x-api-key'] }; return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Voici : {"category":"voiture","brand":"Toyota","model":"Prado","color":"noir","confidence":0.93}' }] })) };
const ok = await identify(req({ image: img }), { ANTHROPIC_API_KEY: 'k' }, fake); const j = await ok.json();
assert.equal(ok.status, 200); assert.equal(j.brand, 'Toyota'); assert.equal(j.category, 'voiture'); assert.equal(sent.key, 'k'); assert.equal(sent.o.messages[0].content[0].type, 'image');
// 4. catégorie inconnue -> none ; réponse illisible -> 502 ; panne -> 502
const bad = async () => new Response(JSON.stringify({ content: [{ type: 'text', text: '{"category":"hacker","brand":123}' }] }));
assert.equal((await (await identify(req({ image: img }), { ANTHROPIC_API_KEY: 'k' }, bad)).json()).category, 'none');
assert.equal((await identify(req({ image: img }), { ANTHROPIC_API_KEY: 'k' }, async () => new Response('x'))).status, 502);
assert.equal((await identify(req({ image: img }), { ANTHROPIC_API_KEY: 'k' }, async () => new Response('', { status: 500 }))).status, 502);
console.log('Worker : 8 contrôles réussis');
