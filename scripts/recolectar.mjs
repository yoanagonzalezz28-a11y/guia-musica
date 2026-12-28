// Junta en .avance/<género>/ (fuera de Git) lo que dicen MusicBrainz, Wikipedia y Wikidata sobre las bandas de un género nuevo.
// No toca las fichas: guarda cada respuesta cruda, así se puede cortar, retomar y volver a interpretar sin preguntar de nuevo.
//   node scripts/recolectar.mjs post-rock wiki   artículos de Wikipedia e ids de Wikidata
//   node scripts/recolectar.mjs post-rock mb     integrantes y discos en MusicBrainz, a una consulta por segundo
// La lista sale de .avance/<género>/bandas.json: [{ "id", "nombre", "wikipedia" }].
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './datos.mjs';

const [genero, ...pasos] = process.argv.slice(2);
const DIR = path.join(RAIZ, '.avance', genero || '');
if (!genero || !pasos.length || !fs.existsSync(path.join(DIR, 'bandas.json'))) { console.error('Uso: node scripts/recolectar.mjs <género> wiki|mb (con .avance/<género>/bandas.json)'); process.exit(1); }
const CABECERAS = { 'User-Agent': 'consulta-de-discos/1.0', Accept: 'application/json' };
const pausa = ms => new Promise(r => setTimeout(r, ms));
const leer = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const bandas = leer(path.join(DIR, 'bandas.json'));
for (const d of ['mb', 'wiki']) fs.mkdirSync(path.join(DIR, d), { recursive: true });

// Devuelve lo guardado o lo pide y lo guarda. null queda guardado también: "no existe" es una respuesta.
async function guardado(archivo, pedir) {
  const f = path.join(DIR, archivo);
  if (fs.existsSync(f)) return leer(f);
  const datos = await pedir();
  fs.writeFileSync(f, JSON.stringify(datos));
  return datos;
}

let ultima = 0, ocupado = 0;
async function mb(ruta) {
  for (let i = 0; i < 200; i++) {
    await pausa(Math.max(0, ultima + 1100 - Date.now()));
    ultima = Date.now();
    try {
      const r = await fetch(`https://musicbrainz.org/ws/2/${ruta}&fmt=json`, { headers: CABECERAS, signal: AbortSignal.timeout(30000) });
      ultima = Date.now();
      if (r.ok) return await r.json();
      if (r.status === 404 || r.status === 400) return null;
    } catch { /* se reintenta */ }
    ocupado++;
    await pausa(Math.min(15000, 1000 + i * 1000)); // ocupado: cada vez se espera un poco más
  }
  throw new Error(`MusicBrainz no respondió: ${ruta}`);
}

async function pasoMb() {
  const wd = fs.existsSync(path.join(DIR, 'wikidata.json')) ? leer(path.join(DIR, 'wikidata.json')) : {};
  for (const b of bandas) {
    let mbid = b.musicbrainz || wd[b.id]?.musicbrainz;
    if (!mbid) {
      const r = await guardado(`mb/buscar-${b.id}.json`, () => mb(`artist?limit=8&query=${encodeURIComponent(`artist:"${b.nombre}"`)}`));
      const iguales = (r?.artists || []).filter(a => a.name.toLowerCase() === b.nombre.toLowerCase());
      if (iguales.length !== 1) { console.log(`DUDOSO ${b.id}: ${(r?.artists || []).slice(0, 5).map(a => `${a.id} ${a.name} (${a.disambiguation || a.area?.name || '?'})`).join(' | ')}`); continue; }
      mbid = iguales[0].id;
    }
    await guardado(`mb/artista-${b.id}.json`, () => mb(`artist/${mbid}?inc=artist-rels+url-rels`));
    const rg = await guardado(`mb/grupos-${b.id}.json`, () => mb(`release-group?artist=${mbid}&limit=100&release-group-status=website-default`));
    const elegidos = (rg?.['release-groups'] || []).filter(x => ['Album', 'EP'].includes(x['primary-type']) && !(x['secondary-types'] || []).some(t => /Live|Remix|DJ-mix|Demo|Interview|Audiobook|Compilation/.test(t)));
    for (const x of elegidos) await guardado(`mb/disco-${x.id}.json`, () => mb(`release?release-group=${x.id}&inc=recordings+media+labels+artist-credits+artist-rels+place-rels+url-rels+recording-level-rels&limit=50`));
    console.log(`${b.id}: ${elegidos.length} discos (${ocupado} reintentos hasta acá)`);
  }
}

async function json(url) {
  for (let i = 1; ; i++) {
    const r = await fetch(url, { headers: CABECERAS, signal: AbortSignal.timeout(20000) });
    if (r.ok) return r.json();
    if (r.status !== 429 || i > 5) throw new Error(`${r.status} ${url}`);
    await pausa((Number(r.headers.get('retry-after')) || 5 * i) * 1000); // Wikipedia frena las ráfagas
  }
}
async function pasoWiki() {
  const con = bandas.filter(b => b.wikipedia), wd = {};
  for (let i = 0; i < con.length; i += 50) {
    const r = await json(`https://www.wikidata.org/w/api.php?action=wbgetentities&sites=enwiki&titles=${encodeURIComponent(con.slice(i, i + 50).map(b => b.wikipedia).join('|'))}&props=claims|sitelinks|labels&languages=en&sitefilter=enwiki&format=json`);
    for (const [q, e] of Object.entries(r.entities || {})) {
      const b = con.find(x => x.wikipedia === e.sitelinks?.enwiki?.title);
      const v = p => e.claims?.[p]?.map(c => c.mainsnak?.datavalue?.value).filter(Boolean) || [];
      if (b) wd[b.id] = { wikidata: q, musicbrainz: v('P434')[0], spotify: v('P1902')[0] };
    }
  }
  fs.writeFileSync(path.join(DIR, 'wikidata.json'), JSON.stringify(wd, null, 1));
  for (const b of con) {
    if (!wd[b.id]) console.log(`Sin artículo o con redirección: ${b.id} (${b.wikipedia})`);
    await guardado(`wiki/${b.id}.json`, async () => { await pausa(2500); return Object.values((await json(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(b.wikipedia)}`)).query.pages)[0]; });
  }
  console.log(`${Object.keys(wd).length} de ${bandas.length} con Wikidata; sin id de MusicBrainz: ${con.filter(b => !wd[b.id]?.musicbrainz).map(b => b.id).join(', ') || 'ninguna'}`);
}

for (const p of pasos) await { mb: pasoMb, wiki: pasoWiki }[p]();
