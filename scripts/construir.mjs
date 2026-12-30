// Genera el sitio estático en dist/. Sin dependencias: `node scripts/construir.mjs`.
// Dirección visual: tapas y contratapas de discos de un sello de jazz de los 50 y 60.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, cargarGenero, cargarGeneros, cargarFuentes, validar, discosDe, tocoCon, musicosEnAmbas, episodiosDe, anioDeEtapa, paisesDe } from './datos.mjs';
import { revisarIds } from './ids.mjs';
import { nombreCorto } from './nombres-cortos.mjs';
import { tapaDisco, SPRITE } from './tapas.mjs';
import { personasDelMapa, puntosDelMapa, puntoDe, rotuloDe, tituloDe } from './mapas.mjs';
import { PAGINAS_LEGALES } from './legales.mjs';
import { paginaBanda, datosBanda } from './bandas.mjs';
import { paginasDeSonidos, cuantos, aniosDeEtapa } from './sonidos.mjs';
import { dibujoDeSonido, dibujoDeEtapa, dibujoDeEscena, fondoDe, dibujoDeMapa, tono } from './dibujos.mjs';

const DIST = path.join(RAIZ, 'dist');
// Cuenta con Google (Supabase): opcional. Sin estas dos variables el sitio se arma igual, sin cuentas.
// Las dos son públicas por diseño (la seguridad está en las reglas de la tabla); la clave secreta nunca va acá.
const CUENTA = process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY
  ? { url: process.env.SUPABASE_URL.replace(/\/(rest|auth)\/v1\/?$/, '').replace(/\/+$/, ''), clave: process.env.SUPABASE_ANON_KEY }
  : null;
const SITIO = 'Banco de música';
const fuentes = cargarFuentes();
const generos = cargarGeneros();
// Un género se construye cuando tiene su carpeta en datos/. Las plantillas leen siempre el género activo (`g`):
// activar() lo cambia y se arma uno después del otro.
const GENEROS = generos.filter(x => fs.existsSync(path.join(RAIZ, 'datos', x.id, 'genero.json'))).map(x => cargarGenero(x.id));
const PUBLICADOS = GENEROS.filter(x => x.publicado !== false);
let g = GENEROS[0];
// El jazz habla de épocas y músicos; los géneros de bandas, de sonidos y bandas (ver categoriasDeBandas en datos.mjs).
const segun = (jazz, bandas) => (g.deBandas ? bandas : jazz);
const marca = (tipo, id) => `${g.prefijo}${tipo}:${id}`;
// Playlists públicas del banco en Spotify: solo el link de cada una, para los botones.
const playlists = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', 'playlists.json'), 'utf8'));
const botonPlaylist = (clave, texto) => (/^https:\/\/open\.spotify\.com\/playlist\/[A-Za-z0-9]+$/.test(playlists[clave] || '') ? `<a class="boton-playlist" href="${esc(playlists[clave])}" rel="noopener">${texto}</a>` : '');

const errores = [], avisos = [];
for (const x of GENEROS) { const r = validar(x, fuentes, GENEROS); errores.push(...r.errores); avisos.push(...r.avisos); }
const ids = revisarIds(GENEROS);
errores.push(...ids.errores);
if (avisos.length) console.log(`${avisos.length} aviso(s) que no bloquean. Detalle: npm run auditar.`);
// Los posibles repetidos se nombran siempre: entre cientos de avisos pasarían de largo.
avisos.filter(a => a.includes('posible repetido')).forEach(a => console.log(`ATENCIÓN, ${a}`));
if (errores.length) {
  console.error(`No se construyó el sitio. ${errores.length} error(es) en los datos:\n- ${errores.join('\n- ')}`);
  process.exit(1);
}

// ---------- Utilidades ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cursiva = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const sinCitas = s => String(s ?? '').replace(/\[\^[a-z0-9-]+\]/g, '').replace(/\*/g, '');
const unir = (lista, ultimo = ' y ') => lista.length < 2 ? lista.join('') : `${lista.slice(0, -1).join(', ')}${ultimo}${lista.at(-1)}`;
const rangoAnios = (a, b) => (a === b ? `${a}` : `${a}–${b}`);
// Sin año de nacimiento: "Grupo" solo si de verdad es un grupo; si no, no se muestra nada.
const esGrupo = m => m.instrumentos.some(i => /^(grupo|colectivo|piano trío)$/.test(i));
const aniosVida = m => (m.nacimiento.anio ? `${m.nacimiento.anio}–${m.muerte?.anio ?? ''}` : esGrupo(m) ? 'Grupo' : '');
const vidaE = (...partes) => partes.filter(Boolean).join(' · ');
const anioDisco = d => d.edicion.anio;
const hastaHoy = c => c.periodo.hasta >= new Date().getFullYear() - 1;
const finEpoca = c => (hastaHoy(c) ? 'hoy' : c.periodo.hasta);
const dos = n => String(n).padStart(2, '0');
const duracion = s => (s ? `${Math.floor(s / 60)}:${dos(s % 60)}` : '');

const URL = {
  genero: () => `${g.id}/`,
  corrientes: () => `${g.id}/${segun('corrientes', 'sonidos')}/`,
  corriente: id => `${g.id}/${segun('corrientes', 'sonidos')}/${id}/`,
  etapas: () => `${g.id}/etapas/`,
  etapa: id => `${g.id}/etapas/${id}/`,
  escenas: () => `${g.id}/escenas/`,
  escena: id => `${g.id}/escenas/${id}/`,
  musicos: () => `${g.id}/${segun('musicos', 'bandas')}/`,
  musico: id => `${g.id}/${segun('musicos', 'bandas')}/${id}/`,
  discos: () => `${g.id}/discos/`,
  disco: id => `${g.id}/discos/${id}/`,
  regiones: () => 'jazz/regiones/',
  region: id => `jazz/regiones/${id}/`,
  comparaciones: () => 'jazz/comparar/',
  comparacion: id => `jazz/comparar/${id}/`,
  podcasts: () => 'jazz/podcasts/',
  audiovisual: () => 'jazz/audiovisual/',
  inicio: () => '',
  // Un mapa vive en la ficha de su músico; solo tiene página propia si no hay una ficha donde ponerlo.
  mapa: m => (m.musico ? `${URL.musico(m.musico)}#mapa` : `${g.id}/mapas/${m.id}/`),
  marcas: () => 'mis-marcas/',
  acerca: () => 'acerca/',
  privacidad: () => 'privacidad/',
};

// Cada página arma sus propias fuentes. En el texto no hay notas visibles:
// como mucho, un número chico y gris al final del párrafo, que lleva a la línea plegada "Fuentes (n)".
function nuevoContexto(ruta) {
  const niveles = ruta.split('/').filter(Boolean).length;
  const raiz = '../'.repeat(niveles);
  const citas = [];
  const numero = id => { let n = citas.indexOf(id) + 1; if (!n) { citas.push(id); n = citas.length; } return n; };
  return {
    raiz,
    a: destino => raiz + destino,
    citas,
    texto(s) {
      const ids = [];
      let h = cursiva(s).replace(/\[\^([a-z0-9-]+)\]/g, (_, id) => { if (!ids.includes(id)) ids.push(id); return ''; });
      h = h.replace(/\s+([.,;:)])/g, '$1').trim();
      if (!ids.length) return h;
      return `${h}<sup class="refs">${ids.map(id => { const n = numero(id); return `<a href="#fuente-${n}" aria-label="Fuente ${n}">${n}</a>`; }).join(' ')}</sup>`;
    },
  };
}

// ---------- Color de las épocas ----------
// Cada época tiene un color plano. Para usarlo como texto sobre crema o sobre negro, se ajusta hasta tener contraste suficiente.
const papelClaro = () => g.papel?.claro || '#f2e8d5', papelOscuro = () => g.papel?.oscuro || '#0f0d0b';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => `#${c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const luminancia = h => { const [r, gg, b] = rgb(h).map(v => v / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
const contraste = (a, b) => { const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// Los géneros con papel propio piden más: la ficha de disco va sobre un panel más claro que el fondo.
function sobreFondo(color, fondo, minimo = g.papel ? 5.2 : 4) {
  const hacia = luminancia(fondo) > 0.5 ? [0, 0, 0] : [255, 255, 255];
  let c = rgb(color);
  for (let i = 0; i < 20 && contraste(hex(c), fondo) < minimo; i++) c = c.map((v, k) => v + (hacia[k] - v) * 0.12);
  return hex(c);
}
// Sobre la escala de un género, el texto es blanco o negro: el que más contrasta.
const textoSobre = c => c.tintaTexto || (contraste(c.tinta, '#ffffff') > contraste(c.tinta, '#0d0d10') ? '#ffffff' : '#0d0d10');
// En los géneros con acento, todo lo que se lee va en ese violeta, con blanco encima; el tono propio (--tinta-d) queda solo para los dibujos.
const coloresDe = c => (g.acento ? { tinta: g.acento.claro, texto: '#ffffff', ...g.acento } : { tinta: c.tinta, texto: textoSobre(c), claro: sobreFondo(c.tinta, papelClaro()), oscuro: sobreFondo(c.tinta, papelOscuro()) });
const tintaVars = c => { const x = coloresDe(c); return `--tinta-c:${x.tinta};--tinta-c-texto:${x.texto};--tinta-c-claro:${x.claro};--tinta-c-oscuro:${x.oscuro}${g.acento ? `;--tinta-d:${c.tinta}` : ''}`; };
const NEUTRA = { tinta: '#3a342c', tintaTexto: '#f2e8d5' };
const corrienteDe = d => (d.corrientes.length ? g.por.corriente.get(d.corrientes[0]) : NEUTRA);
// El nombre de la época va escrito junto a su color: el color solo no alcanza para saber de qué época es.
const nombreEpoca = d => (d.corrientes.length ? g.por.corriente.get(d.corrientes[0]).nombre : '');
const rotuloEpoca = d => (nombreEpoca(d) ? `<span class="rotulo-epoca">${esc(nombreEpoca(d))}</span>` : '');
let ORDEN, paralelas, porNombre; // Dependen del género activo: los pone activar().
const numeroDe = id => ORDEN.findIndex(c => c.id === id) + 1;
const largoTitular = nombre => Math.max(...String(nombre).split(/\s+/).map(p => p.length));

// ---------- Piezas compartidas ----------
const NIVEL_ORDEN = ['musico', 'guia-critica', 'especialista', 'prensa', 'referencia'];
const NIVEL_TEXTO = { musico: 'Músicos', 'guia-critica': 'Guía crítica', especialista: 'Especialista', prensa: 'Prensa', referencia: 'Referencia' };
const ACCESO_TEXTO = { completa: 'Texto leído', extracto: 'Solo extracto', indirecta: 'Citado por terceros' };
const etiquetaRedescubrimiento = (chica = false) => `<span class="etiqueta${chica ? ' etiqueta-chica' : ''}">${chica ? 'Redescubrimiento' : 'Redes&shy;cubrimiento'}</span>`;
const fechaCorta = f => (f ? new Date(`${f}T12:00:00Z`).toLocaleDateString('es-AR', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }) : '');

// Marcar ahí mismo: un disco se marca como escuchado y un músico como visto.
const marcar = (id, titulo, texto) => `<label class="marcar"><input type="checkbox" data-marcar="${id}" data-marcar-titulo="${esc(titulo)}"><span>${texto}</span></label>`;
const marcarDisco = d => marcar(marca('disco', d.id), d.titulo, 'Escuchado');
const marcarMusico = m => marcar(marca('musico', m.id), m.nombre, segun('Visto', 'Vista'));

// El orden de prioridad lo pidió Yoana: Spotify exacto, búsqueda en Spotify y, si no está ahí, el link original.
function accesoEpisodio(e) {
  if (e.spotify.estado === 'verificado') return { url: e.spotify.url, texto: 'Escuchar en Spotify', estado: 'Link exacto verificado' };
  if (e.spotify.estado === 'busqueda') return { url: `https://open.spotify.com/search/${encodeURIComponent(e.spotify.consulta)}/episodes`, texto: 'Buscar en Spotify', estado: 'Abre una búsqueda en Spotify' };
  return { url: e.original, texto: 'Escuchar', estado: 'No confirmado en Spotify' };
}

function tarjetaEpisodio(e) {
  const a = accesoEpisodio(e);
  const mostrarOriginal = e.original && a.url !== e.original;
  const verificado = e.verificacion.estado === 'verificado';
  return `<li class="episodio" data-programa="${esc(e.programa.id)}" data-spotify="${e.spotify.estado}">
    <span class="episodio-titulo">${esc(e.titulo)}</span>
    <span class="episodio-meta">${esc(e.programa.nombre)}${e.codigo ? ` · ${esc(e.codigo)}` : ''}${e.fecha ? ` · ${esc(fechaCorta(e.fecha))}` : ''}${e.duracionMin ? ` · ${e.duracionMin} min` : ''}</span>
    <span class="episodio-acciones"><a class="boton boton-chico" href="${esc(a.url)}" rel="noopener">${a.texto}</a>${mostrarOriginal ? ` <a href="${esc(e.original)}" rel="noopener">Link original</a>` : ''}</span>
    <span class="episodio-estado ${verificado ? 'ok' : 'alerta'}">${a.estado}${verificado ? `. Comprobado el ${esc(e.verificacion.fecha)}` : '. El link no respondió en la última comprobación'}</span>
  </li>`;
}

function bloquePodcasts(ctx, tipo, id, { visibles = 4, numero } = {}) {
  const lista = episodiosDe(g, tipo, id);
  if (!lista.length) return '';
  const resto = lista.slice(visibles);
  const cuerpo = `<h2>Para escuchar sobre esto</h2>
    <ul class="episodios">${lista.slice(0, visibles).map(tarjetaEpisodio).join('')}</ul>
    ${resto.length ? `<details class="mas-episodios"><summary>Ver ${resto.length} ${resto.length === 1 ? 'episodio más' : 'episodios más'}</summary><ul class="episodios">${resto.map(tarjetaEpisodio).join('')}</ul></details>` : ''}
    <p class="ayuda"><a href="${ctx.a(URL.podcasts())}">Todos los podcasts</a></p>`;
  return numero ? numerado(numero, `<div class="podcasts-ficha">${cuerpo}</div>`) : `<section class="bloque podcasts-ficha">${cuerpo}</section>`;
}

function bloqueRespaldo(x) {
  const lista = [...(x.respaldo || [])].sort((a, b) => NIVEL_ORDEN.indexOf(fuentes[a.fuente].nivel) - NIVEL_ORDEN.indexOf(fuentes[b.fuente].nivel));
  if (!lista.length) return '';
  return `<section class="respaldo"><h3>Qué dicen las fuentes</h3><ul>${lista.map(r => {
    const f = fuentes[r.fuente];
    return `<li><p>${cursiva(r.aporta)}</p><p class="respaldo-fuente">${f.url ? `<a href="${esc(f.url)}" rel="noopener">${esc(f.titulo)}</a>` : esc(f.titulo)} <span>${NIVEL_TEXTO[f.nivel]} · ${ACCESO_TEXTO[r.acceso]}</span></p></li>`;
  }).join('')}</ul></section>`;
}

// La escena actual vive en la región; la ficha del músico la muestra también.
const actividadDe = id => g.regiones.flatMap(r => (r.escenaActual || []).filter(e => e.musico === id));
const enlaceMusico = (ctx, id) => { const m = g.por.musico.get(id); return `<a href="${ctx.a(URL.musico(id))}">${esc(m.nombre)}</a>`; };
const enlaceCorriente = (ctx, id) => { const c = g.por.corriente.get(id); return `<a href="${ctx.a(URL.corriente(id))}">${esc(c.nombre)}</a>`; };
const enlaceRegion = (ctx, id) => { const r = g.por.region.get(id); return `<a href="${ctx.a(URL.region(id))}">${esc(r.nombre)}</a>`; };
// "fuera": el disco no está en Spotify por decisión del artista; el botón lleva a la alternativa oficial.
const enlaceSpotify = d => d.spotify.estado === 'fuera'
  ? { url: d.spotify.alternativas[0].url, texto: d.spotify.alternativas[0].texto, verificado: true, fuera: true }
  : d.spotify.estado === 'verificado'
  ? { url: d.spotify.url, texto: 'Escuchar en Spotify', verificado: true }
  : { url: `https://open.spotify.com/search/${encodeURIComponent(d.spotify.consulta)}/albums`, texto: 'Buscar en Spotify', verificado: false };

// El crédito de un disco, con link en cada nombre que tenga ficha: el del grupo, los líderes y los músicos que tocan.
function creditoConLinks(ctx, d) {
  const fichas = new Map();
  const sumar = (nombre, id) => { if (id && !fichas.has(esc(nombre))) fichas.set(esc(nombre), id); };
  // Entero, por si es un grupo, y por partes: "Aereogramme e Isis" son dos bandas.
  [d.credito, ...d.credito.split(/ [ye] /)].forEach(n => sumar(n, porNombre.get(n)?.id));
  d.lideres.forEach(id => sumar(g.por.musico.get(id).nombre, id));
  d.musicos.forEach(x => sumar(x.nombre, x.musico));
  // Primero los nombres más largos, para que ninguno se corte en uno más corto.
  const nombres = [...fichas.keys()].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^$()|{}[\]\\]/g, '\\$&'));
  if (!nombres.length) return esc(d.credito);
  const buscado = new RegExp('(?<![\\p{L}\\p{N}])(?:' + nombres.join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
  return esc(d.credito).replace(buscado, n => `<a href="${ctx.a(URL.musico(fichas.get(n)))}">${n}</a>`);
}

// ---------- Portadas ----------
// En las tapas chicas va el apellido o la forma corta del grupo (scripts/nombres-cortos.mjs).
const GRUPOS = /^(grupo|colectivo|quinteto|piano trío)$/;
const grupoEnTapa = n => { const m = porNombre.get(n); return !!m && (m.integrantes || GRUPOS.test(m.instrumentos?.[0] || '') || /\bQuartet$/.test(n)); };
const creditoCorto = d => nombreCorto(d.credito, { esGrupo: grupoEnTapa, esPersona: n => porNombre.has(n) && !grupoEnTapa(n) });
const tapaDe = (d, opciones = {}) => tapaDisco(d, { esc, corto: creditoCorto(d), ...opciones });
const enlaceEscuchar = d => { const sp = enlaceSpotify(d); return `<a class="enlace-externo" href="${esc(sp.url)}" rel="noopener" aria-label="${esc(`${sp.texto}: ${d.titulo}`)}">${sp.texto}</a>`; };
const listaDiscos = (ctx, discos, atributos = '') => `<ul class="lista-discos"${atributos}>${discos.map(d => filaDisco(ctx, d)).join('')}</ul>`;

// ---------- Línea de tiempo de una época: los discos por año, para deslizar ----------
function lineaDeTiempo(ctx, c, discos) {
  const anios = new Map();
  for (const d of discos) { const a = segun(anioDisco, anioDeEtapa)(d); if (!anios.has(a)) anios.set(a, []); anios.get(a).push(d); }
  return `<div class="tiempo" data-tiempo>
    <div class="tiempo-botones" hidden><button type="button" class="boton boton-chico boton-secundario" data-tiempo-mover="-1" aria-label="Años anteriores">←</button><button type="button" class="boton boton-chico boton-secundario" data-tiempo-mover="1" aria-label="Años siguientes">→</button></div>
    <div class="tiempo-tira" tabindex="0" role="region" aria-label="Discos de ${esc(c.nombre)} por año"><ol>${[...anios].map(([a, l]) => `<li class="tiempo-anio"><h3>${a}</h3><ul>${l.map(d => `<li class="tiempo-disco" style="${tintaVars(corrienteDe(d))}"><a class="tiempo-ficha" href="${ctx.a(URL.disco(d.id))}">${tapaDe(d)}<strong><b class="oido" data-oido="${marca('disco', d.id)}" hidden>✓<span class="oculto"> Escuchado: </span></b>${esc(d.titulo)}</strong><span>${esc(d.credito)}${notaRecopilacion(d)}</span></a>${enlaceEscuchar(d)}</li>`).join('')}</ul></li>`).join('')}</ol></div></div>`;
}

// ---------- Mapa de conexiones ----------
// Una sección de la ficha del músico (o de su página, si el mapa no tiene ficha). Datos en datos/<género>/mapas/.
function mapaDeConexiones(ctx, m) {
  const personas = personasDelMapa(m, g, GENEROS), propio = g;
  const ini = puntoDe(m.inicio, g, GENEROS), punto = p => puntoDe(p, propio, GENEROS);
  // Un disco de otro género sale con sus links, sus marcas y su tapa, pero con los colores de este mapa.
  const colores = tintaVars(corrienteDe(ini.d));
  const color = p => (p.ajeno ? colores : tintaVars(corrienteDe(p.d)));
  const marcaDe = p => enGenero(p.g, () => marca('disco', p.d.id));
  const ficha = p => ctx.a(enGenero(p.g, () => URL.disco(p.d.id)));
  const tapa = (p, opciones) => enGenero(p.g, () => tapaDe(p.d, opciones));
  const nombreGenero = p => (p.ajeno ? esc(p.g.nombre) : '');
  const quienes = p => esc([...personas].filter(([, q]) => q.discos.includes(p.clave)).map(([k]) => k).join('|'));
  const oido = p => `<b class="oido" data-escuchado-de="${marcaDe(p)}" hidden>✓<span class="oculto"> Escuchado: </span> </b>`;
  const enlaceTapa = p => `<a class="mapa-disco" href="${ficha(p)}" data-disco="${p.clave}" data-quienes="${quienes(p)}" aria-label="${esc(`${p.d.titulo}, ${p.d.credito}, ${anioDisco(p.d)}`)}${p.ajeno ? `, ${nombreGenero(p)}` : ''}" style="${color(p)}">${p.ajeno ? `<span class="mapa-genero">${nombreGenero(p)}</span>` : ''}${tapa(p)}</a>`;
  const titulos = new Map(puntosDelMapa(m, g, GENEROS).map(p => [p.clave, p.d.titulo]));
  const nombreConLink = x => {
    const f = x.musico ? null : personas.get(personas.clave(x)).ficha;
    return f ? `<a href="${ctx.a(enGenero(f.g, () => URL.musico(f.id)))}">${esc(x.nombre)}</a>` : x.musico ? `<a href="${ctx.a(URL.musico(x.musico))}">${esc(x.nombre)}</a>` : esc(x.nombre);
  };
  const panel = (p, previo) => `<template data-panel-de="${p.clave}"><div class="panel-grilla" style="${color(p)}">
      <div class="panel-tapa"><a class="tapa-enlace" href="${ficha(p)}" tabindex="-1" aria-hidden="true">${tapa(p, { clase: 'grande' })}</a></div>
      <div><h2 id="panel-${m.id}"><a href="${ficha(p)}">${esc(p.d.titulo)}</a></h2><p class="panel-credito">${enGenero(p.g, () => creditoConLinks(ctx, p.d))}</p><p class="panel-datos">${esc([p.d.sello, anioDisco(p.d)].filter(Boolean).join(', '))}${p.ajeno ? ` <span class="panel-genero">${nombreGenero(p)}</span>` : ''}</p>
      <div class="panel-botones"><a class="principal" href="${esc(enlaceSpotify(p.d).url)}" target="_blank" rel="noopener">${enlaceSpotify(p.d).texto}</a><button type="button" data-mapa-escuchar="${marcaDe(p)}" data-titulo="${esc(p.d.titulo)}" aria-pressed="false">Ya lo escuché</button><a href="${ficha(p)}">Ver la ficha completa</a></div>
      ${previo ? `<p class="panel-llegada"><b>Desde ${esc(previo.d.titulo)}: ${esc(rotuloDe(p))}</b> ${esc(p.frase)}</p>` : ''}
      ${p.d.comentario.map(x => `<p>${esc(sinCitas(x))}</p>`).join('')}
      <h3>Quiénes tocan</h3><ul class="panel-musicos">${enGenero(p.g, () => p.d.musicos.map(x => { const otros = personas.get(personas.clave(x)).discos.filter(k => k !== p.clave); return `<li><b>${nombreConLink(x)}</b><span>${esc(x.instrumento)}</span>${otros.length ? `<em>También en ${esc(otros.map(k => titulos.get(k)).join(', '))}</em>` : ''}</li>`; }).join(''))}</ul></div></div></template>`;
  const repetidos = [...personas].filter(([, p]) => p.discos.length > 1).sort((a, b) => b[1].discos.length - a[1].discos.length || a[1].nombre.localeCompare(b[1].nombre));
  const largoMayor = Math.max(...m.lineas.map(l => l.discos.length));
  return `<section class="bloque mapa-seccion${m.lineas.some(l => l.discos.some(p => rotuloDe(p).length > 42)) ? ' rotulos-largos' : ''}" id="mapa" data-mapa style="--lineas:${m.lineas.length};--pasos:${largoMayor}">
    <div class="mapa-cabeza"><h2>Mapa de conexiones</h2><select data-mapa-seguir aria-label="Seguí a un músico"><option value="">Seguí a un músico</option>${repetidos.map(([k, p]) => `<option value="${esc(k)}" data-nombre="${esc(p.nombre)}"${p.toca ? '' : ' data-verbo="figura"'}>${esc(p.nombre)} (${p.discos.length})</option>`).join('')}</select></div>
    <div class="mapa">
      <div class="mapa-inicio">${enlaceTapa(ini)}<div class="mapa-intro"><span class="mapa-etiqueta">${esc(m.inicio.etiqueta || 'Empezá por acá')}</span><p><b>${oido(ini)}${esc(tituloDe(ini))}, ${anioDisco(ini.d)}.</b> ${esc(m.inicio.texto || '')}</p></div></div>
      <div class="mapa-lineas">${m.lineas.map(l => `<section class="mapa-linea"><h3>${esc(l.nombre)}</h3><ol>${l.discos.map(punto).map(p => `<li class="mapa-paso"><div class="mapa-conexion"><strong>${esc(rotuloDe(p))}</strong><p>${esc(p.frase)}</p></div><div class="mapa-parada">${enlaceTapa(p)}<span class="mapa-titulo" aria-hidden="true">${oido(p)}${esc(tituloDe(p))}</span></div></li>`).join('')}</ol></section>`).join('')}</div>
      <svg class="mapa-vias" aria-hidden="true"></svg></div>
    <p class="oculto" aria-live="polite" data-mapa-aviso></p>
    <dialog class="mapa-panel" data-mapa-panel aria-labelledby="panel-${m.id}"><button type="button" class="panel-cerrar" data-mapa-cerrar aria-label="Cerrar">×</button><div data-mapa-contenido></div></dialog>
    ${panel(ini)}${m.lineas.map(l => l.discos.map((p, i) => panel(punto(p), i ? punto(l.discos[i - 1]) : ini)).join('')).join('')}</section>`;
}

// ---------- Para ver y escuchar ----------
const TIPO_AV = { pelicula: 'Película', documental: 'Documental', serie: 'Serie', concierto: 'Concierto filmado', video: 'Video en YouTube' };
const audiovisualDe = (tipo, id) => g.audiovisual.filter(x => (tipo === 'musico' ? x.musicos : x.corrientes).includes(id)).sort((a, b) => a.anio - b.anio);
function tarjetaAV(ctx, x, { conFichas = false } = {}) {
  const donde = (x.donde || []).map(w => (w.url ? `<a href="${esc(w.url)}" rel="noopener">${esc(w.texto)}</a>` : esc(w.texto)));
  const fichas = conFichas ? [...x.musicos.map(id => enlaceMusico(ctx, id)), ...x.corrientes.map(id => enlaceCorriente(ctx, id))] : [];
  return `<li class="av" data-tipo="${x.tipo}">
    <span class="av-tipo dato">${TIPO_AV[x.tipo]} · ${x.anio}</span>
    <strong class="av-titulo">${esc(x.titulo)}</strong>
    ${x.director || donde.length ? `<span class="av-meta">${x.director ? `Dirección: ${esc(x.director)}` : ''}${x.director && donde.length ? ' · ' : ''}${donde.length ? `Dónde verla: ${donde.join(', ')}` : ''}</span>` : ''}
    <p>${esc(x.descripcion)}</p>
    ${fichas.length ? `<p class="av-fichas">${unir(fichas)}</p>` : ''}
    ${x.youtube ? `<p class="av-acciones"><a class="boton boton-chico" href="${esc(x.youtube.url)}" rel="noopener">Ver en YouTube</a> <span class="dato">Canal oficial: ${esc(x.youtube.canal)}</span></p>` : ''}
  </li>`;
}
// Solo en las fichas que tienen películas, documentales o videos: en el resto queda el bloque de podcasts de siempre.
function bloqueVerYEscuchar(ctx, tipo, id, { numero } = {}) {
  const av = audiovisualDe(tipo, id);
  if (!av.length) return bloquePodcasts(ctx, tipo, id, { numero });
  const episodios = episodiosDe(g, tipo, id).slice(0, 4);
  const videos = av.filter(x => x.youtube);
  const filmes = av.filter(x => !x.youtube);
  const grupo = (titulo, cuerpo) => `<section class="av-grupo"><h3>${titulo}</h3>${cuerpo}</section>`;
  const cuerpo = `<div class="ver-y-escuchar podcasts-ficha">
    ${episodios.length ? grupo('Podcasts', `<ul class="episodios">${episodios.map(tarjetaEpisodio).join('')}</ul>`) : ''}
    ${videos.length ? grupo('Entrevistas y conciertos en YouTube', `<ul class="av-lista">${videos.map(x => tarjetaAV(ctx, x)).join('')}</ul>`) : ''}
    ${filmes.length ? grupo('Películas y documentales', `<ul class="av-lista">${filmes.map(x => tarjetaAV(ctx, x)).join('')}</ul>`) : ''}
    <p class="ayuda"><a href="${ctx.a(URL.audiovisual())}">Todo lo audiovisual del banco</a></p></div>`;
  return numero ? numerado(numero, cuerpo, 'Para ver y escuchar') : `<section class="bloque"><h2>Para ver y escuchar</h2>${cuerpo}</section>`;
}

// Bloques numerados 01, 02, 03 del afiche.
const numerado = (n, cuerpo, titulo = '') => `<section class="numerado"><span class="numerado-num" aria-hidden="true">${dos(n)}</span><div class="numerado-cuerpo">${titulo ? `<h2>${titulo}</h2>` : ''}${cuerpo}</div></section>`;

// Los discos importantes de un músico: los elegidos en discosEsenciales o, si no hay, sus discos clave y los que lidera.
function cincoDiscos(ctx, m) {
  const ids = m.discosEsenciales?.length ? m.discosEsenciales : [...new Set([...m.epocas.map(e => e.discoClave.disco), ...m.epocas.flatMap(e => e.discos)])];
  const lista = ids.map(id => g.por.disco.get(id)).filter(Boolean).slice(0, 5);
  if (!lista.length) return '';
  return `<section class="bloque cinco-discos"><h2>${lista.length === 5 ? 'Cinco discos' : 'Discos para empezar'}</h2><ol class="lista-resenas">${lista.map(d => `<li style="${tintaVars(corrienteDe(d))}">
    <a class="tapa-enlace" href="${ctx.a(URL.disco(d.id))}" tabindex="-1" aria-hidden="true">${tapaDe(d)}</a><div class="resena-cuerpo"><h3><a href="${ctx.a(URL.disco(d.id))}">${esc(d.titulo)}</a> ${rotuloEpoca(d)} <span class="dato">${anioDisco(d)}${d.sello ? ` · ${esc(d.sello)}` : ''}</span></h3>
    <p>${ctx.texto(d.comentario[0] || '')}</p>
    ${d.resenaExtensa?.length ? `<details><summary class="dato">Leer la reseña completa</summary>${d.resenaExtensa.map(p => `<p>${ctx.texto(p)}</p>`).join('')}</details>` : ''}
    <div class="resena-pie">${marcarDisco(d)}<a class="enlace-externo" href="${esc(enlaceSpotify(d).url)}" rel="noopener">${enlaceSpotify(d).texto}</a></div></div></li>`).join('')}</ol></section>`;
}

// Los géneros con "enfoques" en su genero.json suman ese dato a bandas y discos: filtro, listas y fichas.
const nombreEnfoque = x => g.enfoques?.find(e => e.id === x.enfoque)?.nombre || '';
const datoEnfoque = x => (nombreEnfoque(x) ? ` data-enfoque="${x.enfoque}"` : '');
const filtroEnfoque = () => (g.enfoques ? `<label>Enfoque <select name="enfoque"><option value="">Todos</option>${g.enfoques.map(e => `<option value="${e.id}">${esc(e.nombre)}</option>`).join('')}</select></label>\n        ` : '');

// Filtros de los géneros de bandas: sonido, etapa, país y enfoque, en Bandas y en Discos. También se eligen desde un link (?pais=canada).
const claveUrl = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-');
const conFrase = s => `${s.nombre}: ${s.frase}`; // el nombre de un sonido va siempre con su frase
const paisesDelDisco = d => [...new Set(d.lideres.flatMap(id => g.por.musico.get(id).paises))];
const datosDeFiltro = (sonido, etapas, paises) => `data-sonido="${sonido}" data-etapa="${etapas.join(' ')}" data-pais="${paises.map(claveUrl).join(' ')}"`;
const opcion = (v, n) => `<option value="${esc(v)}">${esc(n)}</option>`;
const filtrosDeBandas = () => `<label>Sonido <select name="sonido"><option value="">Todos</option>${g.sonidos.map(s => opcion(s.id, conFrase(s))).join('')}</select></label>
        <label>Etapa <select name="etapa"><option value="">Todas</option>${g.etapas.map(e => opcion(e.id, `${e.nombre} (${aniosDeEtapa(e)})`)).join('')}</select></label>
        <label>País <select name="pais"><option value="">Todos</option>${[...new Set(g.musicos.flatMap(m => m.paises))].sort((a, b) => a.localeCompare(b, 'es')).map(p => opcion(claveUrl(p), p)).join('')}</select></label>
        ${filtroEnfoque()}`;
const enlacePais = (ctx, p) => `<a href="${ctx.a(URL.musicos())}?pais=${claveUrl(p)}">${esc(p)}</a>`;
const enlaceEtapa = (ctx, id) => { const e = g.etapas.find(x => x.id === id); return `<a href="${ctx.a(URL.etapa(id))}">${esc(e.nombre)}</a>`; };
const enlaceSonido = (ctx, id) => `${enlaceCorriente(ctx, id)}: ${esc(g.por.corriente.get(id).frase)}`;
// Una recopilación muestra el año de edición y, al lado, cuándo se grabó: por eso puede estar en una etapa anterior.
const notaRecopilacion = d => (g.deBandas && d.compilacion ? ` · editado en ${d.edicion.anio}, grabado en ${rangoAnios(d.grabacion.desde, d.grabacion.hasta)}` : '');

function filaDisco(ctx, d) {
  const c = corrienteDe(d);
  return `<li class="fila-disco" style="${tintaVars(c)}" ${segun(`data-corriente="${esc(d.corrientes.join(' '))}"`, g.deBandas && datosDeFiltro(d.sonido, [d.etapa], paisesDelDisco(d)))} data-tipo="${d.tipo}" data-redescubrimiento="${d.redescubrimiento ? 'si' : 'no'}"${datoEnfoque(d)} data-marca-fila="${marca('disco', d.id)}">
    <a class="tapa-enlace" href="${ctx.a(URL.disco(d.id))}" tabindex="-1" aria-hidden="true">${tapaDe(d)}</a>
    <span class="fila-disco-cuerpo"><span><a class="fila-disco-titulo" href="${ctx.a(URL.disco(d.id))}">${esc(d.titulo)}</a>${d.redescubrimiento ? ` ${etiquetaRedescubrimiento(true)}` : ''}</span>
    <span class="fila-disco-meta"><span class="fila-disco-anio">${anioDisco(d)}</span> ${nombreEpoca(d) ? `<span class="fila-disco-epoca"${segun('', ` title="${esc(c.frase)}"`)}>${esc(nombreEpoca(d))}</span> · ` : ''}${esc(d.credito)}${d.sello ? ` · ${esc(d.sello)}` : ''} · ${d.formato === 'EP' ? 'EP' : d.tipo === 'vivo' ? 'en vivo' : 'estudio'}${notaRecopilacion(d)}${nombreEnfoque(d) ? ` · ${esc(nombreEnfoque(d).toLowerCase())}` : ''}</span>
    <span class="fila-disco-marca" data-marca-chip="${marca('disco', d.id)}"></span></span>
    <span class="fila-disco-acciones">${enlaceEscuchar(d)}${marcarDisco(d)}</span>
  </li>`;
}

// El jazz vocal no es una corriente sino una forma de tocar que atraviesa todas: se filtra por instrumento.
const INSTRUMENTOS = [['voz', 'Voz'], ['piano', 'Piano y teclados'], ['saxo', 'Saxo'], ['trompeta', 'Trompeta y fliscorno'], ['trombon', 'Trombón y tuba'], ['clarinete', 'Clarinete y flauta'], ['guitarra', 'Guitarra'], ['bajo', 'Contrabajo y bajo'], ['bateria', 'Batería y percusión'], ['vibrafono', 'Vibráfono'], ['organo', 'Órgano'], ['cuerdas', 'Violín, oud y otras cuerdas'], ['composicion', 'Composición y dirección'], ['grupo', 'Grupos']];
const FAMILIAS = { voz: /voz|canto/, piano: /piano|teclad|sintetiz|electr/, saxo: /saxo/, trompeta: /trompeta|corneta|flisc/, trombon: /tromb|tuba/, clarinete: /clarin|flaut|oboe/, guitarra: /guitarra/, bajo: /contrabajo|bajo/, bateria: /bater|percus|conga|tabla|timbal/, vibrafono: /vibr/, organo: /órgano|organo/, cuerdas: /viol|oud|arpa|bandone|sitar|acorde/, composicion: /compos|direcc|arreglo/, grupo: /grupo|trío|trio/ };
const familiasDe = m => Object.entries(FAMILIAS).filter(([, re]) => m.instrumentos.some(i => re.test(i.toLowerCase()))).map(([k]) => k);

// Un músico cuenta como visto si se lo marca a él o a algún disco suyo: la tarjeta lleva la lista de sus discos.
function tarjetaMusico(ctx, id) {
  const m = g.por.musico.get(id);
  const discos = discosDe(g, id).map(d => d.id);
  return `<li class="tarjeta-musico" ${g.deBandas ? datosDeFiltro(m.sonidos[0], m.etapasConDiscos, m.paises) : `data-corriente="${esc(m.corrientes.join(' '))}" data-instrumento="${esc(familiasDe(m).join(' '))}"`} data-discos-de="${esc(discos.join(' '))}"${datoEnfoque(m)}><a href="${ctx.a(URL.musico(id))}"><strong>${esc(m.nombre)}</strong><span>${esc(m.integrantes ? datosBanda(m) : vidaE(aniosVida(m), m.instrumentos[0]))}</span></a>${marcarMusico(m)}</li>`;
}

// ---------- Tapas de disco: las épocas ----------
const discosDeEpoca = c => g.discos.filter(d => d.corrientes.includes(c.id));
// En los géneros de bandas, los sonidos, las etapas y las escenas llevan la misma tapa: negra, con su dibujo en color.
const minuscula = s => s.charAt(0).toLowerCase() + s.slice(1);
const plural = (n, uno, muchos) => `${n} ${n === 1 ? uno : muchos}`;
const TAPAS = {
  sonido: s => ({ url: URL.corriente(s.id), datos: cuantos(s.musicos.length, discosDeEpoca(s).length), lema: s.frase, dibujo: dibujoDeSonido(g, s), extra: `<span class="sticker" data-progreso="${s.id}" aria-hidden="true"></span>` }),
  etapa: e => ({ url: URL.etapa(e.id), datos: `${aniosDeEtapa(e)} · ${plural(g.discos.filter(d => d.etapa === e.id).length, 'disco', 'discos')}`, lema: e.lema, dibujo: dibujoDeEtapa(g, e) }),
  escena: e => ({ url: URL.escena(e.id), datos: plural(e.bandas.length, 'banda', 'bandas'), lema: e.lema, dibujo: dibujoDeEscena(g, e) }),
};
function tapaNegra(ctx, tipo, x) {
  const t = TAPAS[tipo](x);
  return `<li><a class="tapa-negra" href="${ctx.a(t.url)}" style="${tintaVars(x)};--largo:${largoTitular(x.nombre)}"><span class="tapa-datos">${t.datos}</span>${t.dibujo}<strong>${esc(x.nombre)}</strong><span class="tapa-frase">${esc(minuscula(t.lema))}</span>${t.extra || ''}</a></li>`;
}
const tapasNegras = (ctx, tipo, lista) => `<ul class="tapas-negras">${lista.map(x => tapaNegra(ctx, tipo, x)).join('')}</ul>`;
function tapa(ctx, c) {
  return `<li class="tapa" style="${tintaVars(c)};--largo:${largoTitular(c.nombre)}"><a href="${ctx.a(URL.corriente(c.id))}">
    <span class="tapa-arriba"><span>N.º ${dos(numeroDe(c.id))}</span><span>${c.periodo.desde}–${finEpoca(c)}</span></span>
    <strong class="tapa-nombre">${esc(c.nombre)}</strong>
    <span class="tapa-lema">${esc(c.lema)}</span>
    <span class="sticker" data-progreso="${c.id}" aria-hidden="true"></span></a></li>`;
}
// Las épocas que conviven quedan una al lado de la otra: cada fila es una década de inicio.
function porDecada(corrientes) {
  const grupos = new Map();
  for (const c of [...corrientes].sort((x, y) => x.periodo.desde - y.periodo.desde || x.periodo.hasta - y.periodo.hasta)) {
    const d = Math.floor(c.periodo.desde / 10) * 10;
    if (!grupos.has(d)) grupos.set(d, []);
    grupos.get(d).push(c);
  }
  return [...grupos];
}
const grillaDeTapas = ctx => g.deBandas ? tapasNegras(ctx, 'sonido', g.sonidos) : `<div class="grilla-tapas">${porDecada(g.corrientes).map(([dec, lista]) => `<section class="fila-tapas" aria-label="Épocas que empiezan en los ${dec}"><h2 class="decada-rotulo">${dec}</h2><ul class="tapas">${lista.map(c => tapa(ctx, c)).join('')}</ul></section>`).join('')}</div>`;

// ---------- Mapas: una tapa por mapa de conexiones, en la portada del género ----------
// Se arma con los archivos de datos/<género>/mapas/, por orden alfabético. Sin mapas, no hay sección.
function seccionMapas(ctx) {
  if (!g.mapas.length) return '';
  const nombre = m => (m.musico ? g.por.musico.get(m.musico).nombre : m.titulo);
  const lista = [...g.mapas].sort((a, b) => nombre(a).localeCompare(nombre(b), 'es')).map((m, i) => {
    const ini = puntoDe(m.inicio, g, GENEROS);
    return { nombre: nombre(m), url: URL.mapa(m), discos: puntosDelMapa(m, g, GENEROS).length, caminos: `${m.lineas.length} ${m.lineas.length === 1 ? 'camino' : 'caminos'}`, desde: `empieza en ${tituloDe(ini)}`, dibujo: dibujoDeMapa(m), color: g.deBandas ? { tinta: tono(g.tintas, i, g.mapas.length) } : corrienteDe(ini.d) };
  });
  const tapas = g.deBandas
    ? `<ul class="tapas-negras">${lista.map(x => `<li><a class="tapa-negra" href="${ctx.a(x.url)}" style="${tintaVars(x.color)};--largo:${largoTitular(x.nombre)}"><span class="tapa-datos">${x.caminos} · ${x.discos} discos</span>${x.dibujo}<strong>${esc(x.nombre)}</strong><span class="tapa-frase">${esc(x.desde)}</span></a></li>`).join('')}</ul>`
    : `<ul class="tapas">${lista.map(x => `<li class="tapa tapa-mapa" style="${tintaVars(x.color)};--largo:${largoTitular(x.nombre)}"><a href="${ctx.a(x.url)}"><span class="tapa-arriba"><span>${x.caminos}</span><span>${x.discos} discos</span></span>${x.dibujo}<strong class="tapa-nombre">${esc(x.nombre)}</strong><span class="tapa-lema">${esc(x.desde)}</span></a></li>`).join('')}</ul>`;
  return `<section class="${g.deBandas ? 'grupo-tapas' : 'portada-mapas'}" aria-labelledby="mapas"><header><h2 id="mapas">Mapas</h2><p>Un disco lleva a otro: seguí a los músicos</p></header>${tapas}</section>`;
}

// ---------- Tu camino: la línea completa, de Orígenes a hoy ----------
// Sale gris desde el servidor; sitio.js la colorea con las marcas guardadas en el navegador.
const totalDeEpoca = c => discosDeEpoca(c).length + c.musicos.filter(id => g.por.musico.has(id)).length;
// Una sola línea fina y continua; las épocas paralelas (genero.json → caminoParalelas) van apenas desplazadas.
const metroInicial = ctx => `<ol class="metro-linea">${ORDEN.map(c => `<li class="parada sin-empezar${paralelas.has(c.id) ? ' paralela' : ''}" data-parada="${c.id}" style="${tintaVars(c)};--p:0">
  <span class="parada-punto" aria-hidden="true"></span>
  <a class="parada-nombre" href="${ctx.a(URL.corriente(c.id))}">${esc(c.nombre)}</a>
  <span class="parada-datos"><span class="parada-anios">${g.deBandas ? esc(c.frase) : `${c.periodo.desde}–${finEpoca(c)}`}</span> · <span data-parada-cuenta>0 de ${totalDeEpoca(c)}</span><span data-parada-fecha></span></span></li>`).join('')}</ol>
  <div class="metro-elegir" data-metro-elegir hidden></div>`;

// ---------- Comparación de dos corrientes ----------
function barrasDeTinta(corrientes, [ini, fin], ctx, { cruce, enlazar = true } = {}) {
  const pos = a => ((a - ini) / (fin - ini)) * 100;
  const decadas = [];
  for (let a = Math.ceil(ini / 5) * 5; a <= fin; a += 5) decadas.push(a);
  const orden = [...corrientes].sort((x, y) => x.periodo.desde - y.periodo.desde);
  let solape = '', notaSolape = '', margenCruce = 0;
  if (cruce && orden.length === 2) {
    const d = Math.max(orden[0].periodo.desde, orden[1].periodo.desde), h = Math.min(orden[0].periodo.hasta, orden[1].periodo.hasta);
    if (d < h) {
      solape = `<div class="tintas-cruce" style="left:${pos(d)}%;width:${pos(h) - pos(d)}%;background:${cruce}"><span>${d}–${h}<br>conviven</span></div>`;
      notaSolape = `<p class="tintas-nota dato">Conviven entre ${d} y ${h}.</p>`; margenCruce = pos(h) - pos(d);
    }
  }
  const barras = orden.map((c, i) => {
    const contenido = `<span class="tinta-nombre">${esc(c.nombre)}</span><span class="tinta-anios">c. ${rangoAnios(c.periodo.desde, c.periodo.hasta)}</span>`;
    const estilo = `${tintaVars(c)};left:${pos(c.periodo.desde)}%;width:${pos(c.periodo.hasta) - pos(c.periodo.desde)}%;top:${(i * 100) / orden.length}%;height:${100 / orden.length}%${i === 1 && margenCruce ? `;padding-left:calc(${margenCruce}% + 10px)` : ''}`;
    return enlazar ? `<a class="tinta" style="${estilo}" href="${ctx.a(URL.corriente(c.id))}">${contenido}</a>` : `<div class="tinta" style="${estilo}">${contenido}</div>`;
  }).join('');
  return `<div class="tintas" style="--filas:${orden.length}"><div class="tintas-marco">${barras}${solape}</div>
    <div class="tintas-escala" aria-hidden="true">${decadas.map(a => `<span style="left:${pos(a)}%">${a}</span>`).join('')}</div>${notaSolape}</div>`;
}

// ---------- Fuentes plegadas al pie ----------
function fuentesPlegadas(ctx, { respaldo = '', extra = [], cotejado = null } = {}) {
  const items = ctx.citas.map((id, i) => {
    const f = fuentes[id];
    return `<li id="fuente-${i + 1}">${f.url ? `<a href="${esc(f.url)}" rel="noopener">${esc(f.titulo)}</a>` : esc(f.titulo)}. Consultada el ${esc(f.consultada)}.</li>`;
  }).join('');
  const nRespaldo = (respaldo.match(/<li>/g) || []).length;
  const total = ctx.citas.length + nRespaldo + extra.reduce((n, x) => n + (x.n || 0), 0);
  if (!total && !extra.length) return '';
  const gioia = cotejado ?? ctx.citas.includes('gioia');
  return `<details class="fuentes" id="fuentes"><summary>Fuentes (${total})</summary>
    ${items ? `<ol>${items}</ol>` : ''}${respaldo}${extra.map(x => x.html).join('')}
    <p class="aviso-gioia">${gioia ? 'Texto propio, cotejado con <cite>Historia del jazz</cite>, de Ted Gioia.' : 'Texto propio.'} <a href="${ctx.a(URL.acerca())}">Sobre este banco</a>.</p></details>`;
}

// Los CSS, JS y datos propios llevan una versión calculada con su contenido: si el archivo cambia, cambia la dirección
// y el navegador no puede usar la copia vieja que tenga guardada. Los archivos ya están en dist/ cuando se arman las páginas.
const versiones = new Map();
function recurso(nombre) {
  if (!versiones.has(nombre)) versiones.set(nombre, createHash('sha256').update(fs.readFileSync(path.join(DIST, 'recursos', nombre))).digest('hex').slice(0, 10));
  return `recursos/${nombre}?v=${versiones.get(nombre)}`;
}

// El índice y el camino de cada género van en su archivo: indice.js es el del jazz e indice-post-rock.js, el del post-rock.
const propio = (f, x = g) => (x.id === 'jazz' ? f : f.replace('.', `-${x.id}.`));

// Las páginas del sitio que no son de un género (portada, Mis marcas, Sobre este banco, privacidad) van con `comun`:
// menú propio, buscador en todos los géneros y ningún género elegido.
function pagina(ruta, ctx, { titulo, descripcion, cuerpo, seccion, claseCuerpo = '', scripts = [], comun = false }) {
  if (cuerpo.includes('class="tapa-disco')) { cuerpo = SPRITE + cuerpo; scripts = [...scripts, 'portadas.js']; }
  if (cuerpo.includes('data-mapa ')) scripts = [...scripts, 'mapa.js'];
  const nav = comun ? [['Mis marcas', URL.marcas(), 'marcas'], ['Sobre este banco', URL.acerca(), 'acerca']] : g.deBandas ? [['Sonidos', URL.corrientes(), 'corrientes'], ['Etapas', URL.etapas(), 'etapas'], ['Bandas', URL.musicos(), 'musicos'], ['Discos', URL.discos(), 'discos'], ['Escenas', URL.escenas(), 'escenas'], ['Mis marcas', `${URL.marcas()}#${g.id}`, 'marcas']] : [['Épocas', URL.corrientes(), 'corrientes'], ['Músicos', URL.musicos(), 'musicos'], ['Discos', URL.discos(), 'discos'], ['Regiones', URL.regiones(), 'regiones'], ['Audiovisual', URL.audiovisual(), 'audiovisual'], ['Comparar', URL.comparaciones(), 'comparar'], ['Mis marcas', `${URL.marcas()}#${g.id}`, 'marcas']];
  const html = `<!doctype html>
<html lang="es-AR" data-raiz="${ctx.raiz}"${comun ? ' data-comun' : g.id === 'jazz' ? '' : ` data-genero="${g.id}"`}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}${titulo === SITIO ? '' : g.id === 'jazz' ? ` · ${SITIO}` : `${titulo === g.nombre ? '' : ` · ${g.nombre}`} · ${SITIO}`}</title>
<meta name="robots" content="noindex">
<meta name="description" content="${esc(sinCitas(descripcion))}">
<script>try{if(localStorage.getItem('banco-musica:tema')==='oscuro')document.documentElement.dataset.theme='dark'}catch(e){}</script>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='16' fill='%2316130f'/%3E%3Ccircle cx='16' cy='16' r='6' fill='%23c2301f'/%3E%3Ccircle cx='16' cy='16' r='1.5' fill='%23f2e8d5'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=League+Gothic&display=swap">
<link rel="stylesheet" href="${ctx.a(recurso('estilos.css'))}">${g.id === 'jazz' ? '' : `\n<link rel="stylesheet" href="${ctx.a(recurso(`${g.id}.css`))}">`}
</head>
<body class="${claseCuerpo}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cabecera">
  <a class="marca-sitio" href="${ctx.raiz || './'}">Banco de <span>música</span></a>
  <nav class="cambio-genero" aria-label="Géneros">${PUBLICADOS.map(x => `<a href="${ctx.a(`${x.id}/`)}"${!comun && x === g ? ' aria-current="true"' : ''}>${esc(x.nombre)}</a>`).join('')}</nav>
  <nav aria-label="Principal"><ul>${nav.map(([t, u, s]) => `<li><a href="${ctx.a(u)}"${s === seccion ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav>
  <div class="herramientas">
    <div class="buscador" role="search">
      <label class="oculto" for="buscar">Buscar en el banco</label>
      <input id="buscar" type="search" placeholder="${comun ? 'Disco, músico, banda…' : segun('Disco, músico, época…', 'Disco, banda, sonido…')}" autocomplete="off" aria-controls="resultados" aria-expanded="false">
      <ul id="resultados" class="resultados" hidden></ul>
    </div>
    <button type="button" class="tema" data-tema aria-pressed="false">Oscuro</button>
  </div>
</header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie">
  <p>${SITIO}. Datos de <a href="https://musicbrainz.org" rel="noopener">MusicBrainz</a>, <a href="https://www.discogs.com" rel="noopener">Discogs</a> y <a href="https://www.wikipedia.org" rel="noopener">Wikipedia</a>. Textos propios. Portadas: <a href="https://coverartarchive.org" rel="noopener">Cover Art Archive</a>. Los derechos son de sus dueños. <a href="${ctx.a(URL.acerca())}">Sobre este banco</a>. <a href="${ctx.a(URL.privacidad())}">Privacidad</a>.</p>
  <p class="en-construccion">En construcción: se suman ${comun ? 'músicos, bandas' : segun('músicos', 'bandas')}, discos y enlaces todo el tiempo.</p>
</footer>
${(comun ? PUBLICADOS : [g]).map(x => `<script src="${ctx.a(recurso(propio('indice.js', x)))}"></script>`).join('\n')}
<script src="${ctx.a(recurso('buscador.js'))}"></script>${comun ? '' : `
<script src="${ctx.a(recurso(propio('camino.js')))}"></script>`}
<script src="${ctx.a(recurso('renombres.js'))}"></script>
<script src="${ctx.a(recurso('marcas.js'))}"></script>${CUENTA ? `
<script src="${ctx.a(recurso('cuenta-config.js'))}"></script>
<script src="${ctx.a(recurso('cuenta.js'))}"></script>` : ''}${scripts.map(s => `\n<script src="${ctx.a(recurso(s))}"></script>`).join('')}
<script src="${ctx.a(recurso('sitio.js'))}"></script>
</body>
</html>
`;
  const destino = path.join(DIST, ruta, 'index.html');
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, html);
}

// Lo que hay cargado hoy en un género, contado de los datos.
const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
function cantidades(id) {
  const x = GENEROS.find(y => y.id === id);
  return x.deBandas ? `${x.sonidos.length} sonidos · ${miles(x.musicos.length)} bandas · ${miles(x.discos.length)} discos` : `${x.corrientes.length} épocas · ${miles(x.musicos.length)} músicos · ${miles(x.discos.length)} discos`;
}

// ---------- Páginas ----------
// En la portada del sitio, un género de bandas lleva el dibujo de su sonido con más discos.
function dibujoDeGenero(id) {
  const x = GENEROS.find(y => y.id === id); if (!x?.deBandas) return '';
  const cuenta = s => x.discos.filter(d => d.sonido === s.id).length;
  return dibujoDeSonido(x, [...x.sonidos].sort((a, b) => cuenta(b) - cuenta(a))[0]);
}

const construir = {
  inicio() {
    const ruta = '';
    const ctx = nuevoContexto(ruta);
    pagina(ruta, ctx, {
      comun: true, titulo: SITIO, descripcion: `Un banco para aprender géneros musicales, con fichas conectadas de músicos, bandas y discos. Hoy, ${unir(PUBLICADOS.map(x => x.nombre.toLowerCase()))}.`,
      cuerpo: `<section class="portada"><h1>${SITIO}</h1><p>Fichas conectadas para aprender un género disco por disco.</p>
      <ul class="generos">${generos.map(x => PUBLICADOS.some(p => p.id === x.id)
        ? `<li><a class="genero-${x.id}" href="${ctx.a(`${x.id}/`)}">${dibujoDeGenero(x.id)}<strong>${esc(x.nombre)}</strong><span>${esc(x.lema)}</span><span class="dato">${cantidades(x.id)}</span>${x.nota ? `<span class="genero-nota">${esc(x.nota)}</span>` : ''}</a></li>`
        : `<li class="inactivo"><strong>${esc(x.nombre)}</strong><span class="dato">${esc(x.lema)}</span></li>`).join('')}</ul></section>`,
    });
  },

  genero() {
    if (g.deBandas) return portadaDeBandas();
    const ruta = URL.genero();
    const ctx = nuevoContexto(ruta);
    pagina(ruta, ctx, {
      titulo: 'Jazz', descripcion: 'El camino del jazz, época por época.', claseCuerpo: 'inicio-jazz',
      cuerpo: `<header class="genero-cabeza"><h1>Jazz</h1><p>El camino del jazz</p>${botonPlaylist('recorrido', 'Escuchar el recorrido completo en Spotify')}</header>
      ${grillaDeTapas(ctx)}
      <p class="presentacion">${g.corrientes.length} épocas, de Nueva Orleans a hoy. Cada tapa abre una época con su historia, sus músicos y sus discos.</p>
      ${seccionMapas(ctx)}
      <section class="camino" aria-labelledby="titulo-camino"><h2 id="titulo-camino">Tu camino</h2>
        <p class="ayuda">Cada parada toma su color cuando marcás algo de esa época y se llena cuando la marcás como estudiada. Con tus puntajes se arma <a href="${ctx.a(URL.marcas())}#${g.id}">tu perfil de escucha</a>.</p>
        <div class="metro" data-metro>${metroInicial(ctx)}</div>
      </section>`,
    });
  },

  corrientes() {
    if (g.deBandas) return categorias.sonidos();
    const ruta = URL.corrientes();
    const ctx = nuevoContexto(ruta);
    pagina(ruta, ctx, {
      titulo: 'Épocas', descripcion: 'Las épocas del jazz, ordenadas por el año en que empiezan.', seccion: 'corrientes',
      cuerpo: `<header class="encabezado" style="--largo:6"><h1>Épocas</h1><p>${g.corrientes.length} épocas, ordenadas por el año en que empiezan. Las que conviven en el tiempo quedan una al lado de la otra.</p></header>
      ${grillaDeTapas(ctx)}`,
    });
  },

  corriente(c) {
    if (g.deBandas) return categorias.sonido(c);
    const ruta = URL.corriente(c.id);
    const ctx = nuevoContexto(ruta);
    const hijas = g.corrientes.filter(x => x.deriva.includes(c.id));
    const padres = c.deriva.map(id => enlaceCorriente(ctx, id)).concat(c.derivaPendiente.map(esc));
    const discos = g.discos.filter(d => d.corrientes.includes(c.id)).sort((a, b) => anioDisco(a) - anioDisco(b));
    const comparaciones = g.comparaciones.filter(x => x.a === c.id || x.b === c.id);
    let n = 0;
    const bloques = [
      numerado(++n, `<div class="lectura">${c.texto.map(p => `<p>${ctx.texto(p)}</p>`).join('')}
        <p class="legado"><strong>Qué dejó.</strong> ${ctx.texto(c.legado)}</p>
        ${padres.length || hijas.length ? `<p>${padres.length ? `Viene de ${unir(padres)}.` : ''}${hijas.length ? ` De acá sale ${unir(hijas.map(x => enlaceCorriente(ctx, x.id)))}.` : ''}</p>` : ''}</div>`, 'La historia'),
      numerado(++n, `<ul class="suena">${c.suena.map(s => `<li>${ctx.texto(s)}</li>`).join('')}</ul>`, 'Cómo suena'),
      c.discosEsenciales.length ? numerado(++n, `<ol class="esenciales">${c.discosEsenciales.map(e => {
        const d = g.por.disco.get(e.disco);
        return `<li class="esencial" style="${tintaVars(corrienteDe(d))}"><a class="tapa-enlace" href="${ctx.a(URL.disco(d.id))}" tabindex="-1" aria-hidden="true">${tapaDe(d)}</a><div class="esencial-cuerpo"><span class="dato">${esc(d.credito)} · ${anioDisco(d)}</span><h3><a href="${ctx.a(URL.disco(d.id))}">${esc(d.titulo)}</a></h3><p>${ctx.texto(e.porque)}</p><div class="resena-pie">${marcarDisco(d)}${enlaceEscuchar(d)}</div></div></li>`;
      }).join('')}</ol>`, 'Para empezar') : '',
      numerado(++n, `<ul class="lista-musicos">${c.musicos.filter(id => g.por.musico.has(id)).map(id => tarjetaMusico(ctx, id)).join('')}</ul>
        `, 'Músicos'),
      discos.length ? numerado(++n, lineaDeTiempo(ctx, c, discos), 'Línea de tiempo') : '',
      numerado(++n, `<p class="ayuda">${discos.length} discos. Marcá los que vas escuchando: tu camino se llena con ellos.</p>${listaDiscos(ctx, discos)}`, 'Los discos'),
      bloqueVerYEscuchar(ctx, 'corriente', c.id, { numero: ++n }),
    ].filter(Boolean).join('');
    // "Época estudiada" está arriba, en el afiche, y otra vez al final. No hace falta marcar todos los discos.
    const botonEstudiada = `<button type="button" class="boton-completar" data-completar="${marca('corriente', c.id)}" data-completar-titulo="${esc(c.nombre)}" aria-pressed="false">Época estudiada</button>`;
    pagina(ruta, ctx, {
      titulo: c.nombre, descripcion: `${c.lema}. ${sinCitas(c.texto[0])}`, seccion: 'corrientes',
      cuerpo: `<div style="${tintaVars(c)}">
      <header class="afiche">
        <p class="afiche-datos dato"><span>N.º ${dos(numeroDe(c.id))} de ${g.corrientes.length}</span><span>${esc(c.lugares.join(' · '))}</span></p>
        <p class="afiche-anios" aria-label="De ${c.periodo.desde} a ${finEpoca(c)}">${c.periodo.desde}–${hastaHoy(c) ? 'hoy' : String(c.periodo.hasta).slice(2)}</p>
        <h1 style="--largo:${largoTitular(c.nombre)}">${esc(c.nombre)}</h1>
        <p class="afiche-lema">${esc(c.lema)}</p>
        <div class="afiche-banda" aria-hidden="true"></div>
        <div class="completar-arriba">${botonEstudiada}<span class="completar-fecha dato" data-completar-fecha></span>${botonPlaylist(c.id, 'Escuchar esta época en Spotify')}</div>
        <ol class="hitos-linea" aria-label="Fechas clave">${c.hitos.map(h => `<li><span class="hito-fecha dato">${esc(h.fecha)}</span><p>${ctx.texto(h.texto)}</p></li>`).join('')}</ol>
      </header>
      ${bloques}
      ${comparaciones.map(x => `<a class="comparar-enlace" href="${ctx.a(URL.comparacion(x.id))}"><span class="dato">Comparar</span> ${esc(x.titulo)}</a>`).join('')}
      <section class="completar" aria-label="Estado de la época">
        ${botonEstudiada}
        <p class="completar-fecha dato" data-completar-fecha></p>
        <p class="ayuda">No hace falta marcar todos los discos: tocalo cuando sientas que la estudiaste. Se puede desmarcar.</p>
      </section>
      ${fuentesPlegadas(ctx, { respaldo: bloqueRespaldo(c) })}
      </div>`,
    });
  },

  musicos() {
    if (g.deBandas) return listaDeBandas();
    const ruta = URL.musicos();
    const ctx = nuevoContexto(ruta);
    const orden = [...g.musicos].sort((a, b) => (a.nacimiento.anio ?? 9999) - (b.nacimiento.anio ?? 9999) || a.nombre.localeCompare(b.nombre));
    pagina(ruta, ctx, {
      titulo: 'Músicos', descripcion: 'Músicos organizados por épocas, con cinco discos para cada uno.', seccion: 'musicos',
      cuerpo: `<header class="encabezado" style="--largo:7"><h1>Músicos</h1><p>${g.musicos.length} músicos y grupos, ordenados por año de nacimiento. Cada ficha recorre la carrera por épocas y propone cinco discos.</p></header>
      <form class="filtros" data-filtros-musicos aria-label="Filtrar músicos">
        <label>Época <select name="corriente"><option value="">Todas</option>${ORDEN.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
        <label>Instrumento <select name="instrumento"><option value="">Todos</option>${INSTRUMENTOS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
        <output class="filtros-cuenta" aria-live="polite" data-cuenta-musicos></output>
      </form>
      <ul class="lista-musicos" data-lista-musicos>${orden.map(m => tarjetaMusico(ctx, m.id)).join('')}</ul>`,
    });
  },

  musico(m) {
    if (g.deBandas) return fichaDeBanda(m);
    const ruta = URL.musico(m.id);
    const ctx = nuevoContexto(ruta);
    const propios = new Set(m.epocas.flatMap(e => [e.discoClave.disco, ...e.discos]));
    const otros = discosDe(g, m.id).filter(d => !propios.has(d.id));
    const socios = tocoCon(g, m.id);
    const principal = m.corrientes.length ? g.por.corriente.get(m.corrientes[0]) : NEUTRA;
    const spotify = m.spotify || `https://open.spotify.com/search/${encodeURIComponent(m.nombre)}/artists`;
    const discos = discosDe(g, m.id).map(d => d.id);
    pagina(ruta, ctx, {
      titulo: m.nombre, descripcion: m.resumen, seccion: 'musicos',
      cuerpo: `<div style="${tintaVars(principal)}">
      <header class="heroe-musico">
        <p class="heroe-anios dato">${esc(vidaE(aniosVida(m), unir(m.instrumentos)))}</p>
        <h1 style="--largo:${largoTitular(m.nombre)}">${esc(m.nombre)}</h1>
        ${m.redescubrimiento ? `<p>${etiquetaRedescubrimiento(true)}</p>` : ''}
        <p class="heroe-datos">${m.nacimiento.lugar ? `Nació en ${esc(m.nacimiento.lugar)}. ` : ''}${m.apodo ? `Le decían ${esc(m.apodo)}. ` : ''}${m.corrientes.length ? `${m.corrientes.length === 1 ? 'Época' : 'Épocas'}: ${unir(m.corrientes.map(c => enlaceCorriente(ctx, c)))}. ` : ''}${m.regiones.length ? `Regiones: ${unir(m.regiones.map(r => enlaceRegion(ctx, r)))}.` : ''}</p>
        <div class="afiche-banda" aria-hidden="true"></div>
        <div class="musico-acciones" data-discos-de="${esc(discos.join(' '))}">${marcarMusico(m)}<a class="boton boton-chico" href="${esc(spotify)}" rel="noopener">${m.spotify ? 'Abrir en Spotify' : 'Buscar en Spotify'}</a></div>
      </header>
      <div class="lectura bloque"><p class="entrada">${ctx.texto(m.resumen)}</p>
      ${m.redescubrimiento ? `<p class="nota-datos"><strong>Por qué es un redescubrimiento.</strong> ${ctx.texto(m.redescubrimiento.motivo)}</p>` : ''}</div>
      ${actividadDe(m.id).map(e => `<p class="nota-datos lectura"><strong>Última actividad documentada: ${e.ultimaActividad}.</strong> ${ctx.texto(`${e.detalle}${e.fuentes.map(f => `[^${f}]`).join('')}`)}</p>`).join('')}
      ${g.mapas.filter(x => x.musico === m.id).map(x => mapaDeConexiones(ctx, x)).join('')}
      ${m.epocas.length ? `<section class="bloque" aria-label="Carrera por épocas"><h2>Su carrera</h2><div class="epocas">
        ${m.epocas.map(e => {
          const clave = g.por.disco.get(e.discoClave.disco);
          const sp = enlaceSpotify(clave);
          return `<article class="epoca" style="${tintaVars(corrienteDe(clave))}">
            <header class="epoca-cabeza"><span class="epoca-anios">${rangoAnios(e.desde, e.hasta)}</span><h3>${esc(e.titulo)}</h3></header>
            <div class="epoca-cuerpo">${e.texto ? `<p>${ctx.texto(e.texto)}</p>` : ''}
            <div class="disco-clave"><a class="tapa-enlace" href="${ctx.a(URL.disco(clave.id))}" tabindex="-1" aria-hidden="true">${tapaDe(clave)}</a><div>${rotuloEpoca(clave)}<span class="dato">Disco clave · ${anioDisco(clave)}${clave.sello ? ` · ${esc(clave.sello)}` : ''}</span>
              <h4><a href="${ctx.a(URL.disco(clave.id))}">${esc(clave.titulo)}</a></h4>
              <p>${ctx.texto(e.discoClave.explicacion)}</p>
              <a class="enlace-externo" href="${esc(sp.url)}" rel="noopener">${sp.texto}</a></div>
            </div>
            ${e.discos.length ? `<span class="rotulo">El resto de esta época</span>${listaDiscos(ctx, e.discos.map(id => g.por.disco.get(id)))}` : ''}
            </div></article>`;
        }).join('')}</div></section>` : ''}
      ${cincoDiscos(ctx, m)}
      ${bloqueVerYEscuchar(ctx, 'musico', m.id)}
      ${otros.length ? `<section class="bloque"><h2>También toca en</h2>${listaDiscos(ctx, otros)}</section>` : ''}
      ${socios.length ? `<section class="bloque"><h2>Tocó con</h2><p class="ayuda">Sale de los discos cargados, no de toda su carrera.</p><ul class="socios">${socios.map(s => `<li>${enlaceMusico(ctx, s.id)} <span>${s.n} ${s.n === 1 ? 'disco' : 'discos'}</span></li>`).join('')}</ul></section>` : ''}
      <p class="discografia-completa"><a class="boton" href="${esc(spotify)}" rel="noopener">Ir a la discografía completa${m.spotify ? '' : ' (búsqueda en Spotify)'}</a></p>
      ${fuentesPlegadas(ctx, { respaldo: bloqueRespaldo(m) })}
      </div>`,
    });
  },

  discos() {
    const ruta = URL.discos();
    const ctx = nuevoContexto(ruta);
    const orden = [...g.discos].sort((a, b) => anioDisco(a) - anioDisco(b) || a.titulo.localeCompare(b.titulo));
    pagina(ruta, ctx, {
      titulo: 'Discos', descripcion: segun('Discos con año, sello, músicos, época y link para escuchar.', 'Discos con año, sello, músicos, productor, estudio y link para escuchar.'), seccion: 'discos',
      cuerpo: `<header class="encabezado" style="--largo:6"><h1>Discos</h1><p>${g.discos.length} discos, ordenados por año de edición.</p></header>
      <form class="filtros" data-filtros aria-label="Filtrar discos">
        ${g.deBandas ? filtrosDeBandas() : `<label>Época <select name="corriente"><option value="">Todas</option>${ORDEN.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
        <label>Tipo <select name="tipo"><option value="">Todos</option><option value="estudio">Estudio</option><option value="vivo">En vivo</option></select></label>
        <label>Etiqueta <select name="redescubrimiento"><option value="">Todas</option><option value="si">Redescubrimientos</option></select></label>
`}        <label>Marcas <select name="marca"><option value="">Todos</option><option value="pendiente">Sin escuchar</option><option value="escuchado">Escuchados</option></select></label>
        <output class="filtros-cuenta" aria-live="polite" data-cuenta></output>
      </form>
      ${listaDiscos(ctx, orden, ' data-lista-filtrable')}`,
    });
  },

  // La ficha de un disco es la contratapa de un LP: catálogo, sello, año, formato, músicos y temas.
  disco(d) {
    const ruta = URL.disco(d.id);
    const ctx = nuevoContexto(ruta);
    const c = corrienteDe(d);
    const sp = enlaceSpotify(d);
    const grabado = d.grabacion.detalle || rangoAnios(d.grabacion.desde, d.grabacion.hasta);
    const editado = d.edicion.detalle || `${d.edicion.anio}`;
    const enlacesFuente = [
      d.ids.musicbrainz && ['MusicBrainz', `https://musicbrainz.org/release-group/${d.ids.musicbrainz}`],
      d.ids.discogsMaster && ['Discogs', `https://www.discogs.com/master/${d.ids.discogsMaster}`],
      d.ids.wikipedia && ['Wikipedia', `https://en.wikipedia.org/wiki/${d.ids.wikipedia}`],
      d.ids.wikidata && ['Wikidata', `https://www.wikidata.org/wiki/${d.ids.wikidata}`],
    ].filter(Boolean);
    const dato = (t, v) => v ? `<div><dt>${t}</dt><dd>${v}</dd></div>` : '';
    const notas = `${d.comentario.map(p => `<p>${ctx.texto(p)}</p>`).join('')}
      ${d.resenaExtensa?.length ? `<span class="rotulo">En detalle</span>${d.resenaExtensa.map(p => `<p>${ctx.texto(p)}</p>`).join('')}` : ''}
      ${d.redescubrimiento ? `<p class="nota-datos"><strong>Por qué es un redescubrimiento.</strong> ${ctx.texto(d.redescubrimiento.motivo)}</p>` : ''}
      ${d.corrienteNota ? `<p class="nota-datos"><strong>Por qué está en ${segun('esta época', 'este sonido')}.</strong> ${ctx.texto(d.corrienteNota)}</p>` : ''}`;
    const respaldo = bloqueRespaldo(d);
    const extra = [
      enlacesFuente.length && { n: enlacesFuente.length, html: `<h3>Ficha en</h3><p>${enlacesFuente.map(([t, u]) => `<a href="${esc(u)}" rel="noopener">${t}</a>`).join(' · ')}</p>` },
      d.discrepancias.length && { n: 0, html: `<h3>Dónde no coinciden las fuentes</h3><ul>${d.discrepancias.map(x => `<li>${ctx.texto(x.texto)}</li>`).join('')}</ul>` },
      d.temas?.length && { n: 0, html: `<p class="ayuda">La lista de temas sale de <a href="${d.temasUrl || `https://musicbrainz.org/release/${d.temasEdicion}`}" rel="noopener">${d.temasUrl ? 'su página en Bandcamp' : 'esta edición en MusicBrainz'}</a>.</p>` },
    ].filter(Boolean);
    pagina(ruta, ctx, {
      titulo: `${d.titulo} (${d.credito})`, descripcion: sinCitas(d.comentario[0]), seccion: 'discos',
      cuerpo: `<div style="${tintaVars(c)}"><article class="contratapa">
      <div class="contratapa-banda">
        <span class="catalogo">${esc([d.catalogo, d.sello, d.edicion.anio].filter(Boolean).join(' · '))}</span>
        <span class="formato">${d.formato === 'EP' ? 'EP' : d.tipo === 'vivo' ? 'EN VIVO' : 'ESTUDIO'}${d.compilacion ? ' · RECOPILACIÓN' : ''}</span>
      </div>
      <header class="heroe-disco">
        <div class="heroe-titulo"><h1 style="--largo:${largoTitular(d.titulo)}">${esc(d.titulo)}</h1><p class="credito">${g.deBandas ? d.lideres.reduce((t, id) => t.replace(esc(g.por.musico.get(id).nombre), () => enlaceMusico(ctx, id)), esc(d.credito)) : esc(d.credito)}</p></div>
        <div class="heroe-tapa">${tapaDe(d, { clase: 'grande', alt: `Portada de ${d.titulo}` })}
          <div class="heroe-escuchar"><a class="boton" href="${esc(sp.url)}" rel="noopener">${sp.texto}</a></div></div>
        ${d.redescubrimiento ? etiquetaRedescubrimiento() : ''}
      </header>
      <div class="contratapa-grilla">
        <div class="notas-tapa lectura">${d.compilacion ? `<p class="nota-datos">${textoRecopilacion(ctx, d)}</p>` : ''}${notas}
          ${d.discoteca ? '<p class="ayuda">Viene de la discoteca personal de quien arma el banco.</p>' : ''}${sp.fuera ? `<p class="ayuda">${esc(d.spotify.motivo)}${d.spotify.alternativas.slice(1).map(a => ` <a href="${esc(a.url)}" rel="noopener">${esc(a.texto)}</a>.`).join('')}</p>` : sp.verificado ? (d.spotify.dentroDe ? '<p class="ayuda">En Spotify se escucha dentro de una recopilación.</p>' : '') : '<p class="ayuda">Todavía no confirmamos un álbum exacto en Spotify, así que este link abre una búsqueda.</p>'}
        </div>
        <div class="columna-datos">
          <section class="marcas-disco" data-marca="${marca('disco', d.id)}" data-marca-titulo="${esc(d.titulo)}" aria-label="Tus marcas">
            <h2>Tus marcas</h2>
            <label class="marca-escuchado"><input type="checkbox" data-campo="escuchado"> Ya lo escuché</label>
            <fieldset class="marca-puntaje"><legend>Puntaje</legend>
              <div class="estrellas">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-puntaje="${n}" aria-pressed="false" aria-label="${n} ${n === 1 ? 'estrella' : 'estrellas'} de 5"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.85 6 6.55.8-4.83 4.55 1.25 6.5L12 17.3l-5.82 3.15 1.25-6.5L2.6 9.4l6.55-.8z"/></svg></button>`).join('')}</div>
              <p class="ayuda" data-puntaje-ayuda hidden>Para borrar el puntaje, tocá la misma estrella otra vez.</p>
            </fieldset>
            <label class="marca-nota">Nota <textarea data-campo="nota" rows="3" maxlength="2000"></textarea></label>
            <ul class="notas-anteriores" data-notas-anteriores hidden></ul>
            <p class="ayuda">Se guarda en este navegador y, si entraste con Google, en tu cuenta. <a href="${ctx.a(URL.marcas())}">Mis marcas</a>.</p>
          </section>
          <section${d.musicos.length ? '' : ' hidden'}><span class="rotulo">Músicos</span>
            <ul class="personal">${d.musicos.map(m => `<li><span class="personal-nombre">${m.musico ? enlaceMusico(ctx, m.musico) : esc(m.nombre)}</span> <span class="personal-instrumento">${esc(m.instrumento)}${m.nota ? `, ${esc(m.nota.charAt(0).toLowerCase() + m.nota.slice(1))}` : ''}</span></li>`).join('')}</ul>
            ${d.personalNota && !/falta cargar/i.test(d.personalNota) ? `<p class="ayuda">${ctx.texto(d.personalNota)}</p>` : ''}</section>
          ${d.temas?.length ? `<section><span class="rotulo">Temas</span><ol class="temas">${d.temas.map(t => `<li><span>${esc(t.titulo)}</span><span class="duracion">${duracion(t.duracion)}</span></li>`).join('')}</ol></section>` : ''}
          <section><span class="rotulo">Ficha</span><dl class="ficha">
            ${g.deBandas && !d.grabacion.detalle && !d.compilacion ? '' : dato('Grabado', esc(grabado))}
            ${dato('Editado', esc(editado))}
            ${g.deBandas ? `${dato('Sello', esc(d.sello))}${dato('Producción', esc(unir(d.produccion || [])))}${dato('Ingeniería de sonido', esc(d.ingenieria))}${dato((d.estudios || []).length > 1 ? 'Estudios' : 'Estudio', (d.estudios || []).map(esc).join('<br>'))}` : ''}${dato('Lugar', esc(d.lugar))}
            ${g.deBandas ? `${dato('Sonido', enlaceSonido(ctx, d.sonido))}${dato('Etapa', enlaceEtapa(ctx, d.etapa))}${dato(paisesDelDisco(d).length > 1 ? 'Países' : 'País', unir(paisesDelDisco(d).map(p => enlacePais(ctx, p))))}` : dato('Época', d.corrientes.length ? unir(d.corrientes.map(x => enlaceCorriente(ctx, x))) : esc(d.corrientePendiente))}${nombreEnfoque(d) ? dato('Enfoque', esc(nombreEnfoque(d))) : ''}
            ${d.regiones?.length ? dato('Región', unir(d.regiones.filter(x => g.por.region.has(x)).map(x => enlaceRegion(ctx, x)))) : ''}
          </dl></section>
        </div>
      </div>
      </article>
      ${bloquePodcasts(ctx, 'disco', d.id)}
      ${fuentesPlegadas(ctx, { respaldo, extra, cotejado: false })}</div>`,
    });
  },

  regiones() {
    const ruta = URL.regiones();
    const ctx = nuevoContexto(ruta);
    pagina(ruta, ctx, {
      titulo: 'Regiones', descripcion: 'El jazz, abierto por regiones del mundo.', seccion: 'regiones',
      cuerpo: `<header class="encabezado" style="--largo:8"><h1>Regiones</h1><p>El jazz no es una sola historia. Cada región tiene sus sellos, sus pioneros y su escena actual.</p></header>
      <ul class="lista-regiones">${g.regiones.map(r => `<li><a href="${ctx.a(URL.region(r.id))}"><strong>${esc(r.nombre)}</strong><span>${esc(r.resumen)}</span></a></li>`).join('')}</ul>`,
    });
  },

  region(r) {
    const ruta = URL.region(r.id);
    const ctx = nuevoContexto(ruta);
    const discos = g.discos.filter(d => r.discos.includes(d.id) || d.regiones?.includes(r.id)).sort((a, b) => anioDisco(a) - anioDisco(b));
    pagina(ruta, ctx, {
      titulo: r.nombre, descripcion: r.resumen, seccion: 'regiones',
      cuerpo: `<header class="heroe-region"><p class="heroe-anios dato">Jazz del mundo</p><h1 style="--largo:${largoTitular(r.nombre)}">${esc(r.nombre)}</h1><p class="heroe-lema">${esc(r.resumen)}</p></header>
      <div class="lectura bloque">${r.texto.map(p => `<p>${ctx.texto(p)}</p>`).join('')}
      ${r.corrientes.length ? `<p>Épocas relacionadas: ${unir(r.corrientes.filter(c => g.por.corriente.has(c)).map(c => enlaceCorriente(ctx, c)))}.</p>` : ''}</div>
      ${r.sellos?.length ? `<section class="bloque"><h2>Sellos y lugares</h2><ul class="sellos">${r.sellos.map(s => `<li><strong>${esc(s.nombre)}</strong><span>${ctx.texto(s.texto)}</span></li>`).join('')}</ul></section>` : ''}
      ${r.escenaActual?.length ? `<section class="bloque"><h2>Escena actual</h2><p class="ayuda">Músicos activos hoy, con su última actividad que pudimos documentar.</p><ul class="escena">${r.escenaActual.map(e => `<li><div class="escena-cabeza"><a class="escena-nombre" href="${ctx.a(URL.musico(e.musico))}">${esc(e.nombre)}</a><span class="dato">${esc(e.instrumento)}${e.base ? ` · ${esc(e.base)}` : ''}</span></div><p>${ctx.texto(`${e.detalle}${e.fuentes.map(f => `[^${f}]`).join('')}`)}</p><p class="escena-actividad">Última actividad documentada: ${e.ultimaActividad}</p></li>`).join('')}</ul></section>` : ''}
      <section class="bloque"><h2>Músicos</h2>${r.musicos.length ? `<ul class="lista-musicos">${r.musicos.filter(id => g.por.musico.has(id)).map(id => tarjetaMusico(ctx, id)).join('')}</ul>` : ''}
</section>
      ${discos.length ? `<section class="bloque"><h2>Discos</h2>${listaDiscos(ctx, discos)}</section>` : ''}
      ${bloquePodcasts(ctx, 'region', r.id)}
      ${fuentesPlegadas(ctx)}`,
    });
  },

  comparaciones() {
    const ruta = URL.comparaciones();
    const ctx = nuevoContexto(ruta);
    pagina(ruta, ctx, {
      titulo: 'Comparar', descripcion: 'Dos épocas frente a frente.', seccion: 'comparar',
      cuerpo: `<header class="encabezado" style="--largo:8"><h1>Comparar</h1><p>Dos épocas frente a frente, con discos para escuchar en paralelo. Solo están las comparaciones que ayudan a entender.</p></header>
      <ul class="lista-regiones">${g.comparaciones.map(x => `<li><a href="${ctx.a(URL.comparacion(x.id))}"><strong>${esc(x.titulo)}</strong><span>${esc(x.intro)}</span></a></li>`).join('')}</ul>`,
    });
  },

  comparacion(x) {
    const ruta = URL.comparacion(x.id);
    const ctx = nuevoContexto(ruta);
    const a = g.por.corriente.get(x.a), b = g.por.corriente.get(x.b);
    const cruzan = musicosEnAmbas(g, x.a, x.b);
    const ini = Math.floor((Math.min(a.periodo.desde, b.periodo.desde) - 4) / 5) * 5;
    const fin = Math.ceil((Math.max(a.periodo.hasta, b.periodo.hasta) + 4) / 5) * 5;
    const celda = (corr, p) => {
      const d = g.por.disco.get(p.disco); const sp = enlaceSpotify(d);
      return `<div class="escucha-lado" style="${tintaVars(corr)}"><span class="escucha-corriente">${esc(corr.nombre)}</span><strong>"${esc(p.tema)}"</strong><span>de <a href="${ctx.a(URL.disco(d.id))}">${esc(d.titulo)}</a>, grabado en ${rangoAnios(d.grabacion.desde, d.grabacion.hasta)}</span><a class="enlace-externo" href="${esc(sp.url)}" rel="noopener">${sp.texto}</a></div>`;
    };
    pagina(ruta, ctx, {
      titulo: x.titulo, descripcion: x.intro, seccion: 'comparar',
      cuerpo: `<header class="heroe-comparar"><h1 class="oculto">${esc(x.titulo)}: comparación</h1>${barrasDeTinta([a, b], [ini, fin], ctx, { cruce: x.tintaCruce })}</header>
      <div class="lectura bloque"><p class="entrada">${ctx.texto(x.intro)}</p></div>
      <section class="bloque"><h2>Frente a frente</h2>
        <div class="tabla-scroll" tabindex="0" role="region" aria-label="Tabla comparativa"><table class="comparativa">
          <thead><tr><td></td><th scope="col" style="${tintaVars(a)}">${esc(a.nombre)}</th><th scope="col" style="${tintaVars(b)}">${esc(b.nombre)}</th></tr></thead>
          <tbody>${x.ejes.map(e => `<tr><th scope="row">${esc(e.eje)}</th><td>${ctx.texto(e.a)}</td><td>${ctx.texto(e.b)}</td></tr>`).join('')}</tbody>
        </table></div></section>
      <section class="bloque"><h2>Escuchá en paralelo</h2>
        ${x.escuchaParalela.map(p => `<div class="escucha"><div class="escucha-pares">${celda(a, p.a)}${celda(b, p.b)}</div><p class="escucha-consigna">${ctx.texto(p.consigna)}</p></div>`).join('')}
      </section>
      <section class="bloque"><h2>Quiénes cruzan de un lado al otro</h2>
        <p class="ayuda">Músicos que aparecen en discos de las dos épocas, según lo cargado hasta ahora.</p>
        <ul class="lista-musicos">${cruzan.map(id => tarjetaMusico(ctx, id)).join('')}</ul>
      </section>
      ${fuentesPlegadas(ctx)}`,
    });
  },

  podcasts() {
    const ruta = URL.podcasts();
    const ctx = nuevoContexto(ruta);
    const orden = [...g.podcasts].sort((a, b) => b.episodios.length - a.episodios.length);
    const total = g.episodios.length;
    const exactos = g.episodios.filter(e => e.spotify.estado === 'verificado').length;
    const verificados = g.episodios.filter(e => e.verificacion.estado === 'verificado').length;
    pagina(ruta, ctx, {
      titulo: 'Podcasts', descripcion: 'Podcasts y episodios de jazz, sobre todo en español, conectados con cada ficha.', seccion: 'podcasts',
      cuerpo: `<header class="encabezado" style="--largo:8"><h1>Podcasts</h1><p>${total} episodios de ${orden.length} programas, todos con link exacto de Spotify (${exactos}) o de YouTube (${total - exactos}). Los que estaban solo en otras plataformas o tenían el link roto quedaron afuera. Links comprobados: ${verificados} de ${total}.</p></header>
      <section class="bloque"><h2>Programas</h2><ul class="programas">${orden.map(p => `<li><strong>${esc(p.nombre)}</strong><span class="episodio-meta">${p.episodios.length} episodios${p.conductor ? ` · ${esc(p.conductor)}` : ''}${p.idioma === 'es' ? ' · en español' : ''}</span><p>${esc(p.descripcion)}</p><p class="episodio-acciones">${p.spotify ? `<a class="boton boton-chico" href="${esc(p.spotify)}" rel="noopener">Abrir en Spotify</a>` : ''}${p.web ? ` <a href="${esc(p.web)}" rel="noopener">Sitio del programa</a>` : ''}</p></li>`).join('')}</ul></section>
      <section class="bloque"><h2>Episodios</h2>
        <form class="filtros" data-filtros-episodios aria-label="Filtrar episodios">
          <label>Programa <select name="programa"><option value="">Todos</option>${orden.map(p => `<option value="${esc(p.id)}">${esc(p.nombre)}</option>`).join('')}</select></label>
          <label>Spotify <select name="spotify"><option value="">Todos</option><option value="verificado">Link exacto</option></select></label>
          <output class="filtros-cuenta" aria-live="polite" data-cuenta-episodios></output>
        </form>
        <ul class="episodios" data-lista-episodios>${[...g.episodios].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).map(tarjetaEpisodio).join('')}</ul>
      </section>`,
    });
  },

  marcas() {
    const ruta = URL.marcas();
    const ctx = nuevoContexto(ruta);
    pagina(ruta, ctx, {
      comun: true, titulo: 'Mis marcas', descripcion: 'Lo que escuchaste, tus puntajes y tus notas de cada género, guardados en este navegador.', seccion: 'marcas',
      scripts: ['qrcode.js', 'perfil.js'],
      cuerpo: `<header class="encabezado" style="--largo:5"><h1>Mis marcas</h1><p>Lo que escuchaste, tus puntajes, tus notas y lo que ya estudiaste, género por género. Se guarda en este navegador y, si entrás con Google, también en tu cuenta. Los demás visitantes no lo ven (<a href="${ctx.a(URL.privacidad())}">Privacidad</a>).</p></header>
      <div class="elegir-genero" role="group" aria-label="Elegí un género">${PUBLICADOS.map((x, i) => `<button type="button" data-ver-genero="${x.id}" aria-pressed="${!i}">${esc(x.nombre)} <span class="dato" data-cuenta-genero="${x.id}"></span></button>`).join('')}</div>
      ${PUBLICADOS.map((x, i) => `<section class="bloque perfil" id="perfil-${x.id}" data-de-genero="${x.id}" data-perfil="${recurso(propio('perfil.json', x))}" aria-labelledby="perfil-titulo-${x.id}"${i ? ' hidden' : ''}>
        <h2 id="perfil-titulo-${x.id}">Tu perfil de escucha · ${esc(x.nombre)}</h2>
        <div data-perfil-cuerpo><p class="ayuda">Se calcula con tus puntajes, acá en el navegador.</p></div>
      </section>`).join('\n      ')}
      <section class="bloque panel-marcas">
        <section class="recibir-marcas" data-recibir hidden tabindex="-1" aria-labelledby="recibir-titulo">
          <h2 id="recibir-titulo">Marcas que llegan de otro dispositivo</h2>
          <p data-recibir-texto></p>
          <div class="panel-acciones">
            <button type="button" class="boton" data-recibir-accion="combinar">Combinar</button>
            <button type="button" class="boton boton-secundario" data-recibir-accion="reemplazar">Reemplazar</button>
            <button type="button" class="boton boton-secundario" data-recibir-accion="cancelar">No hacer nada</button>
          </div>
          <p class="ayuda" data-recibir-ayuda>Combinar suma todo: si una marca está en los dos lados, gana el cambio más reciente de cada dato y se conservan todas las notas distintas. Reemplazar deja solo las que llegan; las de este navegador quedan guardadas como respaldo.</p>
        </section>
${CUENTA ? `<section class="cuenta" data-cuenta-panel hidden aria-labelledby="cuenta-titulo">
          <h2 id="cuenta-titulo">Tu cuenta</h2>
          <div data-cuenta-fuera>
            <p>Opcional. Si entrás con Google, tus marcas se guardan también en tu cuenta y se sincronizan solas entre tus dispositivos. Sin cuenta, todo sigue funcionando como hasta ahora.</p>
            <button type="button" class="boton" data-cuenta-entrar>Entrar con Google</button>
            <p class="ayuda">Se guardan tu mail, tu nombre de Google y tus marcas, con tus notas. Los demás visitantes no las ven (<a href="${ctx.a(URL.privacidad())}">Privacidad</a>).</p>
          </div>
          <div data-cuenta-dentro hidden>
            <p>Entraste como <strong data-cuenta-quien></strong>. Tus marcas se sincronizan solas.</p>
            <p class="ayuda" role="status" data-cuenta-estado></p>
            <p class="cuenta-motivo" data-cuenta-motivo></p>
            <div class="panel-acciones">
              <button type="button" class="boton boton-secundario" data-cuenta-sincronizar>Sincronizar ahora</button>
              <button type="button" class="boton boton-secundario" data-cuenta-salir>Salir</button>
            </div>
            <p class="ayuda">Al salir, tus marcas quedan en este navegador.</p>
          </div>
          <p class="ayuda" role="alert" data-cuenta-aviso></p>
        </section>` : ''}
        <p class="aviso-local"><strong>Sin cuenta, tus marcas se guardan solo en este navegador.</strong> Exportalas cada tanto como respaldo: si borrás los datos de navegación, se pierden. <span data-ultima-exportacion></span></p>
        <div class="panel-acciones">
          <button type="button" class="boton" data-exportar>Exportar mis marcas</button>
          <label class="boton boton-secundario">Importar marcas<input class="oculto" type="file" accept="application/json,.json" data-importar></label>
          <button type="button" class="boton boton-secundario" data-llevar aria-expanded="false" aria-controls="llevar">Llevar mis marcas a otro dispositivo</button>
        </div>
        <p class="estado-marcas" role="status" data-estado-marcas></p>
        <section class="llevar-marcas" id="llevar" data-llevar-panel hidden aria-labelledby="llevar-titulo">
          <h2 id="llevar-titulo">Llevar mis marcas a otro dispositivo</h2>
          <p>Escaneá el código con el teléfono o abrí el link en el otro dispositivo. Las marcas viajan dentro del link, sin servidor ni cuenta. Allá te va a preguntar si las querés combinar con las que ya tenga o reemplazarlas.</p>
          <div class="llevar-cuerpo">
            <div class="llevar-qr" data-llevar-qr></div>
            <div class="llevar-link">
              <label for="llevar-link">Link con tus marcas</label>
              <input id="llevar-link" type="text" readonly data-llevar-link>
              <div class="panel-acciones">
                <button type="button" class="boton boton-chico" data-llevar-copiar>Copiar link</button>
                <button type="button" class="boton boton-chico boton-secundario" data-llevar-compartir hidden>Compartir…</button>
              </div>
              <p class="ayuda" data-llevar-nota></p>
              <p class="ayuda">Quien tenga este link ve tus marcas y tus notas. Mandalo solo a vos.</p>
            </div>
          </div>
        </section>
      </section>
      ${PUBLICADOS.map((x, i) => `<section class="bloque" id="marcas-${x.id}" data-de-genero="${x.id}" aria-labelledby="marcas-titulo-${x.id}"${i ? ' hidden' : ''}><h2 id="marcas-titulo-${x.id}">Tus marcas · ${esc(x.nombre)}</h2>
        <p class="ayuda" data-resumen-marcas="${x.id}"></p>
        <ul class="lista-marcas" data-lista-marcas="${x.id}"></ul>
        <p class="vacio" data-vacio-marcas="${x.id}" hidden>Todavía no marcaste nada de ${esc(x.nombre.toLowerCase())}. ${x.deBandas ? `Entrá a un <a href="${ctx.a(`${x.id}/sonidos/`)}">sonido</a>` : `Entrá a una <a href="${ctx.a(`${x.id}/corrientes/`)}">época</a>`} y marcá los discos que ya escuchaste.</p>
      </section>`).join('\n      ')}`,
    });
  },

  // Todo lo audiovisual junto: películas, documentales, series, conciertos, videos y episodios de podcast.
  audiovisual() {
    const ruta = URL.audiovisual();
    const ctx = nuevoContexto(ruta);
    const orden = [...g.audiovisual].sort((a, b) => a.anio - b.anio || a.titulo.localeCompare(b.titulo));
    const episodios = [...g.episodios].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    const tipos = Object.entries(TIPO_AV).filter(([t]) => orden.some(x => x.tipo === t));
    pagina(ruta, ctx, {
      titulo: 'Audiovisual', descripcion: 'Películas, documentales, conciertos filmados, videos de canales oficiales y podcasts sobre jazz.', seccion: 'audiovisual',
      cuerpo: `<header class="encabezado" style="--largo:11"><h1>Audiovisual</h1><p>${orden.length} películas, documentales, series y videos, y ${episodios.length} episodios de podcast. De YouTube solo entran canales oficiales o con permiso.</p></header>
      <form class="filtros" data-filtros-av aria-label="Filtrar por tipo">
        <label>Tipo <select name="tipo"><option value="">Todo</option>${tipos.map(([t, n]) => `<option value="${t}">${n}${t === 'video' ? '' : 's'}</option>`).join('')}<option value="podcast">Episodios de podcast</option></select></label>
        <output class="filtros-cuenta" aria-live="polite" data-cuenta-av></output>
      </form>
      <ul class="av-lista av-todo" data-lista-av>${orden.map(x => tarjetaAV(ctx, x, { conFichas: true })).join('')}
      ${episodios.map(e => { const a = accesoEpisodio(e); return `<li class="av" data-tipo="podcast"><span class="av-tipo dato">Podcast${e.fecha ? ` · ${esc(fechaCorta(e.fecha))}` : ''}</span><strong class="av-titulo">${esc(e.titulo)}</strong><span class="av-meta">${esc(e.programa.nombre)}${e.duracionMin ? ` · ${e.duracionMin} min` : ''}</span><p class="av-acciones"><a class="boton boton-chico" href="${esc(a.url)}" rel="noopener">${a.texto}</a></p></li>`; }).join('')}</ul>
      <p class="ayuda"><a href="${ctx.a(URL.podcasts())}">Ver los podcasts por programa</a></p>`,
    });
  },

  // "Sobre este banco": el criterio de selección y todas las fuentes juntas.
  acerca() {
    const ruta = URL.acerca();
    const ctx = nuevoContexto(ruta);
    const cuenta = (x, f) => x.discos.filter(f).length;
    // Las fuentes que solo usa un género sin publicar no se cuentan todavía.
    const usa = x => { const t = JSON.stringify([x.corrientes, x.etapas, x.escenas, x.musicos, x.discos]); return id => t.includes(`"${id}"`) || t.includes(`[^${id}]`); };
    const [si, no] = [true, false].map(p => GENEROS.filter(x => (x.publicado !== false) === p).map(usa));
    const visibles = Object.entries(fuentes).filter(([id]) => !no.some(u => u(id)) || si.some(u => u(id)));
    const porNivel = NIVEL_ORDEN.map(n => [n, visibles.filter(([, f]) => f.nivel === n).sort((a, b) => a[1].titulo.localeCompare(b[1].titulo))]);
    pagina(ruta, ctx, {
      comun: true, seccion: 'acerca', titulo: 'Sobre este banco', descripcion: 'De dónde salen los datos y los textos, con qué criterio se eligen y todas las fuentes consultadas.',
      cuerpo: `<header class="encabezado" style="--largo:6"><h1>Sobre este banco</h1><p>Cómo se elige lo que entra, de dónde salen los datos y todas las fuentes consultadas.</p></header>
      ${numerado(1, `<div class="lectura">
        <p>El banco junta discos, músicos y bandas conectados entre sí. Hoy tiene dos géneros, y cada uno se recorre a su manera: ${unir(PUBLICADOS.map(x => `<a href="${ctx.a(`${x.id}/`)}">${esc(x.nombre.toLowerCase())}</a>${x.deBandas ? ', por sonidos, etapas, bandas y escenas' : ', por épocas, músicos y regiones'}`), '; y ')}. Los dos siguen creciendo.</p>
        <p>La prioridad es el volumen: un disco, un músico o una banda entra con una fuente, y si todavía no tiene una segunda queda marcado internamente como "sin verificar", sin que se note en el sitio.</p>
        <h3>En el jazz</h3>
        <p>Cuando hay opiniones, primero buscamos las de otros músicos, como el blog de Ethan Iverson y los Blindfold Test de DownBeat; después críticos, como el Substack de Ted Gioia, y especialistas regionales. La referencia principal del proyecto es <cite>Historia del jazz</cite>, de Ted Gioia, con la que se cotejan las épocas por capítulo y página.</p>
        <p>La etiqueta <em>Redescubrimiento</em> marca discos o músicos poco conocidos que esas fuentes reivindican, y siempre explica el motivo.</p>
        <h3>En el post-rock</h3>
        <p>Se parte de una lista revisada banda por banda, que suma la discoteca de quien hace el banco. Los sonidos son nombres propios de este sitio, pensados para escuchar: dicen cómo suena una banda, no de dónde es ni en qué año tocaba. De eso se ocupan las escenas y las etapas. De las bandas con poca información hay fichas cortas, y cuando no se sabe qué toca alguien, la ficha lo dice.</p></div>`, 'El criterio')}
      ${numerado(2, `<div class="lectura">
        <p>Los años, sellos y músicos se cotejan con MusicBrainz, Discogs y Wikipedia; en las bandas chicas, también con su Bandcamp. Cuando no coinciden, la ficha del disco lo dice. Cada disco guarda por separado cuándo se grabó y cuándo se editó.</p>
        <p>Tienen un link exacto de Spotify ${unir(PUBLICADOS.map(x => `${miles(cuenta(x, d => d.spotify.estado === 'verificado'))} de los ${miles(x.discos.length)} discos de ${esc(x.nombre.toLowerCase())}`))}. Los demás abren una búsqueda o llevan a otro sitio, como YouTube o el Bandcamp de la banda.</p>
        <p>Las portadas salen del <a href="https://coverartarchive.org" rel="noopener">Cover Art Archive</a>, un proyecto de MusicBrainz e Internet Archive: el banco no las copia, las muestra desde ahí. Sus derechos son de sus dueños. Hoy tienen portada ${unir(PUBLICADOS.map(x => `${miles(cuenta(x, d => d.portada))} discos de ${esc(x.nombre.toLowerCase())}`))}; los demás llevan una tapa propia, con el color de su época o de su sonido. Las listas de temas salen de MusicBrainz y, si ahí no están, del Bandcamp de la banda.</p>
        <p>Las siluetas de los mapas de escenas salen de <a href="https://github.com/topojson/world-atlas" rel="noopener">world-atlas</a>, con datos de <a href="https://www.naturalearthdata.com" rel="noopener">Natural Earth</a>, y de <a href="https://github.com/topojson/us-atlas" rel="noopener">us-atlas</a>, con datos de la <a href="https://www.census.gov" rel="noopener">Oficina del Censo de Estados Unidos</a>. Las coordenadas de las ciudades son de <a href="https://www.wikidata.org" rel="noopener">Wikidata</a>.</p>
        <p>Los textos son propios y no copian a ninguna fuente. Las notas no se ven en el texto: cada ficha las reúne al pie, en "Fuentes".</p></div>`, 'Los datos y los textos')}
      ${numerado(3, `<p class="ayuda">${visibles.length} fuentes, agrupadas por tipo.</p>${porNivel.filter(([, l]) => l.length).map(([n, l]) => `<h3>${NIVEL_TEXTO[n]} · ${l.length}</h3><ul class="lista-fuentes">${l.map(([, f]) => `<li>${f.url ? `<a href="${esc(f.url)}" rel="noopener">${esc(f.titulo)}</a>` : esc(f.titulo)}</li>`).join('')}</ul>`).join('')}`, 'Todas las fuentes')}
      ${numerado(4, `<div class="lectura"><p>Lo que marcás se guarda en tu navegador. Si querés, podés entrar con tu cuenta de Google desde Mis marcas: tus marcas se guardan también ahí y se sincronizan entre tus dispositivos. Sin cuenta, el sitio no recibe nada. Desde <a href="${ctx.a(URL.marcas())}">Mis marcas</a> podés exportarlo, importarlo o llevarlo a otro dispositivo con un link o un código QR.</p></div>`, 'Tus marcas')}`,
    });
  },
};

// ---------- Géneros de bandas ----------
// Mismas piezas que el jazz; cambian la portada, la lista y la ficha principal, que es la de la banda (scripts/bandas.mjs).
function portadaDeBandas() {
  const ruta = URL.genero(), ctx = nuevoContexto(ruta);
  pagina(ruta, ctx, {
    titulo: g.nombre, descripcion: g.intro, claseCuerpo: 'inicio-genero',
    cuerpo: `<header class="tope"><h1>${esc(g.nombre)}</h1><div><p class="tope-lema">${esc(g.lema)}</p><p class="tope-intro">${esc(g.intro)}</p>${botonPlaylist(g.id, 'Escuchar el recorrido completo en Spotify')}</div></header>
      ${[['sonido', 'Por sonido', 'Cómo suena', g.sonidos], ['etapa', 'Por etapa', 'Cuándo pasó', g.etapas], ['escena', 'Por escena', 'Dónde creció', g.escenas]].map(([tipo, titulo, bajada, lista]) => `<section class="grupo-tapas" aria-labelledby="por-${tipo}"><header><h2 id="por-${tipo}">${titulo}</h2><p>${bajada}</p></header>${tapasNegras(ctx, tipo, lista)}</section>`).join('')}
      ${seccionMapas(ctx)}
      <section class="camino" aria-labelledby="titulo-camino"><h2 id="titulo-camino">Tu camino</h2>
        <p class="ayuda">Una parada por sonido. Toma su color cuando marcás algo de ese sonido y se llena cuando lo marcás como estudiado. Con tus puntajes se arma <a href="${ctx.a(URL.marcas())}#${g.id}">tu perfil de escucha</a>.</p>
        <div class="metro" data-metro>${metroInicial(ctx)}</div>
      </section>`,
  });
}
function listaDeBandas() {
  const ruta = URL.musicos(), ctx = nuevoContexto(ruta);
  const orden = [...g.musicos].sort((a, b) => a.actividad[0].desde - b.actividad[0].desde || a.nombre.localeCompare(b.nombre));
  pagina(ruta, ctx, {
    titulo: 'Bandas', descripcion: `Bandas de ${g.nombre.toLowerCase()}, con integrantes, historia y discos.`, seccion: 'musicos',
    cuerpo: `<header class="encabezado" style="--largo:6"><h1>Bandas</h1><p>${g.musicos.length} bandas, ordenadas por año de formación. Cada ficha dice quién tocó qué y cuándo, cuenta la historia por etapas y elige un disco clave.</p></header>
      <form class="filtros" data-filtros-musicos aria-label="Filtrar bandas">
        ${filtrosDeBandas()}        <output class="filtros-cuenta" aria-live="polite" data-cuenta-musicos></output>
      </form>
      <ul class="lista-musicos" data-lista-musicos>${orden.map(m => tarjetaMusico(ctx, m.id)).join('')}</ul>`,
  });
}
function fichaDeBanda(m) {
  const ruta = URL.musico(m.id), ctx = nuevoContexto(ruta);
  const discos = discosDe(g, m.id).sort((a, b) => anioDisco(a) - anioDisco(b) || a.titulo.localeCompare(b.titulo));
  pagina(ruta, ctx, {
    titulo: m.nombre, descripcion: m.resumen, seccion: 'musicos',
    cuerpo: paginaBanda({ g, m, dibujoChico: id => { const s = g.por.corriente.get(id); return `<span class="dibujo-chico" style="--tinta-d:${s.tinta}">${dibujoDeSonido(g, s)}</span>`; }, ctx, discos, enfoque: nombreEnfoque(m), URL, esc, unir, largoTitular, tintaVars, corrienteDe, enlaceMusico, enlaceSonido, enlaceEtapa, enlacePais, marcarMusico, marcarDisco, tapaDe, enlaceEscuchar, listaDiscos,
      mapas: g.mapas.filter(x => x.musico === m.id).map(x => mapaDeConexiones(ctx, x)).join(''),
      fuentes: () => fuentesPlegadas(ctx, { respaldo: bloqueRespaldo(m), cotejado: false }) }),
  });
}

const categorias = paginasDeSonidos({ genero: () => g, fondoDe: (tipo, x) => fondoDe[tipo](g, x), pagina, nuevoContexto, URL, marca, esc, sinCitas, largoTitular, tintaVars, numerado, tapaDe, corrienteDe, marcarDisco, enlaceEscuchar, listaDiscos, tarjetaMusico, lineaDeTiempo, grillaDeTapas, fuentesPlegadas, bloqueRespaldo, dos });

construir.mapa = m => {
  const ruta = URL.mapa(m);
  const ctx = nuevoContexto(ruta);
  pagina(ruta, ctx, {
    titulo: `Mapa de ${m.titulo}`, descripcion: `Los discos de ${m.titulo} y los que salen de ahí, unidos por los músicos que comparten.`,
    cuerpo: `<header class="encabezado" style="--largo:${largoTitular(m.titulo)}"><h1>${esc(m.titulo)}</h1></header>${mapaDeConexiones(ctx, m)}`,
  });
};

for (const [nombre, legal] of Object.entries(PAGINAS_LEGALES)) construir[nombre] = () => {
  const ruta = URL[nombre]();
  const ctx = nuevoContexto(ruta);
  pagina(ruta, ctx, {
    comun: true, titulo: legal.titulo, descripcion: legal.descripcion,
    cuerpo: `<header class="encabezado" style="--largo:${largoTitular(legal.titulo)}"><h1>${esc(legal.titulo)}</h1><p>${esc(legal.descripcion)}</p></header><div class="lectura legal">${legal.cuerpo(ctx.a, URL)}</div>`,
  });
};

function indiceDeBusqueda() {
  const item = (tipo, titulo, sub, url, extra = '') => ({ tipo, titulo, sub, url, claves: `${titulo} ${sub} ${extra}` });
  const conAlias = (x, alias) => (alias ? { ...x, alias } : x); // otro nombre con el que también se lo busca
  const discosDeCada = new Map(g.musicos.map(m => [m.id, discosDe(g, m.id).length]));
  return [
    ...g.corrientes.map(c => conAlias(item(segun('Época', 'Sonido'), c.nombre, c.lema, URL.corriente(c.id), (c.alias || []).join(' ')), (c.alias || []).join(' '))),
    ...(g.etapas || []).map(e => item('Etapa', e.nombre, `${aniosDeEtapa(e)} · ${e.lema}`, URL.etapa(e.id))),
    ...(g.escenas || []).map(e => item('Escena', e.nombre, e.lema, URL.escena(e.id))),
    ...[...g.musicos].sort((a, b) => discosDeCada.get(b.id) - discosDeCada.get(a.id)).map(m => m.integrantes ? conAlias(item('Banda', m.nombre, datosBanda(m), URL.musico(m.id), m.integrantes.map(x => x.nombre).join(' ')), m.alias) : conAlias(item('Músico', m.nombre, vidaE(aniosVida(m), m.instrumentos.join(', ')), URL.musico(m.id), m.apodo || ''), m.apodo)),
    ...g.discos.map(d => item('Disco', d.titulo, `${d.credito}, ${d.edicion.anio}`, URL.disco(d.id), `${(d.alias || []).join(' ')} ${d.sello || ''} ${d.musicos.map(m => m.nombre).join(' ')}${g.deBandas ? ` ${[...(d.produccion || []), ...(d.estudios || []), d.formato || ''].join(' ')}` : ''} ${d.tipo === 'vivo' ? 'en vivo' : 'estudio'} ${d.redescubrimiento ? 'redescubrimiento' : ''}`)),
    ...g.mapas.map(m => item('Mapa', `Mapa de ${m.titulo}`, 'Discos unidos por los músicos que comparten', URL.mapa(m), 'conexiones')),
    ...g.regiones.map(r => item('Región', r.nombre, r.resumen, URL.region(r.id))),
    ...g.regiones.flatMap(r => (r.escenaActual || []).map(e => item('Escena actual', e.nombre, `${e.instrumento} · ${r.nombre}`, URL.musico(e.musico)))),
    ...g.comparaciones.map(x => item('Comparación', x.titulo, 'Dos épocas frente a frente', URL.comparacion(x.id))),
    ...g.podcasts.map(p => item('Podcast', p.nombre, p.descripcion, URL.podcasts())),
    ...g.audiovisual.map(x => item(TIPO_AV[x.tipo], x.titulo, `${x.anio}${x.director ? ` · ${x.director}` : ''}`, URL.audiovisual(), x.musicos.map(id => g.por.musico.get(id).nombre).join(' '))),
    ...g.episodios.map(e => item('Episodio', e.titulo, e.programa.nombre, URL.podcasts(), e.temas.join(' '))),
  ];
}

// Datos para "Tu camino": las épocas, con sus discos y músicos, y los discos de cada músico (para el "visto por un disco").
function datosDelCamino() {
  const corrientes = ORDEN.map(c => ({
    id: c.id, nombre: c.nombre, url: URL.corriente(c.id), ...(g.deBandas ? { frase: c.frase } : { desde: c.periodo.desde, hasta: finEpoca(c) }),
    ...coloresDe(c),
    deriva: c.deriva, discos: g.discos.filter(d => d.corrientes.includes(c.id)).map(d => d.id), musicos: c.musicos.filter(id => g.por.musico.has(id)),
  }));
  const musicos = Object.fromEntries(g.musicos.map(m => [m.id, discosDe(g, m.id).map(d => d.id)]));
  return g.deBandas ? { sonidos: corrientes, musicos, prefijo: g.prefijo } : { corrientes, musicos };
}

// Datos para "Tu perfil de escucha" (Mis marcas): lo justo para calcular gustos y recomendaciones en el navegador.
// Se baja solo en esa página. Las direcciones de discos y músicos se arman en el navegador con el id. El instrumento de un disco es el de su líder en ese disco (o el principal del músico).
const NO_INSTRUMENTO = /^(composición|arreglos|dirección|producción|grupo|colectivo|letras|teoría|sellos|locutor|quinteto|piano trío)/;
// La región del disco; si no la tiene cargada, la de sus líderes.
const regionesDelDisco = d => {
  const propias = g.regiones.filter(r => r.discos.includes(d.id) || d.regiones?.includes(r.id)).map(r => r.id);
  return propias.length ? propias : [...new Set(d.lideres.flatMap(id => g.por.musico.get(id)?.regiones || []))];
};
function datosDelPerfil() {
  const instrumentoDe = (d, id) => {
    const enDisco = d.musicos.find(x => x.musico === id)?.instrumento;
    const lista = [...String(enDisco || '').split(/,| y /), ...(g.por.musico.get(id)?.instrumentos || [])].map(s => s.trim().toLowerCase()).filter(s => s && !NO_INSTRUMENTO.test(s));
    return lista[0] || null;
  };
  const importantes = new Set([...g.corrientes.flatMap(c => c.discosEsenciales.map(e => e.disco)), ...g.musicos.flatMap(m => m.epocas.map(e => e.discoClave.disco))]);
  const discos = Object.fromEntries(g.discos.map(d => [d.id, {
    t: d.titulo, n: d.credito, a: anioDisco(d), l: d.lideres.filter(id => g.por.musico.has(id)),
    ...(d.corrientes.length ? { c: d.corrientes } : {}), r: regionesDelDisco(d),
    i: [...new Set(d.lideres.map(id => instrumentoDe(d, id)).filter(Boolean))], ...(importantes.has(d.id) ? { e: 1 } : {}),
  }]));
  for (const d of Object.values(discos)) for (const k of ['l', 'r', 'i']) if (!d[k].length) delete d[k];
  return {
    corrientes: Object.fromEntries(g.corrientes.map(c => [c.id, { n: c.nombre, u: URL.corriente(c.id) }])),
    regiones: Object.fromEntries(g.regiones.map(r => [r.id, { n: r.nombre, u: URL.region(r.id) }])),
    musicos: Object.fromEntries(g.musicos.map(m => [m.id, m.nombre])),
    discos,
  };
}

// Lo mismo para un género de bandas: sonidos, países y etapas en el lugar de épocas, regiones e instrumentos.
function perfilDeBandas() {
  const importantes = new Set([...g.sonidos.flatMap(s => s.discosEsenciales.map(e => e.disco)), ...g.musicos.map(m => m.discoClave.disco)]);
  const paises = [...new Set(g.musicos.flatMap(m => m.paises))];
  return {
    corrientes: Object.fromEntries(g.sonidos.map(s => [s.id, { n: s.nombre, u: URL.corriente(s.id) }])),
    regiones: Object.fromEntries(paises.map(p => [claveUrl(p), { n: p, u: `${URL.musicos()}?pais=${claveUrl(p)}` }])),
    etapas: Object.fromEntries(g.etapas.map(e => [e.id, { n: e.nombre, u: URL.etapa(e.id) }])),
    musicos: Object.fromEntries(g.musicos.map(m => [m.id, m.nombre])),
    discos: Object.fromEntries(g.discos.map(d => [d.id, { t: d.titulo, n: d.credito, a: anioDisco(d), l: d.lideres, c: [d.sonido], r: paisesDelDisco(d).map(claveUrl), i: [d.etapa], ...(importantes.has(d.id) ? { e: 1 } : {}) }])),
  };
}

// Un link viejo (guardado o compartido) sigue llevando a la ficha aunque el id haya cambiado.
function redirecciones() {
  const rutas = { disco: URL.disco, musico: URL.musico, [segun('corriente', 'sonido')]: URL.corriente };
  const delGenero = id => id.startsWith(g.prefijo) && id.slice(g.prefijo.length).split(':')[0] in rutas;
  for (const [viejo, nuevo] of Object.entries(ids.renombres)) {
    if (!nuevo || !delGenero(viejo)) continue;
    const [tipo, id] = viejo.slice(g.prefijo.length).split(':');
    const ruta = rutas[tipo](id);
    const destino = esc(nuevoContexto(ruta).a(rutas[tipo](nuevo.split(':')[1])));
    fs.mkdirSync(path.join(DIST, ruta), { recursive: true });
    fs.writeFileSync(path.join(DIST, ruta, 'index.html'), `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${destino}"><title>Esta ficha se mudó</title></head><body><p>Esta ficha se mudó: <a href="${destino}">seguir</a>.</p></body></html>\n`);
  }
}

// Una recopilación dice qué años abarca y, si se sabe, dónde salieron primero esas grabaciones.
function textoRecopilacion(ctx, d) {
  const r = d.recopilacion || {};
  const desde = r.desde ?? d.grabacion.desde, hasta = r.hasta ?? d.grabacion.hasta;
  const anios = r.anios || (desde === hasta ? `de ${desde}` : `de ${desde} a ${hasta}`);
  return `<strong>Recopilación de grabaciones ${anios}.</strong>${r.original ? ` ${ctx.texto(r.original)}` : ''}`;
}

// ---------- Ejecución ----------
// --solo <género>: rehace solo las páginas de ese género, para probar rápido. La publicación arma siempre todo.
const SOLO = process.argv.includes('--solo') ? process.argv[process.argv.indexOf('--solo') + 1] : null;
if (!SOLO) fs.rmSync(DIST, { recursive: true, force: true });
else if (!GENEROS.some(x => x.id === SOLO) || !fs.existsSync(DIST)) { console.error(`--solo necesita un género con datos y el sitio ya construido: ${SOLO}`); process.exit(1); }
else fs.rmSync(path.join(DIST, SOLO), { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'recursos'), { recursive: true });
for (const f of fs.readdirSync(path.join(RAIZ, 'sitio'))) fs.copyFileSync(path.join(RAIZ, 'sitio', f), path.join(DIST, 'recursos', f));
const escribir = (nombre, texto) => fs.writeFileSync(path.join(DIST, 'recursos', nombre), texto);
if (CUENTA) escribir('cuenta-config.js', `window.CUENTA=${JSON.stringify(CUENTA)};
`);
escribir('renombres.js', `window.RENOMBRES=${JSON.stringify(ids.renombres)};\n`);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

function activar(genero) {
  g = genero;
  ORDEN = g.deBandas ? g.sonidos : [...g.corrientes].sort((x, y) => x.periodo.desde - y.periodo.desde || x.periodo.hasta - y.periodo.hasta);
  paralelas = new Set(g.caminoParalelas || []);
  porNombre = new Map(g.musicos.map(m => [m.nombre, m]));
}

// Arma algo con las piezas de otro género (links, marcas, tapas) y vuelve al que estaba.
function enGenero(genero, armar) {
  if (genero === g) return armar();
  const antes = g;
  activar(genero);
  try { return armar(); } finally { activar(antes); }
}

let total = 0;
for (const genero of GENEROS.filter(x => !SOLO || x.id === SOLO)) {
  activar(genero);
  // Cada índice se suma al anterior: las páginas comunes cargan los de todos los géneros.
  escribir(propio('indice.js'), `window.INDICE_BUSQUEDA=(window.INDICE_BUSQUEDA||[]).concat(${JSON.stringify(indiceDeBusqueda())});\n`);
  escribir(propio('camino.js'), `window.CAMINO=${JSON.stringify(datosDelCamino())};\n`);
  escribir(propio('perfil.json'), JSON.stringify(segun(datosDelPerfil, perfilDeBandas)()));
  for (const p of ['genero', 'corrientes', 'musicos', 'discos', ...(g.deBandas ? [] : ['regiones', 'comparaciones', 'podcasts', 'audiovisual'])]) { construir[p](); total++; }
  if (g.deBandas) for (const [p, fichas] of [['etapa', g.etapas], ['escena', g.escenas]]) { categorias[`${p}s`](); fichas.forEach(categorias[p]); total += fichas.length + 1; }
  const mapasSueltos = g.mapas.filter(m => !m.musico);
  for (const [p, fichas] of [['corriente', g.corrientes], ['musico', g.musicos], ['disco', g.discos], ['region', g.regiones], ['comparacion', g.comparaciones], ['mapa', mapasSueltos]]) { fichas.forEach(construir[p]); total += fichas.length; }
  redirecciones();
  const conPortada = g.discos.filter(d => d.portada).length;
  console.log(`${g.nombre}: ${g.discos.length} discos y ${g.musicos.length} ${segun('músicos', 'bandas')}. Portadas: ${conPortada} reales y ${g.discos.length - conPortada} tipográficas. Listas de temas: ${g.discos.filter(d => d.temas?.length).length}.`);
}
// Las páginas que no son de un género van al final, cuando ya están los archivos de todos.
activar(GENEROS[0]);
for (const p of ['inicio', 'marcas', 'acerca', 'privacidad']) { construir[p](); total++; }
ids.guardar();
if (ids.nuevos.length) console.log(`${ids.nuevos.length} id(s) nuevo(s) registrados en datos/ids-publicados.json.`);
console.log(`Listo: ${total} páginas en dist/.`);
