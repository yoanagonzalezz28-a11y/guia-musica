// Controla el sitio ya construido (dist/), sin navegador ni red. Corre también al publicar. Uso: npm run probar:sitio
// 1. Todo CSS, JS y dato propio se pide con la versión de su contenido. 2. Ninguna página ni link queda vacío o roto.
// 3. El buscador pone primero la ficha que se llama así. 4. Los géneros de bandas y las páginas comunes a todos.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { RAIZ, cargarGenero } from './datos.mjs';
import { fichasDe } from './mapas.mjs';
import { ciudadDe, discosPorAnio } from './dibujos.mjs';

const DIST = path.join(RAIZ, 'dist'), REC = path.join(DIST, 'recursos');
let mal = 0;
const ok = (c, texto, detalle = '') => { if (!c) mal++; console.log(`${c ? 'OK   ' : 'MAL  '} ${texto}${c ? '' : ` ${detalle}`}`); };

// ---------- Versiones ----------
const archivos = fs.readdirSync(REC);
const version = Object.fromEntries(archivos.map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(REC, f))).digest('hex').slice(0, 10)]));
const paginas = fs.readdirSync(DIST, { recursive: true }).map(String).filter(f => f.endsWith('.html'));
const malos = new Set(), pedidos = new Set();
const carpetas = new Set(paginas.map(f => f.replace(/\\/g, '/').replace(/index\.html$/, '')));
const rotosTodos = new Set(), vacias = [], asteriscos = [], instrumentos = [];
const ENTIDAD = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' };
for (const f of paginas) {
  const html = fs.readFileSync(path.join(DIST, f), 'utf8'), u = f.replace(/\\/g, '/').replace(/index\.html$/, '');
  if (!html.includes('http-equiv="refresh"')) {
    const texto = (html.match(/<main[\s\S]*<\/main>/)?.[0] || '').replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '\n');
    if (texto.replace(/\s+/g, '').length < 80) vacias.push(u);
    // La cursiva se escribe *así* en los datos: si llega un par de asteriscos a la página, algo se mostró sin pasar por ctx.texto().
    // Uno pegado a una letra es parte del nombre (M*A*S*H).
    const suelto = texto.match(/(?<![\p{L}\d*])\*[^\s*][^*\n]*\*/u);
    if (suelto) asteriscos.push(`${u}: ${suelto[0]}`);
    if (/<span class="(integrante-toca|personal-instrumento)">[^<]*integrante/i.test(html)) instrumentos.push(u);
  }
  for (const [, href] of html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/g)) {
    if (/^https:\/\/[^\s"]+\.[^\s"]+$|^(mailto:.+|#[\w-]+)$/.test(href)) continue;
    if (!href || /^(https?:|data:)/.test(href)) { rotosTodos.add(`${u} → "${href}"`); continue; }
    const destino = decodeURIComponent(new URL(href.replace(/&(amp|quot|#39|lt|gt);/g, e => ENTIDAD[e]), `http://x/${u}`).pathname.slice(1));
    if (!carpetas.has(destino)) rotosTodos.add(`${u} → ${href}`);
  }
  for (const [, dir] of html.matchAll(/<(?:script|link|section)\b[^>]*?\b(?:src|href|data-perfil)="([^"]*)"/g)) {
    if (/^(https?:|data:|#)/.test(dir)) continue;
    const m = dir.match(/^(?:\.\.\/|\.\/)*recursos\/([^?"]+)\?v=([0-9a-f]{10})$/);
    if (!m || version[m[1]] !== m[2]) malos.add(`${f}: ${dir}`); else pedidos.add(m[1]);
  }
}
ok(paginas.length > 2000 && !malos.size, `${paginas.length} páginas piden los archivos propios con la versión de su contenido`, [...malos].slice(0, 5).join(' | '));
const sueltos = archivos.filter(f => !pedidos.has(f));
ok(!sueltos.length, `los ${archivos.length} archivos propios se piden desde alguna página`, sueltos.join(', '));
// Un archivo pedido desde JavaScript o CSS tiene que recibir su dirección ya con versión, desde la página.
const escondidos = archivos.filter(f => /\.(js|css)$/.test(f) && !/^(indice|camino|renombres|titulos)(-[a-z-]+)?\.js$/.test(f)).filter(f => /recursos\/|@import|import\(|(?<![\w])url\((?!["']?(data:|#|%23))|["'`][\w./-]+\.(css|js|json)["'`]/.test(fs.readFileSync(path.join(REC, f), 'utf8').replace(/^\s*(\/\/|\*).*$/gm, '')));
ok(!escondidos.length, 'ningún JavaScript ni CSS pide un archivo propio sin versión', escondidos.join(', '));

ok(!vacias.length, 'ninguna página está vacía', vacias.slice(0, 5).join(', '));
ok(!rotosTodos.size, 'todos los links internos llevan a una página que existe', [...rotosTodos].slice(0, 5).join(' | '));
ok(!asteriscos.length, 'ninguna página muestra los asteriscos de la cursiva', asteriscos.slice(0, 5).join(' | '));
ok(!instrumentos.length, '"integrante" no aparece como instrumento', instrumentos.slice(0, 5).join(', '));

// ---------- Buscador ----------
const ventana = {};
for (const f of ['indice.js', 'buscador.js']) vm.runInNewContext(fs.readFileSync(path.join(REC, f), 'utf8'), { window: ventana });
const indice = ventana.Buscador.preparar(ventana.INDICE_BUSQUEDA);
const buscar = q => ventana.Buscador.buscar(indice, q);
const primero = (q, tipo, titulo) => { const r = buscar(q); ok(r[0]?.tipo === tipo && r[0].titulo === titulo, `"${q}" → ${tipo}: ${titulo}`, r.slice(0, 3).map(x => `${x.tipo}: ${x.titulo}`).join(' | ')); return r; };
const c = primero('coltrane', 'Músico', 'John Coltrane');
ok(c.some(x => x.tipo === 'Disco') && c.findIndex(x => x.tipo === 'Disco') > c.findLastIndex(x => x.tipo === 'Músico'), 'después de los músicos vienen los discos');
primero('john coltrane', 'Músico', 'John Coltrane');
primero('miles', 'Músico', 'Miles Davis');
ok(buscar('davis').some(x => x.titulo === 'Miles Davis') && buscar('davis').some(x => x.tipo === 'Disco'), 'con un apellido común quedan lugares para los discos');
primero('kind of blue', 'Disco', 'Kind of Blue');
for (const [tipo, n] of [['Época', 18], ['Región', 15]]) {
  const fallan = ventana.INDICE_BUSQUEDA.filter(x => x.tipo === tipo).filter(x => { const r = buscar(x.titulo)[0]; return r?.url !== x.url; });
  ok(ventana.INDICE_BUSQUEDA.filter(x => x.tipo === tipo).length >= n && !fallan.length, `buscar el nombre de cada ${tipo.toLowerCase()} la muestra primero`, fallan.map(x => x.titulo).join(', '));
}
const perdidos = ventana.INDICE_BUSQUEDA.filter(x => x.tipo === 'Músico').filter(x => buscar(x.titulo)[0]?.titulo !== x.titulo);
ok(!perdidos.length, 'buscar el nombre de cada músico lo muestra primero', perdidos.map(x => x.titulo).join(', '));

// ---------- Los demás géneros ----------
function leer(u) { return fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8'); }
const publicados = [cargarGenero('jazz')];
for (const f of archivos.filter(f => /^indice-.+\.js$/.test(f))) {
  const id = f.slice(7, -3), v = {};
  for (const x of [f, 'buscador.js']) vm.runInNewContext(fs.readFileSync(path.join(REC, x), 'utf8'), { window: v });
  const lista = v.Buscador.preparar(v.INDICE_BUSQUEDA);
  for (const tipo of ['Banda', 'Sonido', 'Etapa', 'Escena', 'Disco']) {
    const deTipo = v.INDICE_BUSQUEDA.filter(x => x.tipo === tipo);
    // Un disco puede llamarse como su banda: ahí va primero la banda.
    const fallan = deTipo.filter(x => { const r = v.Buscador.buscar(lista, x.titulo); return r[0]?.titulo !== x.titulo && !(tipo === 'Disco' && r.some(y => y.url === x.url)); });
    ok(deTipo.length > 0 && !fallan.length, `${id}: buscar cada ${tipo.toLowerCase()} (${deTipo.length}) lo encuentra`, fallan.map(x => x.titulo).join(', '));
  }
  ok(v.INDICE_BUSQUEDA.every(x => x.url.startsWith(`${id}/`)), `${id}: el buscador no sale del género`, v.INDICE_BUSQUEDA.find(x => !x.url.startsWith(`${id}/`))?.url);
  revisarCategorias(id);
  const inicio = leer(''), publicado = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', id, 'genero.json'), 'utf8')).publicado;
  if (publicado === false) ok(!inicio.includes(`${id}/`), `${id}: sin publicar, la portada del sitio no lo enlaza`);
  else publicados.push(cargarGenero(id));
}

// ---------- Páginas comunes: todos los géneros al mismo nivel ----------
{
  const inicio = leer(''), marcas = leer('mis-marcas/'), acerca = leer('acerca/'), miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  for (const g of publicados) {
    const tarjeta = inicio.match(new RegExp(`<a class="genero-${g.id}" href="${g.id}/">[\\s\\S]*?</a>`))?.[0] || '';
    ok(tarjeta.includes(`${miles(g.discos.length)} discos`) && tarjeta.includes(`${miles(g.musicos.length)} ${g.deBandas ? 'bandas' : 'músicos'}`), `${g.id}: la portada lo enlaza con las cantidades reales (${g.musicos.length} y ${g.discos.length})`, tarjeta);
    ok(['lista-marcas', 'vacio-marcas', 'resumen-marcas', 'ver-genero', 'cuenta-genero'].every(x => marcas.includes(`data-${x}="${g.id}"`)) && marcas.includes(`id="perfil-${g.id}"`), `${g.id}: tiene su perfil y su lista en Mis marcas`);
    ok(acerca.includes(`href="../${g.id}/"`), `${g.id}: está en Sobre este banco`);
    const perfil = JSON.parse(fs.readFileSync(path.join(REC, g.id === 'jazz' ? 'perfil.json' : `perfil-${g.id}.json`), 'utf8'));
    ok(Object.keys(perfil.discos).length === g.discos.length && Object.values(perfil.discos).every(d => (d.c || []).every(x => perfil.corrientes[x]) && (d.r || []).every(x => perfil.regiones[x]) && (d.l || []).every(x => perfil.musicos[x]) && (!perfil.etapas || d.i.every(x => perfil.etapas[x]))), `${g.id}: el perfil de escucha tiene los ${g.discos.length} discos y sabe nombrar todo`);
  }
  const sinPaso = paginas.map(f => f.replace(/\\/g, '/').replace(/index\.html$/, '')).filter(u => { const h = leer(u); return !h.includes('http-equiv="refresh"') && !publicados.every(g => h.match(/<nav class="cambio-genero"[\s\S]*?<\/nav>/)?.[0].includes(`${g.id}/"`)); });
  ok(publicados.length > 1 && !sinPaso.length, `desde cualquier página se pasa a los ${publicados.length} géneros`, sinPaso.slice(0, 5).join(', '));
  const v = {};
  for (const g of publicados) vm.runInNewContext(fs.readFileSync(path.join(REC, g.id === 'jazz' ? 'indice.js' : `indice-${g.id}.js`), 'utf8'), { window: v });
  ok(publicados.every(g => v.INDICE_BUSQUEDA.some(x => x.url.startsWith(`${g.id}/`))), 'en las páginas comunes el buscador junta los géneros');
  const privacidad = leer('privacidad/');
  ok(/Bandcamp/.test(privacidad) && /Spotify/.test(privacidad), 'la página de privacidad nombra Spotify y Bandcamp');
}

// ---------- Fechas de grabación ----------
// La regla se escribe acá otra vez, aparte de la del sitio, para que un cambio en una se note.
for (const g of publicados) {
  const mal = [], cuenta = { dos: 0, una: 0 };
  for (const d of g.discos) {
    const { desde, hasta, detalle } = d.grabacion, copiado = desde === d.edicion.anio && hasta === d.edicion.anio && !detalle && (g.deBandas || d.verificacion === 'sin-verificar');
    const ficha = leer(`${g.id}/discos/${d.id}/`).match(/<dl class="ficha">([\s\S]*?)<\/dl>/)[1], dts = [...ficha.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]*)/g)];
    cuenta[copiado ? 'una' : 'dos']++;
    if (dts.some(x => x[1] === 'Grabado') === copiado || dts[copiado ? 0 : 1]?.[1] !== 'Editado' || !dts[copiado ? 0 : 1][2]) mal.push(d.id);
  }
  ok(!mal.length, `${g.id}: ${cuenta.dos} fichas muestran cuándo se grabó y ${cuenta.una}, solo cuándo se editó`, mal.slice(0, 10).join(', '));
}

// ---------- Playlists y paneles de los mapas ----------
{
  const playlists = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', 'playlists.json'), 'utf8'));
  ok([['jazz', 'recorrido'], ['post-rock', 'post-rock']].every(([id, clave]) => leer(`${id}/`).includes(`<a class="boton-playlist" href="${playlists[clave]}"`)), 'las portadas del jazz y del post-rock llevan a su playlist');
  for (const g of publicados) {
    const h = leer(`${g.id}/`).split('aria-labelledby="mapas"')[1]?.split('</section>')[0] || '', links = [...h.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)].map(x => x[1]);
    ok(links.length === g.mapas.length && g.mapas.every(m => !fichasDe(m).length || links.includes(`../${g.id}/${g.deBandas ? 'bandas' : 'musicos'}/${fichasDe(m)[0]}/#mapa`) && fichasDe(m).every(f => leer(`${g.id}/${g.deBandas ? 'bandas' : 'musicos'}/${f}/`).split('id="mapa"').length === 2)), `${g.id}: la portada lleva a sus ${g.mapas.length} mapas`, links.join(', '));
  }
  let paneles = 0; const flojos = [];
  for (const g of publicados) for (const m of g.mapas) for (const f of fichasDe(m).length ? fichasDe(m) : [null]) {
    const u = f ? `${g.id}/${g.deBandas ? 'bandas' : 'musicos'}/${f}/` : `${g.id}/mapas/${m.id}/`;
    for (const [, clave, h] of leer(u).matchAll(/<template data-panel-de="([^"]+)">([\s\S]*?)<\/template>/g)) {
      paneles++;
      const [id, suyo = g.id] = clave.split(':').reverse(), d = publicados.find(x => x.id === suyo).por.disco.get(id), links = [...h.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)].map(x => x[1]);
      const musicos = h.split('class="panel-musicos"')[1] || '';
      if (links.filter(x => x.endsWith(`/${suyo}/discos/${id}/`)).length !== 3 || !h.includes(`data-mapa-escuchar="${publicados.find(x => x.id === suyo).prefijo}disco:${id}"`) || d.musicos.some(x => x.musico && !musicos.includes(`/musicos/${x.musico}/"`))) flojos.push(clave);
    }
  }
  ok(paneles > 0 && !flojos.length, `los ${paneles} paneles de los mapas llevan a la ficha del disco y a la de cada músico, con la marca de su género`, flojos.join(', '));
}

// Sonidos, etapas y escenas: nada se cuenta dos veces, ningún link se corta y no queda rastro de las corrientes viejas.
function revisarCategorias(id) {
  const base = path.join(DIST, id), g = cargarGenero(id);
  const html = Object.fromEntries(fs.readdirSync(base, { recursive: true }).map(String).filter(f => f.endsWith('.html')).map(f => [`${id}/${f.replace(/\\/g, '/').replace(/index\.html$/, '')}`, fs.readFileSync(path.join(base, f), 'utf8')]));
  const viejas = Object.entries(html).filter(([, h]) => /\/corrientes\/|data-corriente|name="corriente"|corriente:|Corrientes?</.test(h)).map(([u]) => u);
  const recursos = archivos.filter(f => f.includes(`-${id}.`) && !f.startsWith('perfil')).filter(f => /corriente(s\/|s?"|:)/.test(fs.readFileSync(path.join(REC, f), 'utf8')));
  ok(!fs.existsSync(path.join(base, 'corrientes')) && !viejas.length && !recursos.length, `${id}: nada apunta a las corrientes viejas`, [...viejas, ...recursos].slice(0, 5).join(', '));

  const rotos = new Set();
  for (const [u, h] of Object.entries(html)) for (const [, href] of h.matchAll(/<a\b[^>]*?\bhref="([^"#]+)/g)) {
    if (/^(https?:|mailto:|data:)/.test(href)) continue;
    const { pathname, searchParams } = new URL(href, `http://x/${u}`), destino = decodeURIComponent(pathname.slice(1));
    if (!fs.existsSync(path.join(DIST, destino, 'index.html'))) rotos.add(`${u} → ${href}`);
    for (const [k, v] of searchParams) if (!html[destino]?.match(new RegExp(`<select name="${k}">.*?</select>`, 's'))?.[0].includes(`value="${v}"`)) rotos.add(`${u} → filtro ${k}=${v}`);
  }
  ok(!rotos.size, `${id}: todos los links internos y los filtros que traen existen`, [...rotos].slice(0, 5).join(' | '));

  const enLista = (u, clase) => [...html[u].matchAll(new RegExp(`<li class="${clase}"[\\s\\S]*?</li>`, 'g'))].map(m => m[0].match(/data-(?:marca-fila|marcar|oido)="([^"]+)"/)?.[1]);
  const unaVez = (listas, total, texto) => { const todos = listas.flat(); ok(todos.length === total && new Set(todos).size === total, texto, `${todos.length} en total, ${new Set(todos).size} distintos, ${total} esperados`); };
  unaVez(g.sonidos.map(s => enLista(`${id}/sonidos/${s.id}/`, 'fila-disco')), g.discos.length, `${id}: cada disco está en un solo sonido (${g.discos.length})`);
  unaVez(g.etapas.map(e => enLista(`${id}/etapas/${e.id}/`, 'tiempo-disco')), g.discos.length, `${id}: cada disco está en una sola etapa`);
  unaVez(g.etapas.map(e => enLista(`${id}/etapas/${e.id}/`, 'tarjeta-musico')), g.musicos.length, `${id}: cada banda aparece en una sola etapa`);
  const tapas = [...html[`${id}/`].matchAll(/(\d+) bandas? · (\d+) discos?/g)], suma = i => tapas.reduce((n, m) => n + +m[i], 0);
  ok(tapas.length === g.sonidos.length && suma(1) === g.musicos.length && suma(2) === g.discos.length, `${id}: las tapas suman ${g.musicos.length} bandas y ${g.discos.length} discos`, `${suma(1)} y ${suma(2)}`);
  // La portada: tres grupos con el mismo formato, y los dibujos con las cantidades de hoy.
  const grupos = html[`${id}/`].split('<section class="grupo-tapas').slice(1), negras = h => [...h.matchAll(/<a class="tapa-negra[\s\S]*?<\/a>/g)].map(m => m[0]);
  ok([g.sonidos, g.etapas, g.escenas].every((l, i) => negras(grupos[i] || '').length === l.length) && grupos.flatMap(negras).every(t => ['tapa-datos', '<svg', '<strong', 'tapa-frase'].every(x => t.includes(x))), `${id}: sonidos, etapas y escenas van en tapas del mismo formato`);
  const svgs = Object.keys(html).filter(u => u.startsWith(`${id}/`)).flatMap(u => [...html[u].matchAll(/<svg class="dibujo[^>]*>/g)].map(m => m[0]));
  ok(svgs.length && svgs.every(x => x.includes('aria-hidden="true"')), `${id}: los ${svgs.length} dibujos son decorativos para los lectores de pantalla`);
  const cabeceras = [['sonidos', g.sonidos], ['etapas', g.etapas], ['escenas', g.escenas]].flatMap(([t, l]) => l.map(x => html[`${id}/${t}/${x.id}/`]));
  ok(cabeceras.every(h => /<header class="portada-dibujo[\s\S]*?<div class="fondo[^>]*aria-hidden="true"><svg[\s\S]*?<h1/.test(h)), `${id}: las ${cabeceras.length} cabeceras llevan su dibujo de fondo`);
  const sueltos = new Set(Object.values(html).flatMap(h => [...h.matchAll(/--tinta-c(?:-claro|-oscuro)?:(#[0-9a-f]+)/g)].map(m => m[1])).filter(c => !Object.values(g.acento).includes(c)));
  ok(!sueltos.size, `${id}: lo que se lee usa solo los violetas del acento`, [...sueltos].join(', '));
  const porAnio = discosPorAnio(g).reduce((n, a) => n + a.n, 0);
  ok(porAnio === g.discos.length, `${id}: las barras por año suman los ${g.discos.length} discos`, porAnio);
  const conCiudad = e => new Set(e.bandas.map(x => ciudadDe(g, g.musicos.find(m => m.id === x))).filter(Boolean)).size;
  ok(g.escenas.every(e => (html[`${id}/escenas/${e.id}/`].match(/<svg class="dibujo[\s\S]*?<\/svg>/)?.[0].match(/class="punto"/g) || []).length === conCiudad(e)), `${id}: cada mapa tiene un punto por ciudad con bandas`);
  ok(g.sonidos.every(s => html[`${id}/`].includes(s.frase) && html[`${id}/sonidos/${s.id}/`].includes(s.frase)), `${id}: cada sonido se muestra con su frase`);
  const recopilaciones = g.discos.filter(d => d.compilacion);
  ok(recopilaciones.every(d => { const e = g.etapas.find(x => x.id === d.etapa); return d.grabacion.hasta >= e.periodo.desde && (e.periodo.hasta === null || d.grabacion.hasta <= e.periodo.hasta) && html[`${id}/discos/${d.id}/`].includes('Editado') && html[`${id}/discos/${d.id}/`].includes('Grabado'); }), `${id}: las ${recopilaciones.length} recopilaciones van en la etapa en que se grabaron y muestran los dos años`);
}

console.log(mal ? `${mal} fallas` : 'Todo bien');
process.exitCode = mal ? 1 : 0;
