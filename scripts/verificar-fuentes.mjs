// Compara cada disco con las fuentes externas y reporta lo que no coincide. No modifica los datos.
// Respeta el límite de MusicBrainz: una consulta por segundo.
import { cargarGenero } from './datos.mjs';

const CABECERAS = { 'User-Agent': 'banco-de-musica/0.1 (proyecto educativo)', Accept: 'application/json' };
const pausa = ms => new Promise(r => setTimeout(r, ms));
const normalizar = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/volume/g, 'vol').replace(/[^\p{L}\p{N}]/gu, '');
const coincide = (a, b) => { const x = normalizar(a), y = normalizar(b); return Boolean(x && y) && (x.includes(y) || y.includes(x)); };

async function json(url, extra = {}) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { ...CABECERAS, ...extra }, signal: AbortSignal.timeout(20000) });
      if (r.status === 429 || r.status === 503) { await pausa(4000); continue; }
      return r.ok ? await r.json() : { _estado: r.status };
    } catch { await pausa(1500); }
  }
  return { _estado: 'sin respuesta' };
}

// Otro género: npm run verificar -- --genero post-rock
const GENERO = process.argv.includes('--genero') ? process.argv[process.argv.indexOf('--genero') + 1] : 'jazz';
const g = cargarGenero(GENERO);
let problemas = 0;
let confirmados = 0;
const avisar = (d, msg) => { problemas++; console.log(`  ! ${d.id}: ${msg}`); };

// Cada servicio va por su lado, a su propio ritmo: así la espera de uno no frena a los otros.
// MusicBrainz se consulta de a 50 ids por pedido; lo que no venga en el lote se pide suelto.
async function musicbrainz() {
  const lote = new Map(), conId = g.discos.filter(d => d.ids.musicbrainz);
  for (let i = 0; i < conId.length; i += 50) {
    const r = await json(`https://musicbrainz.org/ws/2/release-group?query=${encodeURIComponent(`rgid:(${conId.slice(i, i + 50).map(d => d.ids.musicbrainz).join(' OR ')})`)}&limit=100&fmt=json`);
    for (const x of r['release-groups'] || []) lote.set(x.id, x);
    await pausa(1100);
  }
  for (const d of g.discos) {
    if (!d.ids.musicbrainz) { console.log(`  · ${d.id}: sin ficha en MusicBrainz`); continue; }
    const enLote = lote.get(d.ids.musicbrainz);
    const mb = enLote || await json(`https://musicbrainz.org/ws/2/release-group/${d.ids.musicbrainz}?fmt=json`);
    if (mb._estado) avisar(d, `MusicBrainz respondió ${mb._estado}`);
    else if (!coincide(mb.title, d.titulo) && !coincide(mb.title, d.tituloOriginal)) avisar(d, `el título en MusicBrainz es "${mb.title}"`);
    else {
      confirmados++;
      const anioMb = Number(String(mb['first-release-date']).slice(0, 4));
      const explicado = d.discrepancias.some(x => x.campo === 'edición');
      if (anioMb && anioMb !== d.edicion.anio && !explicado) avisar(d, `MusicBrainz da ${anioMb}, la ficha ${d.edicion.anio} y no hay discrepancia anotada`);
    }
    if (!enLote) await pausa(1100);
  }
}

// La clave de Discogs sale de DISCOGS_TOKEN, en .env. Va solo en este pedido y nunca se imprime.
async function discogs() {
  const clave = process.env.DISCOGS_TOKEN ? { Authorization: `Discogs token=${process.env.DISCOGS_TOKEN}` } : {};
  let bien = 0;
  for (const d of g.discos.filter(x => x.ids.discogsMaster)) {
    const dg = await json(`https://api.discogs.com/masters/${d.ids.discogsMaster}`, clave);
    // Sin credenciales, Discogs rechaza todo: se dice una vez y no se insiste.
    if (dg._estado === 401) { problemas++; console.log(`  ! Discogs pide credenciales (401): quedó sin revisar desde ${d.id}`); return; }
    if (dg._estado) avisar(d, `Discogs respondió ${dg._estado}`);
    else if (!coincide(dg.title, d.titulo) && !coincide(dg.title, d.tituloOriginal)) avisar(d, `el título en Discogs es "${dg.title}" (master ${d.ids.discogsMaster})`);
    else bien++;
    await pausa(1100);
  }
  console.log(`  · Discogs: ${bien} números confirmados`);
}

async function spotify() {
  for (const d of g.discos.filter(x => x.spotify.estado === 'verificado')) {
    const sp = await json(`https://open.spotify.com/oembed?url=${encodeURIComponent(d.spotify.url)}`);
    if (sp._estado) avisar(d, `Spotify respondió ${sp._estado}`);
    else if (!d.spotify.dentroDe && !coincide(sp.title, d.titulo) && !coincide(sp.title, d.tituloOriginal)) avisar(d, `el título en Spotify es "${sp.title}"`);
  }
  for (const m of g.musicos.filter(x => x.spotify)) {
    const sp = await json(`https://open.spotify.com/oembed?url=${encodeURIComponent(m.spotify)}`);
    if (sp._estado) avisar(m, `Spotify respondió ${sp._estado}`);
    else if (!coincide(sp.title, m.nombre)) avisar(m, `el artista en Spotify es "${sp.title}"`);
  }
}

// Los discos que van a Bandcamp: que la página exista y sea de ese disco.
async function bandcamp() {
  for (const d of g.discos.filter(x => x.spotify.estado === 'fuera' && /bandcamp\.com/.test(x.spotify.alternativas[0].url))) {
    const r = await fetch(d.spotify.alternativas[0].url, { headers: CABECERAS, signal: AbortSignal.timeout(20000) }).catch(() => null);
    const titulo = r?.ok ? (await r.text()).match(/<title>\s*([^<|]*)/)?.[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim() : null;
    if (!titulo) avisar(d, `Bandcamp respondió ${r?.status || 'sin respuesta'}`);
    else if (!coincide(titulo, d.titulo) && !coincide(titulo, d.tituloOriginal)) avisar(d, `el título en Bandcamp es "${titulo}"`);
    await pausa(700);
  }
}

await Promise.all([musicbrainz(), discogs(), spotify(), bandcamp()]);

console.log(`\n${g.discos.length} discos revisados, ${confirmados} confirmados en MusicBrainz, ${problemas} avisos.`);
process.exitCode = problemas ? 1 : 0;
