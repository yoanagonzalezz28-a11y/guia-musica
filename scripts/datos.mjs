// Carga los JSON de datos/, calcula las relaciones inversas y valida todo el conjunto.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { revisarMapa } from './mapas.mjs';
import { PORTADA } from './tapas.mjs';
import { tono, revisarDibujos } from './dibujos.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const coleccion = dir => {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => ({ ...leer(path.join(dir, f)), _archivo: f }));
};

export function cargarGenero(id) {
  const dir = path.join(RAIZ, 'datos', id);
  const g = {
    ...leer(path.join(dir, 'genero.json')),
    corrientes: coleccion(path.join(dir, 'corrientes')),
    regiones: coleccion(path.join(dir, 'regiones')),
    musicos: coleccion(path.join(dir, 'musicos')).concat(coleccion(path.join(dir, 'bandas'))),
    discos: coleccion(path.join(dir, 'discos')),
    comparaciones: coleccion(path.join(dir, 'comparaciones')),
    podcasts: coleccion(path.join(dir, 'podcasts')),
    audiovisual: coleccion(path.join(dir, 'audiovisual')),
    mapas: coleccion(path.join(dir, 'mapas')),
  };
  // Prefijo de las marcas (docs/modelo-de-datos.md). El jazz no lleva ninguno.
  g.prefijo ||= '';
  // Géneros en los que la ficha principal es la banda, con sus integrantes, y no la persona.
  g.deBandas = g.fichaPrincipal === 'banda';
  if (g.deBandas) categoriasDeBandas(g, dir);
  g.por = {
    corriente: new Map(g.corrientes.map(x => [x.id, x])),
    region: new Map(g.regiones.map(x => [x.id, x])),
    musico: new Map(g.musicos.map(x => [x.id, x])),
    disco: new Map(g.discos.map(x => [x.id, x])),
  };
  g.episodios = g.podcasts.flatMap(p => p.episodios.map(e => ({ ...e, programa: p })));
  resolverTemas(g);
  return g;
}

// Los géneros de bandas se ordenan por sonido (lo principal), etapa (por año) y escena (por lugar).
// En el código compartido con el jazz, "corrientes" es la categoría principal de cada género: las épocas en el jazz y
// los sonidos acá. Así las tapas, el camino y los colores salen de las mismas piezas.
function categoriasDeBandas(g, dir) {
  const enOrden = (lista, orden) => [...lista].sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
  g.sonidos = enOrden(coleccion(path.join(dir, 'sonidos')), g.orden);
  g.etapas = enOrden(coleccion(path.join(dir, 'etapas')), g.ordenEtapas);
  g.escenas = enOrden(coleccion(path.join(dir, 'escenas')), g.ordenEscenas);
  // El color no se anota en cada ficha: es un tono de la escala del género, según el lugar dentro de su grupo.
  for (const grupo of [g.sonidos, g.etapas, g.escenas]) grupo.forEach((x, i) => { x.tinta = tono(g.tintas, i, grupo.length); });
  // Las cabeceras de sonido van un poco más profundas que sus tapas, porque el texto blanco se apoya en el dibujo.
  g.sonidos.forEach((s, i) => { s.tintaCabecera = tono(g.tintasCabecera, i, g.sonidos.length); });
  g.dibujos = leer(path.join(dir, 'dibujos.json'));
  g.mapasDeEscenas = leer(path.join(dir, 'mapas-escenas.json')).mapas;
  g.ciudades = leer(path.join(dir, 'ciudades.json')).ciudades;
  for (const d of g.discos) {
    d.corrientes = [d.sonido]; // uno solo: así ningún disco se cuenta dos veces
    d.etapa = g.etapas.find(e => anioDeEtapa(d) >= e.periodo.desde && anioDeEtapa(d) <= (e.periodo.hasta ?? Infinity))?.id;
  }
  for (const m of g.musicos) {
    m.corrientes = m.sonidos.slice(0, 1);
    m.paises = paisesDe(m.pais);
    const suyos = g.discos.filter(d => d.lideres.includes(m.id)).sort((a, b) => anioDeEtapa(a) - anioDeEtapa(b));
    // Todas las etapas en las que editó, en orden. La primera es aquella en la que apareció.
    m.etapasConDiscos = g.etapas.filter(e => suyos.some(d => d.etapa === e.id)).map(e => e.id);
  }
  g.corrientes = g.sonidos;
  for (const s of g.sonidos) Object.assign(s, { lema: s.frase, deriva: [], musicos: g.musicos.filter(m => m.sonidos[0] === s.id).map(m => m.id) });
  for (const e of g.escenas) {
    const deAca = m => (e.lugar.ciudades || []).includes(m.ciudad) || (e.lugar.paises || []).some(p => m.paises.includes(p));
    e.bandas = g.musicos.filter(m => deAca(m) || (e.excepciones || []).some(x => x.banda === m.id)).map(m => m.id);
  }
}
// El año que decide la etapa de un disco: el de edición o, si es una recopilación, el de grabación de la música.
export const anioDeEtapa = d => (d.compilacion ? d.grabacion.hasta : d.edicion.anio);
// ¿Se muestra cuándo se grabó? Muchas fichas se cargaron con el año de edición repetido en la grabación, sin comprobarlo. Ese dato queda
// guardado, pero no se muestra: aparece solo al completar `detalle`, si los años son distintos o si la ficha del jazz tiene dos fuentes o más.
// En un género de bandas las fuentes no cuentan: al cargarlo, el año de edición se copiaba siempre que faltaba el de grabación.
export const grabacionConfiable = (d, g) => Boolean(d.grabacion.detalle) || d.grabacion.desde !== d.edicion.anio || d.grabacion.hasta !== d.edicion.anio
  || (!g.deBandas && d.verificacion !== 'sin-verificar');
export const paisesDe = pais => String(pais || '').split(' y ').filter(Boolean);

const claveTema = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();

// Un tema se conecta solo con una ficha cuando existe: así un episodio no hay que tocarlo al cargar a su músico.
function resolverTemas(g) {
  const indice = new Map();
  const sumar = (nombre, tipo, id) => {
    const k = claveTema(nombre);
    if (!indice.has(k)) indice.set(k, []);
    indice.get(k).push([tipo, id]);
  };
  g.corrientes.forEach(c => [c.nombre, ...(c.alias || [])].forEach(n => sumar(n, 'corriente', c.id)));
  g.regiones.forEach(r => sumar(r.nombre, 'region', r.id));
  g.musicos.forEach(m => sumar(m.nombre, 'musico', m.id));
  g.discos.forEach(d => sumar(d.titulo, 'disco', d.id));
  for (const e of g.episodios) {
    e.refs = { corriente: [], region: [], musico: [], disco: [] };
    e.temasSinFicha = [];
    for (const t of e.temas) {
      const hallados = indice.get(claveTema(t));
      if (!hallados) { e.temasSinFicha.push(t); continue; }
      hallados.forEach(([tipo, id]) => { if (!e.refs[tipo].includes(id)) e.refs[tipo].push(id); });
    }
  }
}

// Primero lo que se puede escuchar con un toque, y dentro de eso lo más reciente.
export function episodiosDe(g, tipo, id) {
  const peso = e => (e.spotify.estado === 'verificado' ? 0 : e.spotify.estado === 'busqueda' ? 1 : 2);
  return g.episodios
    .filter(e => e.refs[tipo].includes(id))
    .sort((a, b) => peso(a) - peso(b) || String(b.fecha).localeCompare(String(a.fecha)));
}

export const cargarFuentes = () => leer(path.join(RAIZ, 'datos', 'fuentes.json'));
export const cargarGeneros = () => leer(path.join(RAIZ, 'datos', 'generos.json'));

// Relaciones que nunca se escriben a mano: siempre salen de la lista de músicos de cada disco.
// En los géneros de bandas, los discos de una banda son los que lidera.
export const discosDe = (g, musicoId) => g.discos.filter(d => (g.deBandas ? d.lideres.includes(musicoId) : d.musicos.some(m => m.musico === musicoId)));

// Bandas que comparten gente: por integrantes o por músicos invitados en los discos cargados.
export function bandasVecinas(g, id) {
  const gente = b => new Set([...b.integrantes.map(x => x.nombre), ...discosDe(g, b.id).flatMap(d => d.musicos.map(x => x.nombre))]);
  const propia = gente(g.por.musico.get(id));
  return g.musicos.filter(b => b.id !== id).map(b => ({ id: b.id, personas: [...gente(b)].filter(n => propia.has(n)) })).filter(x => x.personas.length).sort((a, b) => b.personas.length - a.personas.length);
}

export function tocoCon(g, musicoId) {
  const veces = new Map();
  for (const d of discosDe(g, musicoId)) {
    for (const m of new Set(d.musicos.map(x => x.musico).filter(Boolean))) {
      if (m !== musicoId) veces.set(m, (veces.get(m) || 0) + 1);
    }
  }
  return [...veces].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, n }));
}

export function musicosEnAmbas(g, a, b) {
  const en = c => new Set(g.discos.filter(d => d.corrientes.includes(c)).flatMap(d => d.musicos.map(m => m.musico)).filter(Boolean));
  const ea = en(a), eb = en(b);
  return [...ea].filter(id => eb.has(id));
}

const CITA = /\[\^([a-z0-9-]+)\]/g;
const ACCESOS = new Set(['completa', 'extracto', 'indirecta']);
const NIVELES = new Set(['musico', 'guia-critica', 'especialista', 'prensa', 'referencia']);

// Cada disco y cada músico necesita al menos dos fuentes distintas.
export function fuentesDe(x) {
  const ids = new Set((x.respaldo || []).map(r => r.fuente));
  (x.fuentes || []).forEach(f => ids.add(f));
  if (x.ids?.wikipedia) ids.add(`wikipedia:${x.ids.wikipedia}`);
  return ids;
}
const claveTitulo = s => claveTema(String(s).replace(/&/g, ' and ').replace(/\([^)]*\)/g, ' '));

// Pares de discos que pueden ser el mismo cargado dos veces: comparten el link para escuchar, o el título y un líder.
// Los casos correctos se declaran en `noEsRepetidoDe` (por ejemplo, dos LP que Spotify junta en un solo álbum).
export function discosRepetidos(discos) {
  const grupos = new Map();
  const sumar = (clave, motivo, x) => {
    if (!grupos.has(clave)) grupos.set(clave, { motivo, discos: [] });
    grupos.get(clave).discos.push(x);
  };
  for (const x of discos) {
    // Varios temas sueltos pueden escucharse dentro de una misma recopilación (dentroDe).
    if (x.spotify.url && !x.spotify.dentroDe) sumar(`link ${x.spotify.url.split('?')[0]}`, 'comparten el link de Spotify', x);
    new Set(x.lideres).forEach(l => sumar(`título ${claveTitulo(x.titulo)} ${l}`, 'tienen el mismo título y líder', x));
  }
  const pares = new Map();
  for (const { motivo, discos: d } of grupos.values()) {
    d.forEach((a, i) => d.slice(i + 1).forEach(b => {
      if (a.noEsRepetidoDe?.includes(b.id) || b.noEsRepetidoDe?.includes(a.id)) return;
      const clave = [a.id, b.id].sort().join(' ');
      if (!pares.has(clave)) pares.set(clave, { ids: [a.id, b.id], motivos: new Set() });
      pares.get(clave).motivos.add(motivo);
    }));
  }
  return [...pares.values()].map(p => ({ ids: p.ids, motivo: [...p.motivos].join(' y ') }));
}
const CAMPOS_SPOTIFY = new Set(['estado', 'url', 'consulta', 'motivo', 'alternativas', 'dentroDe', 'via', 'tituloEnYoutube']);
const REV = new Set(['borrador', 'revisado']);

export function validar(g, fuentes, generos = [g]) {
  const errores = [];
  const avisos = [];
  const err = (donde, msg) => errores.push(`${donde}: ${msg}`);
  const aviso = (donde, msg) => avisos.push(`${donde}: ${msg}`);
  for (const [id, f] of Object.entries(fuentes)) {
    if (!NIVELES.has(f.nivel)) aviso(`fuente ${id}`, 'nivel inválido');
    if (f.url && !/^https?:\/\/[^\s]+$/.test(f.url)) err(`fuente ${id}`, `link mal formado: ${f.url}`);
  }

  const revisarTexto = (donde, valor) => {
    if (typeof valor === 'string') {
      for (const [, id] of valor.matchAll(CITA)) {
        if (!fuentes[id]) err(donde, `cita una fuente que no existe: ${id}`);
        else if (fuentes[id].estado !== 'consultada') aviso(donde, `cita "${id}", que todavía no se consultó`);
      }
    } else if (Array.isArray(valor)) valor.forEach(v => revisarTexto(donde, v));
    else if (valor && typeof valor === 'object') Object.values(valor).forEach(v => revisarTexto(donde, v));
  };
  const revisarRespaldo = (donde, x) => {
    for (const r of x.respaldo || []) {
      if (!fuentes[r.fuente]) err(donde, `fuente de respaldo inexistente: ${r.fuente}`);
      if (!ACCESOS.has(r.acceso)) aviso(donde, `acceso inválido en ${r.fuente}: debe ser completa, extracto o indirecta`);
      if (!r.aporta) aviso(donde, `el respaldo ${r.fuente} necesita decir qué aporta`);
    }
    const n = fuentesDe(x).size;
    if (n === 0) aviso(donde, 'no tiene ninguna fuente');
    if (n < 2 && x.verificacion !== 'sin-verificar') aviso(donde, `tiene ${n} fuente(s): marcala como verificacion "sin-verificar"`);
    if (x.redescubrimiento && !x.redescubrimiento.motivo) aviso(donde, 'un redescubrimiento necesita explicar el motivo');
  };
  const existe = (donde, mapa, id, tipo) => { if (!mapa.has(id)) err(donde, `${tipo} inexistente: ${id}`); };
  const base = (donde, x) => {
    if (x._archivo !== `${x.id}.json`) err(donde, `el id "${x.id}" no coincide con el archivo ${x._archivo}`);
    if (!REV.has(x.revision?.estado)) aviso(donde, 'revision.estado debe ser "borrador" o "revisado"');
    const { _archivo, ...resto } = x;
    revisarTexto(donde, resto);
  };

  if (g.deBandas) revisarCategorias();
  else for (const c of g.corrientes) {
    const d = `corriente ${c.id}`;
    base(d, c);
    if (c.periodo.desde > c.periodo.hasta) err(d, 'el período termina antes de empezar');
    c.deriva.forEach(x => existe(d, g.por.corriente, x, 'corriente'));
    c.regiones.forEach(x => existe(d, g.por.region, x, 'región'));
    c.musicos.forEach(x => existe(d, g.por.musico, x, 'músico'));
    c.discosEsenciales.forEach(x => existe(d, g.por.disco, x.disco, 'disco'));
    if (!c.sinRedescubrimiento && !g.discos.some(x => x.corrientes.includes(c.id) && x.redescubrimiento)) aviso(d, 'necesita al menos un disco con la etiqueta redescubrimiento, o explicar por qué no en sinRedescubrimiento');
  }

  for (const r of g.regiones) {
    const d = `región ${r.id}`;
    base(d, r);
    r.corrientes.forEach(x => existe(d, g.por.corriente, x, 'corriente'));
    r.musicos.forEach(x => existe(d, g.por.musico, x, 'músico'));
    r.discos.forEach(x => existe(d, g.por.disco, x, 'disco'));
    if (!r.sellos?.length) aviso(d, 'necesita sellos, clubes o instituciones de la escena local');
    if (!r.escenaActual?.length) aviso(d, 'necesita músicos activos en escenaActual');
    for (const e of r.escenaActual || []) {
      const de = `${d}, ${e.nombre}`;
      if (!e.musico) err(de, 'necesita el id de su ficha en "musico"'); else existe(de, g.por.musico, e.musico, 'músico');
      if (!Number.isInteger(e.ultimaActividad)) aviso(de, 'necesita el año de su última actividad documentada');
      if (new Set(e.fuentes).size < 2) aviso(de, 'necesita al menos dos fuentes');
      e.fuentes.forEach(f => { if (!fuentes[f]) err(de, `fuente inexistente: ${f}`); });
    }
  }

  for (const x of g.discos) {
    const d = `disco ${x.id}`;
    base(d, x);
    if (!['estudio', 'vivo'].includes(x.tipo)) aviso(d, 'tipo debe ser "estudio" o "vivo"');
    if (x.grabacion.desde > x.grabacion.hasta) err(d, 'la grabación termina antes de empezar');
    if (x.edicion.anio < x.grabacion.desde) err(d, `se edita (${x.edicion.anio}) antes de grabarse (${x.grabacion.desde})`);
    if (!g.deBandas && !x.corrientes.length && !(x.corrientePendiente && x.regiones?.length)) aviso(d, 'necesita una corriente, o una corrientePendiente y una región');
    revisarRespaldo(d, x);
    x.corrientes.forEach(c => existe(d, g.por.corriente, c, g.deBandas ? 'sonido' : 'corriente'));
    if (g.deBandas && !x.etapa) err(d, 'no cae en ninguna etapa');
    (x.regiones || []).forEach(r => existe(d, g.por.region, r, 'región'));
    x.lideres.forEach(l => {
      existe(d, g.por.musico, l, 'músico');
      if (!g.deBandas && !x.musicos.some(m => m.musico === l)) aviso(d, `el líder ${l} no aparece entre los músicos`);
    });
    x.musicos.forEach(m => {
      if (m.musico) existe(d, g.por.musico, m.musico, 'músico');
      if (!m.nombre || (!m.instrumento && !g.deBandas)) aviso(d, 'cada músico necesita nombre e instrumento');
      // Con comillas, apóstrofos o guiones de otro tipo, el mismo nombre pasa por dos personas.
      if (/[“”‘’‐]/.test(m.nombre)) err(d, `"${m.nombre}" va con comillas, apóstrofos y guiones rectos`);
      if (g.deBandas) revisarInstrumento(d, m, x.personalNota);
    });
    if (x.portada && (!PORTADA.test(x.portada) || !x.ids.musicbrainz)) err(d, 'la portada necesita el id de MusicBrainz y una dirección de archive.org');
    if (x.discoteca !== undefined && x.discoteca !== true) err(d, 'discoteca solo puede ser true');
    if (x.temas && !(x.temasFuente && x.temas.length && x.temas.every(t => t.titulo))) err(d, 'la lista de temas está incompleta');
    // De Spotify se guarda solo el link: sus condiciones no dejan guardar datos de su API.
    for (const k of Object.keys(x.spotify)) if (!CAMPOS_SPOTIFY.has(k)) err(d, `spotify.${k} no va en los datos`);
    if (x.spotify.estado === 'verificado') {
      if (!/^https:\/\/open\.spotify\.com\/album\/[A-Za-z0-9]{22}$/.test(x.spotify.url || '')) err(d, 'link de Spotify con formato inválido');
    } else if (x.spotify.estado === 'busqueda') {
      if (!x.spotify.consulta) aviso(d, 'la búsqueda de Spotify necesita una consulta');
    } else if (x.spotify.estado === 'fuera') {
      if (!x.spotify.motivo || !(x.spotify.alternativas || []).length || x.spotify.alternativas.some(l => !/^https:\/\/\S+$/.test(l.url))) err(d, 'un disco fuera de Spotify necesita motivo y links alternativos válidos');
    } else aviso(d, 'spotify.estado debe ser "verificado", "busqueda" o "fuera"');
  }

  g.discos.forEach(x => (x.noEsRepetidoDe || []).forEach(id => existe(`disco ${x.id}`, g.por.disco, id, 'disco')));
  discosRepetidos(g.discos).forEach(r => aviso(`discos ${r.ids.join(' y ')}`, `posible repetido: ${r.motivo}`));

  if (g.enfoques) g.discos.forEach(x => revisarEnfoque(`disco ${x.id}`, x));
  if (g.deBandas) g.musicos.forEach(m => revisarBanda(m));
  else for (const m of g.musicos) {
    const d = `músico ${m.id}`;
    base(d, m);
    m.corrientes.forEach(c => existe(d, g.por.corriente, c, 'corriente'));
    m.regiones.forEach(r => existe(d, g.por.region, r, 'región'));
    (m.fuentes || []).forEach(f => { if (!fuentes[f]) err(d, `fuente inexistente: ${f}`); });
    revisarRespaldo(d, m);
    if (!m.epocas.length) aviso(d, 'necesita al menos una época');
    const enEpocas = new Set();
    for (const e of m.epocas) {
      const de = `${d}, época "${e.titulo}"`;
      if (e.desde > e.hasta) err(de, 'termina antes de empezar');
      if (!e.discoClave?.explicacion) aviso(de, 'el disco clave necesita una explicación');
      for (const id of [e.discoClave.disco, ...e.discos]) {
        const disco = g.por.disco.get(id);
        if (!disco) { err(de, `disco inexistente: ${id}`); continue; }
        enEpocas.add(id);
        if (!disco.musicos.some(p => p.musico === m.id)) aviso(de, `"${id}" no lo lista entre sus músicos`);
      }
    }
    for (const disco of g.discos) {
      if (disco.lideres.includes(m.id) && !enEpocas.has(disco.id)) aviso(d, `lidera "${disco.id}" pero no está en ninguna época`);
    }
  }

  function revisarEnfoque(d, x) {
    if (g.enfoques && !g.enfoques.some(e => e.id === x.enfoque)) err(d, `enfoque inexistente: ${x.enfoque}`);
  }

  function revisarCategorias() {
    for (const [tipo, lista, orden] of [['sonido', g.sonidos, g.orden], ['etapa', g.etapas, g.ordenEtapas], ['escena', g.escenas, g.ordenEscenas]]) {
      if (lista.length !== orden.length || lista.some(x => !orden.includes(x.id))) err(`${tipo}s`, 'genero.json tiene que nombrar a todos en su orden');
      lista.forEach(x => { base(`${tipo} ${x.id}`, x); revisarRespaldo(`${tipo} ${x.id}`, x); });
    }
    for (const s of g.sonidos) {
      const d = `sonido ${s.id}`;
      if (!s.frase || !s.reconocer?.length || !s.origen?.length || !s.definieron?.length || !s.discosEsenciales?.length) err(d, 'necesita frase, cómo se reconoce, de dónde viene, quiénes lo definieron y por dónde empezar');
      s.definieron.forEach(x => existe(d, g.por.musico, x.banda, 'banda'));
      s.discosEsenciales.forEach(x => existe(d, g.por.disco, x.disco, 'disco'));
      s.definieron.forEach(x => { if (g.por.musico.has(x.banda) && !g.por.musico.get(x.banda).sonidos.includes(s.id)) err(d, `"${x.banda}" lo define, pero no tiene este sonido`); });
      s.discosEsenciales.forEach(x => { if (g.por.disco.has(x.disco) && g.por.disco.get(x.disco).sonido !== s.id) err(d, `"${x.disco}" es para empezar, pero está en otro sonido`); });
    }
    g.etapas.forEach((e, i) => {
      if (e.periodo.hasta !== null && e.periodo.desde > e.periodo.hasta) err(`etapa ${e.id}`, 'termina antes de empezar');
      if (i && g.etapas[i - 1].periodo.hasta + 1 !== e.periodo.desde) err(`etapa ${e.id}`, 'no empieza donde termina la anterior');
    });
    for (const e of g.escenas) {
      if (!e.bandas.length) err(`escena ${e.id}`, 'no tiene bandas');
      (e.excepciones || []).forEach(x => { existe(`escena ${e.id}`, g.por.musico, x.banda, 'banda'); if (!x.motivo) err(`escena ${e.id}`, 'cada excepción necesita su motivo'); });
    }
  }

  if (g.deBandas) revisarDibujos(g).forEach(([d, m]) => err(d, m));

  // Si no se sabe qué toca alguien, va el nombre solo y la ficha lo aclara: "integrante" no es un instrumento.
  function revisarInstrumento(d, p, nota) {
    if (/integrante/i.test(p.instrumento || '')) err(d, `${p.nombre}: "integrante" no es un instrumento; dejá el nombre solo y aclaralo en la nota`);
    if (!p.instrumento && !nota) err(d, `${p.nombre} no tiene instrumento y la ficha no lo aclara`);
  }

  function revisarBanda(m) {
    const d = `banda ${m.id}`;
    base(d, m);
    revisarRespaldo(d, m);
    if (m.sonidos.length < 1 || m.sonidos.length > 2 || m.sonidos[0] === m.sonidos[1]) err(d, 'lleva un sonido principal y, como mucho, uno secundario distinto');
    m.sonidos.forEach(c => existe(d, g.por.corriente, c, 'sonido'));
    if (!m.ciudad || !m.pais) aviso(d, 'necesita ciudad y país');
    if (!m.actividad?.length) err(d, 'necesita sus años de actividad');
    revisarEnfoque(d, m);
    if (m.bandcamp && !/^https:\/\/[a-z0-9-]+\.bandcamp\.com\/$/.test(m.bandcamp)) err(d, 'link de Bandcamp con formato inválido');
    // El botón de la banda sigue la regla de sus discos: a Bandcamp si están ahí y ninguno está en Spotify.
    const suyos = discosDe(g, m.id), enSpotify = suyos.some(x => x.spotify.estado === 'verificado'), enBandcamp = suyos.some(x => (x.spotify.alternativas || []).some(l => /bandcamp\.com/.test(l.url)));
    if (!m.spotify && !m.bandcamp) err(d, 'necesita su link a Spotify o a Bandcamp');
    if (!enSpotify && enBandcamp && !m.bandcamp) err(d, 'sus discos están en Bandcamp y no en Spotify: el botón tiene que ir a Bandcamp');
    if (enSpotify && m.bandcamp) err(d, 'tiene discos en Spotify: el botón no puede ir a Bandcamp');
    if (!m.integrantes?.length) aviso(d, 'necesita integrantes');
    const tramo = (de, t) => { if (!Number.isInteger(t.desde) || (t.hasta !== null && t.hasta < t.desde)) err(de, `tramo de años inválido: ${t.desde}–${t.hasta}`); };
    (m.actividad || []).forEach(t => tramo(d, t));
    for (const p of m.integrantes || []) {
      if (!p.nombre) aviso(d, 'cada integrante necesita nombre');
      revisarInstrumento(d, p, m.integrantesNota);
      (p.periodos || []).forEach(t => tramo(`${d}, ${p.nombre}`, t));
    }
    const propios = new Set(discosDe(g, m.id).map(x => x.id));
    if (!m.discoClave?.disco || !m.discoClave.explicacion) err(d, 'necesita un disco clave con su explicación');
    else if (!propios.has(m.discoClave.disco)) err(d, `el disco clave "${m.discoClave.disco}" no es de la banda`);
    for (const e of m.etapas || []) {
      tramo(`${d}, etapa "${e.titulo}"`, e);
      e.discos.forEach(id => { if (!propios.has(id)) err(d, `la etapa "${e.titulo}" nombra un disco que no es de la banda: ${id}`); propios.delete(id); });
    }
    if (propios.size) aviso(d, `discos fuera de las etapas: ${[...propios].join(', ')}`);
  }

  for (const p of g.podcasts) {
    const d = `podcast ${p.id}`;
    if (p._archivo !== `${p.id}.json`) err(d, 'el id no coincide con el archivo');
    if (!p.nombre || !p.descripcion || !p.idioma) aviso(d, 'necesita nombre, descripción e idioma');
    const vistos = new Set();
    for (const e of p.episodios) {
      const de = `${d}, ${e.titulo}`;
      if (vistos.has(e.id)) err(de, 'id de episodio repetido');
      vistos.add(e.id);
      if (!['verificado', 'busqueda', 'sin-confirmar'].includes(e.spotify?.estado)) aviso(de, 'spotify.estado inválido');
      if (e.spotify?.estado === 'verificado' && !/^https:\/\/open\.spotify\.com\/episode\/[A-Za-z0-9]{22}$/.test(e.spotify.url || '')) err(de, 'link de Spotify con formato inválido');
      if (e.spotify?.estado === 'busqueda' && !p.spotify) aviso(de, 'solo se busca en Spotify si el programa está confirmado ahí');
      if (e.spotify?.estado !== 'verificado' && !e.original) aviso(de, 'sin Spotify exacto necesita el link original');
      if (!e.verificacion?.estado) aviso(de, 'necesita el estado de verificación');
    }
  }

  // Películas, documentales, series y videos. De YouTube entran solo canales oficiales o con permiso.
  const TIPOS_AV = ['pelicula', 'documental', 'serie', 'concierto', 'video'];
  for (const x of g.audiovisual) {
    const d = `audiovisual ${x.id}`;
    if (x._archivo !== `${x.id}.json`) err(d, 'el id no coincide con el archivo');
    if (!TIPOS_AV.includes(x.tipo)) err(d, `tipo inválido "${x.tipo}"`);
    if (!x.titulo || !x.descripcion) aviso(d, 'necesita título y descripción');
    if (!Number.isInteger(x.anio) || x.anio < 1890 || x.anio > new Date().getFullYear()) err(d, `año imposible: ${x.anio}`);
    (x.musicos || []).forEach(id => existe(d, g.por.musico, id, 'músico'));
    (x.corrientes || []).forEach(id => existe(d, g.por.corriente, id, 'corriente'));
    if (!(x.musicos || []).length && !(x.corrientes || []).length) aviso(d, 'no está conectado con ninguna ficha');
    if (x.youtube && (!/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(x.youtube.url) || !x.youtube.canal)) err(d, 'link de YouTube con formato inválido o sin canal');
    for (const w of x.donde || []) if (w.url && !/^https:\/\/\S+$/.test(w.url)) err(d, `link mal formado: ${w.url}`);
  }

  for (const c of g.comparaciones) {
    const d = `comparación ${c.id}`;
    base(d, c);
    existe(d, g.por.corriente, c.a, 'corriente');
    existe(d, g.por.corriente, c.b, 'corriente');
    c.escuchaParalela.forEach(p => { existe(d, g.por.disco, p.a.disco, 'disco'); existe(d, g.por.disco, p.b.disco, 'disco'); });
  }

  // Mapas de conexiones: frena si dos discos seguidos no comparten ningún músico.
  g.mapas.forEach(m => errores.push(...revisarMapa(m, g, generos)));
  // Los que tienen página propia (sellos) citan sus fuentes, como una ficha.
  g.mapas.filter(m => m.respaldo).forEach(m => revisarRespaldo(`mapa ${m.id}`, m));

  return { errores, avisos };
}
