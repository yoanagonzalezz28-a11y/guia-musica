// Controla el sitio ya construido (dist/), sin navegador ni red. Corre también al publicar. Uso: npm run probar:sitio
// 1. Todo CSS, JS y dato propio se pide con la versión de su contenido. 2. El buscador pone primero la ficha que se llama así.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { RAIZ } from './datos.mjs';

const DIST = path.join(RAIZ, 'dist'), REC = path.join(DIST, 'recursos');
let mal = 0;
const ok = (c, texto, detalle = '') => { if (!c) mal++; console.log(`${c ? 'OK   ' : 'MAL  '} ${texto}${c ? '' : ` ${detalle}`}`); };

// ---------- Versiones ----------
const archivos = fs.readdirSync(REC);
const version = Object.fromEntries(archivos.map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(REC, f))).digest('hex').slice(0, 10)]));
const paginas = fs.readdirSync(DIST, { recursive: true }).map(String).filter(f => f.endsWith('.html'));
const malos = new Set(), pedidos = new Set();
for (const f of paginas) {
  const html = fs.readFileSync(path.join(DIST, f), 'utf8');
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
for (const f of archivos.filter(f => /^indice-.+\.js$/.test(f))) {
  const id = f.slice(7, -3), v = {};
  for (const x of [f, 'buscador.js']) vm.runInNewContext(fs.readFileSync(path.join(REC, x), 'utf8'), { window: v });
  const lista = v.Buscador.preparar(v.INDICE_BUSQUEDA);
  for (const tipo of ['Banda', 'Corriente', 'Disco']) {
    const deTipo = v.INDICE_BUSQUEDA.filter(x => x.tipo === tipo);
    // Un disco puede llamarse como su banda: ahí va primero la banda.
    const fallan = deTipo.filter(x => { const r = v.Buscador.buscar(lista, x.titulo); return r[0]?.titulo !== x.titulo && !(tipo === 'Disco' && r.some(y => y.url === x.url)); });
    ok(deTipo.length > 0 && !fallan.length, `${id}: buscar cada ${tipo.toLowerCase()} (${deTipo.length}) lo encuentra`, fallan.map(x => x.titulo).join(', '));
  }
  ok(v.INDICE_BUSQUEDA.every(x => x.url.startsWith(`${id}/`)), `${id}: el buscador no sale del género`, v.INDICE_BUSQUEDA.find(x => !x.url.startsWith(`${id}/`))?.url);
  const inicio = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'), publicado = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', id, 'genero.json'), 'utf8')).publicado;
  if (publicado === false) ok(!inicio.includes(`${id}/`), `${id}: sin publicar, la portada del sitio no lo enlaza`);
}

console.log(mal ? `${mal} fallas` : 'Todo bien');
process.exitCode = mal ? 1 : 0;
