// Prueba las reglas de los mapas de conexiones y las tapas, sin navegador ni red. Uso: npm run probar:mapas
import fs from 'node:fs';
import path from 'node:path';
import { cargarGenero, cargarGeneros, RAIZ } from './datos.mjs';
import { revisarMapa, personasDelMapa, puntosDelMapa, rotuloDe, tituloDe } from './mapas.mjs';
import { tapaDisco, componerTitulo, PORTADA } from './tapas.mjs';

let fallas = 0;
const ok = (c, t) => { if (!c) fallas++; console.log(`${c ? 'OK   ' : 'FALLA'} ${t}`); };
const g = cargarGenero('jazz');
const idsDelMapa = m => puntosDelMapa(m, g).map(p => p.clave);
const miles = g.mapas.find(m => m.id === 'miles-davis');
const con = cambio => { const m = structuredClone(miles); cambio(m); return revisarMapa(m, g); };
const frena = (cambio, texto, t) => ok(con(cambio).some(e => e.includes(texto)), `frena si ${t}`);

g.mapas.forEach(m => ok(!revisarMapa(m, g).length, `el mapa ${m.id} es válido`));
ok(idsDelMapa(miles).length === 17 && miles.lineas.length === 4, 'el mapa de Miles tiene 17 discos y 4 líneas');
frena(m => { [m.lineas[0].discos[3], m.lineas[3].discos[3]] = [m.lineas[3].discos[3], m.lineas[0].discos[3]]; }, 'no comparten ningún músico', 'dos discos seguidos no comparten músicos');
frena(m => { m.lineas[1].discos[0].musicos = ['Bill Evans']; }, 'no toca en los dos discos', 'un músico nombrado no toca en los dos');
frena(m => { m.lineas[0].discos[0].frase = 'una dos tres cuatro cinco seis siete ocho nueve diez once doce trece'; }, 'el máximo es 12', 'la frase pasa de 12 palabras');
frena(m => { m.lineas[0].discos[0].frase = ' '; }, 'falta la frase', 'falta la frase');
frena(m => { m.lineas[0].discos[0].rotulo = 'Coltrane y Evans'; }, 'no coincide con sus músicos', 'el rótulo corto nombra a otros');
{
  const shorter = g.mapas.find(m => m.id === 'wayne-shorter'), paso = (m, id) => m.lineas.flatMap(l => l.discos).find(p => p.disco === id);
  const frenaS = (id, cambio, texto, t) => { const m = structuredClone(shorter); cambio(paso(m, id)); ok(revisarMapa(m, g).some(e => e.includes(texto)), `frena si ${t}`); };
  ok(rotuloDe(paso(shorter, 'nefertiti')) === 'Davis, Shorter, Williams y otros', 'con más de cuatro en común, el rótulo nombra a tres y termina en "y otros"');
  frenaS('nefertiti', p => { p.rotulo = 'Davis, Shorter y Williams'; }, 'termina en "y otros"', 'comparten más de cuatro y el rótulo no lo dice');
  frenaS('free-for-all', p => { p.musicos = ['Wayne Shorter']; delete p.rotulo; }, 'falta Freddie Hubbard', 'comparten hasta cuatro y falta uno');
  frenaS('free-for-all', p => { p.rotulo += ' y otros'; }, 'los nombra a todos', 'dice "y otros" y ya están todos');
}
frena(m => { m.lineas[0].discos[0].disco = 'no-existe'; }, 'disco inexistente', 'un disco no existe');
frena(m => { m.lineas[0].discos[0].disco = 'nefertiti'; }, 'está dos veces', 'un disco se repite');
frena(m => { delete m.musico; m.musicos = ['miles', 'no-existe']; }, 'músico inexistente: no-existe', 'una ficha de un mapa compartido no existe');
frena(m => { delete m.musico; m.musicos = ['miles', 'coltrane']; }, 'ya tiene el mapa john-coltrane', 'una ficha queda con dos mapas');
frena(m => { m.musicos = ['miles', 'gillespie']; }, 'reemplaza a "musico"', 'un mapa dice musico y musicos');
ok(tituloDe({ d: { titulo: 'Standards, Vol. 1' } }) === 'Standards, Vol.\u00a01', 'en los títulos, "Vol. 1" no se separa');
frena(m => { m.lineas = []; }, 'al menos una línea', 'no hay líneas');
for (const [id, n] of [['hugo-fattoruso', 15], ['bebo-valdes', 14], ['john-coltrane', 16], ['thelonious-monk', 15], ['bill-evans', 13], ['charles-mingus', 14], ['duke-ellington', 15], ['parker-gillespie', 14], ['las-voces', 14], ['sonny-rollins', 14], ['ornette-coleman', 14], ['wayne-shorter', 14], ['art-blakey', 13], ['herbie-hancock', 14], ['keith-jarrett', 13], ['charlie-haden', 14], ['alice-coltrane', 14], ['bill-frisell', 15], ['geri-allen', 12], ['esperanza-spalding', 14], ['blue-note', 15], ['ecm', 15]]) ok(idsDelMapa(g.mapas.find(m => m.id === id)).length === n, `el mapa ${id} tiene ${n} discos`);
ok(personasDelMapa(g.mapas.find(m => m.id === 'bebo-valdes'), g).get('cachao').discos.length === 2, 'Cachao e Israel "Cachao" López son una sola persona');
ok(personasDelMapa(g.mapas.find(m => m.id === 'hugo-fattoruso'), g).get('ofattoruso').discos.length === 5, 'Osvaldo Fattoruso es uno solo, también donde figuraba como George o Jorge Osvaldo');
ok(personasDelMapa(miles, g).get('Jimmy Cobb').discos.length === 5, 'Jimmy Cobb, sin ficha, se reconoce en sus 5 discos del mapa');

// Los sellos: página propia, con presentación y fuentes, y todos sus discos son del sello.
for (const [id, sello] of [['blue-note', 'Blue Note'], ['ecm', 'ECM']]) {
  const m = g.mapas.find(x => x.id === id), ajenos = puntosDelMapa(m, g).filter(p => p.d.sello !== sello).map(p => p.clave);
  ok(!ajenos.length, `todos los discos del mapa ${id} son de ${sello}${ajenos.length ? `: ${ajenos}` : ''}`);
  for (const campo of ['presentacion', 'respaldo']) { const c = structuredClone(m); delete c[campo]; ok(revisarMapa(c, g).some(e => e.includes('sin ficha, necesita')), `frena si a ${id} le falta "${campo}"`); }
}

const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// Los mapas del post-rock: uniones por producción o grabación, discos de otro género y formas cortas.
{
  const pr = cargarGenero('post-rock'), todos = [g, pr], de = id => pr.mapas.find(m => m.id === id);
  const conPr = (id, cambio) => { const m = structuredClone(de(id)); cambio(m); return revisarMapa(m, pr, todos); };
  const frenaPr = (id, cambio, texto, t) => ok(conPr(id, cambio).some(e => e.includes(texto)), `post-rock: frena si ${t}`);
  for (const id of ['godspeed', 'tortoise', 'mogwai']) ok(de(id) && !revisarMapa(de(id), pr, todos).length && idsDelMapa(de(id)).length === 17, `post-rock: el mapa ${id} es válido, con 17 discos`);
  for (const [id, n] of [['slint', 17], ['talk-talk', 10], ['mono', 16], ['explosions-in-the-sky', 15]]) ok(de(id) && !revisarMapa(de(id), pr, todos).length && puntosDelMapa(de(id), pr, todos).length === n, `post-rock: el mapa ${id} es válido, con ${n} discos`);
  frenaPr('talk-talk', m => { m.lineas[2].discos.push({ disco: 'space-is-the-place', genero: 'jazz', musicos: ['Danny Thompson'], frase: 'No es la misma persona.' }); }, 'es una persona en cada género', 'dos homónimos quedan en el mismo mapa');
  frenaPr('mogwai', m => { m.lineas[2].discos[0].produccion = ['Steve Albini']; }, 'no figura en la producción', 'quien une por producción no produjo el disco');
  frenaPr('mogwai', m => { m.lineas[1].discos[0].grabacion = ['Errors']; }, 'no figura en "young-team"', 'quien une por grabación no está en el anterior');
  frenaPr('mogwai', m => { m.lineas[2].discos[0].musicos = ['Paul Savage']; }, 'no toca en los dos discos', 'alguien que solo produce figura como músico');
  frenaPr('tortoise', m => { delete m.lineas[2].discos[2].genero; }, 'disco inexistente', 'a un disco de jazz le falta el género');
  frenaPr('tortoise', m => { m.lineas[2].discos[2].genero = 'clasica'; }, 'género inexistente', 'el género no existe');
  frenaPr('tortoise', m => { m.lineas[3].discos[1].genero = 'jazz'; }, 'no comparten ningún músico', 'se confunden los dos discos con id "standards"');
  frenaPr('godspeed', m => { m.lineas[0].discos[0].corto = 'Otra cosa…'; }, 'no es el principio', 'la forma corta no sale del título');
  ok(rotuloDe(de('mogwai').lineas[2].discos[0]) === 'Paul Savage, producción', 'el rótulo aclara la producción');
  const mono = personasDelMapa(de('mono'), pr, todos).get('Mono');
  ok(mono.discos.length === 8 && mono.toca && mono.ficha.id === 'mono', 'Mono, como banda, está en sus 8 discos del mapa y lleva a su ficha');
  const thompson = personasDelMapa(de('talk-talk'), pr, todos).get('Danny Thompson');
  ok(thompson.discos.length === 1 && !thompson.ficha, 'Danny Thompson, el contrabajista, no se une con el saxofonista del jazz');
  const parker = personasDelMapa(de('tortoise'), pr, todos).get('jeff-parker');
  ok(parker.discos.length === 8 && parker.discos.includes('jazz:the-new-breed') && parker.ficha.g === g, 'Jeff Parker es uno solo en los dos géneros, con su ficha del jazz');
}
// Las tapas y las listas de temas se controlan en todos los géneros cargados.
for (const otro of cargarGeneros().map(x => x.id).filter(id => id !== 'jazz' && fs.existsSync(path.join(RAIZ, 'datos', id, 'genero.json')))) {
  const o = cargarGenero(otro);
  ok(o.discos.every(d => !d.portada || (PORTADA.test(d.portada) && d.ids.musicbrainz)), `${otro}: las ${o.discos.filter(d => d.portada).length} portadas son de Internet Archive`);
  ok(o.discos.every(d => { const { f, renglones } = componerTitulo(d.titulo); return f > 0 && Number.isFinite(f) && renglones.join(' ') === d.titulo.split(/\s+/).join(' '); }), `${otro}: ningún título pierde palabras en la tapa tipográfica`);
  ok(o.discos.every(d => !d.temas || (d.temasFuente === 'Bandcamp' ? /^https:\/\/[a-z0-9-]+\.bandcamp\.com\/album\//.test(d.temasUrl) : d.temasEdicion)), `${otro}: cada lista de temas dice de qué edición sale`);
  ok(o.mapas.every(m => !revisarMapa(m, o, [g, o]).length), `${otro}: mapas válidos (${o.mapas.length})`);
}
const conPortada = g.discos.filter(d => d.portada);
ok(conPortada.length > 0 && conPortada.every(d => PORTADA.test(d.portada) && d.ids.musicbrainz && tapaDisco(d, { esc }).includes(`data-portada="${d.portada}"`)), `las ${conPortada.length} portadas son de Internet Archive y tienen id de MusicBrainz`);
ok(g.discos.filter(d => !d.portada).every(d => !tapaDisco(d, { esc }).includes('data-portada')), 'los discos sin portada no piden nada');
ok(g.discos.every(d => { const { f, renglones } = componerTitulo(d.titulo); return f > 0 && Number.isFinite(f) && renglones.join(' ') === d.titulo.split(/\s+/).join(' '); }), 'ningún título pierde palabras en la tapa tipográfica');
// De Spotify quedan solo los links.
const crudo = JSON.stringify(g.discos);
ok(!/scdn\.co|spotifycdn|tituloEnSpotify|porSimilitud|api-spotify|"temasFuente":"Spotify"/.test(crudo), 'no quedan datos de la API de Spotify en las fichas');
ok(g.discos.every(d => !d.temas || (d.temasFuente !== 'MusicBrainz' || d.temasEdicion)), 'cada lista de temas dice de qué edición sale');

console.log(fallas ? `${fallas} falla(s)` : 'Todo bien');
process.exitCode = fallas ? 1 : 0;
