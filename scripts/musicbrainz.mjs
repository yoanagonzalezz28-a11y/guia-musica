// Trae de MusicBrainz y del Cover Art Archive lo que muestran las fichas de discos. Se puede cortar y retomar:
// el avance queda en .avance/ (fuera de Git).
//   npm run musicbrainz -- ids        busca el id de los discos que no lo tienen (una consulta por segundo)
//   npm run musicbrainz -- temas      busca la lista de temas de los discos que la llevan (una por segundo)
//   npm run musicbrainz -- portadas   averigua qué discos tienen portada y cuál es su dirección final; no baja imágenes
//   npm run musicbrainz -- aplicar    pasa a las fichas lo encontrado y escribe docs/sin-musicbrainz.md
// Agregar "--genero post-rock" para trabajar con otro género; sin eso, es el jazz.
// Agregar "--de-nuevo" a portadas vuelve a revisar todas (sirve si Internet Archive cambió archivos de servidor).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cargarGenero } from './datos.mjs';
import { PORTADA } from './tapas.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GENERO = process.argv.includes('--genero') ? process.argv[process.argv.indexOf('--genero') + 1] : 'jazz';
const DISCOS = path.join(RAIZ, 'datos', GENERO, 'discos');
const AVANCE = GENERO === 'jazz' ? path.join(RAIZ, '.avance') : path.join(RAIZ, '.avance', GENERO);
const CABECERAS = { 'User-Agent': 'consulta-de-discos/1.0', Accept: 'application/json' };
const pausa = ms => new Promise(r => setTimeout(r, ms));
const g = cargarGenero(GENERO);

function abrir(nombre) {
  const f = path.join(AVANCE, `${nombre}.json`);
  fs.mkdirSync(AVANCE, { recursive: true });
  const datos = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  return { datos, guardar: () => fs.writeFileSync(f, JSON.stringify(datos, null, 1) + '\n') };
}

// ---------- MusicBrainz, a una consulta por segundo ----------
let ultima = 0;
async function mb(ruta) {
  for (let i = 0; i < 300; i++) {
    await pausa(Math.max(0, ultima + 1100 - Date.now()));
    ultima = Date.now();
    try {
      const r = await fetch(`https://musicbrainz.org/ws/2/${ruta}${ruta.includes('?') ? '&' : '?'}fmt=json`, { headers: CABECERAS, signal: AbortSignal.timeout(40000) });
      if (r.ok) return await r.json();
      if (r.status === 404 || r.status === 400) return null;
    } catch { /* se reintenta */ }
    await pausa(i < 20 ? 200 : 4000); // 503: el servidor está ocupado y pide volver a probar al segundo
  }
  throw new Error(`MusicBrainz no respondió: ${ruta}`);
}

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/&/g, ' and ').replace(/\bvol(ume|umen)?\b\.?/g, 'vol ').replace(/\b(?:vol|v\.)\s*(one|two|three|four|five|iv|iii|ii|i)\b/g, (_, n) => `vol ${{ one: 1, two: 2, three: 3, four: 4, five: 5, i: 1, ii: 2, iii: 3, iv: 4 }[n]}`).replace(/['’`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/^(the|a) /, '');
const escapar = s => String(s).replace(/["\\]/g, ' ');
const sinAclaracion = (t, d) => { const m = t.match(/^(.*?)\s*\(([^)]*)\)$/); return m && nombresDe(d).some(n => norm(m[2]).includes(n) || n.includes(norm(m[2]))) ? m[1] : t; };
const nombresDe = d => [...new Set([d.credito, ...d.lideres.map(id => g.por.musico.get(id)?.nombre)].filter(Boolean).map(n => norm(n.replace(/\s*\(.*\)$/, ''))))];
const anioDe = x => Number(String(x['first-release-date'] || '').slice(0, 4)) || null;

function juzgar(d, grupos) {
  const titulos = new Set([d.titulo, d.tituloOriginal, sinAclaracion(d.titulo, d)].filter(Boolean).map(norm));
  const nombres = nombresDe(d);
  const cand = grupos.filter(x => titulos.has(norm(x.title)) && (x['artist-credit'] || []).some(a => { const n = [a.name, a.artist?.name, ...(a.artist?.aliases || []).map(z => z.name)].map(norm); return n.some(y => y && nombres.some(z => z === y || z.startsWith(`${y} `) || y.startsWith(`${z} `) || z.includes(` ${y}`))); }));
  const desde = Math.min(d.grabacion?.desde || d.edicion.anio, d.edicion.anio) - 1, hasta = d.edicion.anio + 2;
  const enFecha = cand.filter(x => { const a = anioDe(x); return a && a >= desde && a <= hasta; });
  const resumen = l => l.slice(0, 5).map(x => ({ id: x.id, titulo: x.title, artista: (x['artist-credit'] || []).map(a => a.name + (a.joinphrase || '')).join(''), anio: anioDe(x), tipo: [x['primary-type'], ...(x['secondary-types'] || [])].filter(Boolean).join(' ') }));
  let finales = enFecha;
  // Entre un álbum y un simple con el mismo nombre, el disco del banco es el álbum.
  if (finales.length > 1 && finales.some(x => x['primary-type'] === 'Album')) finales = finales.filter(x => x['primary-type'] === 'Album');
  if (finales.length > 1) { const justo = finales.filter(x => anioDe(x) === d.edicion.anio); if (justo.length === 1 && !finales.some(x => x !== justo[0] && Math.abs(anioDe(x) - d.edicion.anio) <= 1)) finales = justo; }
  if (finales.length === 1) return { estado: 'seguro', id: finales[0].id, candidatos: resumen(finales) };
  if (finales.length > 1) return { estado: 'dudoso', motivo: 'hay más de un disco con ese título, artista y año', candidatos: resumen(finales) };
  if (cand.length) return { estado: 'dudoso', motivo: 'coinciden título y artista, pero no el año', candidatos: resumen(cand) };
  return { estado: 'no-esta', candidatos: [] };
}

// Títulos que cambian poco: con el nombre del artista adentro, con subtítulo o sin él.
function parecidos(d, grupos) {
  const nombres = nombresDe(d), delArtista = new Set(nombres.flatMap(n => n.split(' ')));
  const palabras = t => { const p = norm(t).split(' ').filter(w => w && !['the', 'a', 'and', 'live'].includes(w)); const q = p.filter(w => !delArtista.has(w)); return new Set(q.length ? q : p); };
  const corto = t => String(t).split(/:| [–-] | \(| \/ /)[0];
  const numeros = t => (norm(t).match(/\b\d+\b/g) || []).join(' ');
  const igual = (a, b) => a.size && a.size === b.size && [...a].every(w => b.has(w));
  const propios = grupos.filter(x => x['primary-type'] !== 'Single' && (x['artist-credit'] || []).some(a => { const n = norm(a.name); return nombres.some(z => z === n || z.startsWith(`${n} `) || n.startsWith(`${z} `)); }));
  const titulos = [d.titulo, d.tituloOriginal].filter(Boolean), res = [], quizas = [];
  for (const x of propios) for (const t of titulos) {
    const A = palabras(t), B = palabras(x.title), comunes = [...A].filter(w => B.has(w)).length;
    if (numeros(t) === numeros(x.title) && (igual(A, B) || (corto(t) !== t || corto(x.title) !== x.title) && norm(corto(t)) === norm(corto(x.title)) && palabras(corto(t)).size > 1)) { res.push(x); break; }
    if (comunes / Math.max(A.size, B.size) >= 0.5) { quizas.push(x); break; }
  }
  const resumen = l => l.slice(0, 5).map(x => ({ id: x.id, titulo: x.title, artista: (x['artist-credit'] || []).map(a => a.name + (a.joinphrase || '')).join(''), anio: anioDe(x), tipo: [x['primary-type'], ...(x['secondary-types'] || [])].filter(Boolean).join(' ') }));
  if (res.length === 1 && Math.abs(anioDe(res[0]) - d.edicion.anio) <= 1) return { estado: 'seguro', id: res[0].id, porParecido: true, candidatos: resumen(res) };
  if (res.length || quizas.length) return { estado: 'dudoso', motivo: 'el título es parecido, pero no igual', candidatos: resumen(res.length ? res : quizas) };
  return { estado: 'no-esta', segunda: true, candidatos: [] };
}

async function buscarIds() {
  const a = abrir('ids');
  for (const k in a.datos) if (a.datos[k].estado === 'no-esta' && !a.datos[k].segunda) delete a.datos[k];
  const faltan = g.discos.filter(d => !d.ids.musicbrainz && !a.datos[d.id]);
  console.log(`${faltan.length} discos por buscar.`);
  // Wikidata suele tener anotado el id de MusicBrainz: es un control independiente.
  const conWiki = faltan.filter(d => d.ids.wikipedia);
  const wd = {};
  for (let i = 0; i < conWiki.length; i += 50) {
    const lote = conWiki.slice(i, i + 50);
    const r = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&sites=enwiki&titles=${encodeURIComponent(lote.map(d => decodeURIComponent(d.ids.wikipedia).replace(/_/g, ' ')).join('|'))}&props=claims|sitelinks&sitefilter=enwiki&format=json`, { headers: CABECERAS }).then(x => x.json()).catch(() => ({}));
    for (const e of Object.values(r.entities || {})) { const v = (e.claims?.P436 || []).map(c => c.mainsnak?.datavalue?.value).filter(Boolean); if (v.length && e.sitelinks?.enwiki) wd[e.sitelinks.enwiki.title] = v; }
    await pausa(1000);
  }
  console.log(`${Object.keys(wd).length} tienen el id anotado en Wikidata.`);
  const quien = d => `(${[...new Set([d.credito, ...d.lideres.map(id => g.por.musico.get(id)?.nombre)].filter(Boolean).map(x => x.replace(/\s*\(.*\)$/, '')))].slice(0, 4).map(x => `artist:"${escapar(x)}" OR artistname:"${escapar(x)}"`).join(' OR ')})`;
  const desde = d => Math.min(d.grabacion?.desde || d.edicion.anio, d.edicion.anio) - 1, hasta = d => d.edicion.anio + 1;
  // Una sola consulta pregunta por varios discos. Si la respuesta no entra en una página, se parte en dos.
  async function preguntar(lote, frase) {
    const r = await mb(`release-group?limit=100&query=${encodeURIComponent(lote.map(d => `(${frase(d)})`).join(' OR '))}`);
    if (!r) throw new Error(`MusicBrainz rechazó la consulta de ${lote.map(d => d.id).join(', ')}`);
    if (r.count <= 100 || lote.length === 1) return r['release-groups'];
    const m = lote.length >> 1;
    return [...await preguntar(lote.slice(0, m), frase), ...await preguntar(lote.slice(m), frase)];
  }
  for (let i = 0; i < faltan.length; i += 8) {
    const lote = faltan.slice(i, i + 8), res = new Map();
    const uno = await preguntar(lote, d => `releasegroup:"${escapar(sinAclaracion(d.titulo, d))}" AND ${quien(d)}`);
    for (const d of lote) res.set(d.id, juzgar(d, uno));
    // Si no está con ese título exacto, se miran los discos del artista de esos años.
    const sin = lote.filter(d => res.get(d.id).estado === 'no-esta');
    if (sin.length) {
      const dos = await preguntar(sin, d => `${quien(d)} AND firstreleasedate:[${desde(d)} TO ${hasta(d) + 1}]`);
      for (const d of sin) res.set(d.id, parecidos(d, dos.filter(x => anioDe(x) >= desde(d) && anioDe(x) <= hasta(d))));
    }
    for (const d of lote) {
      let r = res.get(d.id);
      const enWd = d.ids.wikipedia && wd[decodeURIComponent(d.ids.wikipedia).replace(/_/g, ' ')];
      if (enWd?.length === 1) {
        if (r.estado === 'seguro' && r.id !== enWd[0]) r = { ...r, estado: 'dudoso', id: undefined, motivo: `Wikidata anota otro id (${enWd[0]})` };
        else r = { ...r, estado: 'seguro', id: enWd[0], porWikidata: true };
      }
      a.datos[d.id] = r;
    }
    a.guardar(); console.log(`${Math.min(i + 8, faltan.length)}/${faltan.length}`);
  }
}

// ---------- Listas de temas ----------
// De todas las ediciones se toma la más antigua con la cantidad de temas más común de su época: así no entran
// los temas agregados en las reediciones. Entre iguales se prefiere una con las duraciones completas.
export function elegirEdicion(ediciones, anio) {
  const listas = ediciones.filter(r => !['Bootleg', 'Pseudo-Release', 'Promotion'].includes(r.status)).map(r => {
    const temas = (r.media || []).filter(m => !/DVD|Blu-ray|VHS/i.test(m.format || '')).flatMap(m => m.tracks || []).map(t => ({ titulo: t.title, duracion: Math.round((t.length || t.recording?.length || 0) / 1000) || null }));
    return { id: r.id, fecha: r.date || '9999', anio: Number(String(r.date || '').slice(0, 4)) || 9999, latino: !r['text-representation']?.script || r['text-representation'].script === 'Latn', temas };
  }).filter(r => r.temas.length);
  if (!listas.length) return null;
  const latinas = listas.filter(r => r.latino);
  const todas = latinas.length ? latinas : listas;
  const deEpoca = todas.filter(r => r.anio <= anio + 5);
  const base = deEpoca.length ? deEpoca : todas;
  const veces = new Map();
  base.forEach(r => veces.set(r.temas.length, (veces.get(r.temas.length) || 0) + 1));
  const max = Math.max(...veces.values());
  const cantidad = Math.min(...[...veces].filter(([, v]) => v === max).map(([k]) => k));
  const iguales = todas.filter(r => r.temas.length === cantidad).sort((a, b) => a.fecha.localeCompare(b.fecha));
  return iguales.find(r => r.temas.every(t => t.duracion)) || iguales[0];
}
const idDe = (d, ids) => d.ids.musicbrainz || (ids[d.id]?.estado === 'seguro' ? ids[d.id].id : null);

async function buscarTemas() {
  const a = abrir('temas'), ids = abrir('ids').datos;
  const faltan = g.discos.filter(d => d.temas?.length && idDe(d, ids) && !a.datos[d.id]);
  console.log(`${faltan.length} listas por buscar.`);
  let n = 0;
  for (const d of faltan) {
    const r = await mb(`release?release-group=${idDe(d, ids)}&inc=recordings+media&limit=100`);
    const e = elegirEdicion(r?.releases || [], d.edicion.anio);
    a.datos[d.id] = e ? { edicion: e.id, temas: e.temas } : { edicion: null };
    if (++n % 10 === 0) { a.guardar(); console.log(`${n}/${faltan.length}`); }
  }
  a.guardar();
}

// ---------- Portadas: solo se mira si existen y dónde están ----------
async function cabecera(url, metodo = 'HEAD') {
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url, { method: metodo, redirect: 'manual', headers: { 'User-Agent': CABECERAS['User-Agent'] }, signal: AbortSignal.timeout(30000) });
      if (r.status < 429 || r.status === 451) return r;
    } catch { /* se reintenta */ }
    await pausa(2500 * (i + 1));
  }
  return null;
}
async function buscarPortadas() {
  const a = abrir('portadas'), ids = abrir('ids').datos;
  if (process.argv.includes('--de-nuevo')) for (const k in a.datos) delete a.datos[k];
  const cola = g.discos.filter(d => { const id = idDe(d, ids); return id && a.datos[d.id]?.grupo !== id; });
  const total = cola.length;
  console.log(`${total} portadas por revisar.`);
  let n = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (cola.length) {
      const d = cola.shift(), grupo = idDe(d, ids);
      const uno = await cabecera(`https://coverartarchive.org/release-group/${grupo}/front-250`);
      let r = null;
      if (uno?.status === 404) r = { grupo, url: null };
      else if (uno?.status === 307 || uno?.status === 302) {
        const fija = uno.headers.get('location').replace(/^http:/, 'https:');
        const dos = await cabecera(fija);
        const final = dos?.status === 302 ? dos.headers.get('location').replace(/^http:/, 'https:') : fija;
        const [chica, grande] = await Promise.all([cabecera(final), cabecera(final.replace('_thumb250', '_thumb500'))]);
        if (chica?.status === 200 && grande?.status === 200 && PORTADA.test(final)) r = { grupo, url: final };
        else if (chica && grande && dos) r = { grupo, url: null, motivo: `figura, pero no se puede abrir (${dos.status}, ${chica.status}, ${grande.status}): ${final}` };
      }
      if (r) a.datos[d.id] = r; // sin respuesta: queda para la próxima vuelta
      if (++n % 50 === 0) { a.guardar(); console.log(`${n}/${total}`); }
    }
  }));
  a.guardar();
  console.log(`Sin respuesta: ${g.discos.filter(d => idDe(d, ids) && !a.datos[d.id]).length}`);
}

// ---------- Pasar a las fichas ----------
function aplicar() {
  const ids = abrir('ids').datos, temas = abrir('temas').datos, portadas = abrir('portadas').datos;
  const usados = new Map(g.discos.filter(d => d.ids.musicbrainz).map(d => [d.ids.musicbrainz, d.id]));
  for (const d of g.discos) { const r = ids[d.id]; if (d.ids.musicbrainz || r?.estado !== 'seguro') continue; if (usados.has(r.id)) { r.estado = 'dudoso'; r.motivo = `ese id ya es de "${usados.get(r.id)}"`; } else usados.set(r.id, d.id); }
  const cuenta = { ids: 0, portadas: 0, temas: 0, sinTemas: 0 };
  for (const d of g.discos) {
    const f = path.join(DISCOS, d._archivo), crudo = fs.readFileSync(f, 'utf8'), x = JSON.parse(crudo);
    if (!x.ids.musicbrainz && ids[x.id]?.estado === 'seguro') { x.ids.musicbrainz = ids[x.id].id; cuenta.ids++; }
    const p = portadas[x.id];
    if (p && p.grupo === x.ids.musicbrainz) { if (p.url) x.portada = p.url; else delete x.portada; }
    if (x.portada) cuenta.portadas++;
    if (x.temas) {
      const t = x.ids.musicbrainz && temas[x.id];
      if (t?.temas) { x.temas = t.temas; x.temasFuente = 'MusicBrainz'; x.temasEdicion = t.edicion; cuenta.temas++; }
      else if (x.temasFuente !== 'MusicBrainz') { delete x.temas; delete x.temasFuente; cuenta.sinTemas++; }
    }
    const nuevo = (JSON.stringify(x, null, 2) + (crudo.endsWith('\n') ? '\n' : '')).replace(/\n/g, crudo.includes('\r\n') ? '\r\n' : '\n');
    if (nuevo !== crudo) fs.writeFileSync(f, nuevo);
  }
  const fila = d => `| ${d.titulo} | ${d.credito} | ${d.edicion.anio} |`;
  const de = e => g.discos.filter(d => ids[d.id]?.estado === e);
  const dudosos = de('dudoso'), no = de('no-esta');
  if (dudosos.length + no.length) fs.writeFileSync(path.join(RAIZ, 'docs', GENERO === 'jazz' ? 'sin-musicbrainz.md' : `sin-musicbrainz-${GENERO}.md`), `# Discos sin id de MusicBrainz

Sin id no hay portada real ni lista de temas: se ve la tapa tipográfica. Lo genera \`npm run musicbrainz -- aplicar\`.

## Dudosos: ${dudosos.length}

No se aplicaron. Para aprobar uno, alcanza con decir cuál de los candidatos es.

| Título | Artista | Año | Motivo | Candidatos |
|---|---|---|---|---|
${dudosos.map(d => `${fila(d)} ${ids[d.id].motivo} | ${ids[d.id].candidatos.map(c => `[${c.titulo} (${c.artista}, ${c.anio || 's/f'}${c.tipo ? `, ${c.tipo}` : ''})](https://musicbrainz.org/release-group/${c.id})`).join('<br>')} |`).join('\n')}

## No aparecen: ${no.length}

| Título | Artista | Año |
|---|---|---|
${no.map(fila).join('\n')}
`);
  console.log(cuenta, `dudosos ${dudosos.length}, no aparecen ${no.length}`);
}

const pasos = { ids: buscarIds, temas: buscarTemas, portadas: buscarPortadas, aplicar };
const pedidos = process.argv.slice(2).filter((x, i, l) => !x.startsWith('--') && l[i - 1] !== '--genero');
if (!pedidos.length || pedidos.some(p => !pasos[p])) { console.error(`Uso: npm run musicbrainz -- ${Object.keys(pasos).join(' | ')}`); process.exit(1); }
for (const p of pedidos) await pasos[p]();
