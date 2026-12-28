// Prueba las reglas de los mapas de conexiones y las tapas, sin navegador ni red. Uso: npm run probar:mapas
import fs from 'node:fs';
import path from 'node:path';
import { cargarGenero, cargarGeneros, RAIZ } from './datos.mjs';
import { revisarMapa, personasDelMapa, idsDelMapa } from './mapas.mjs';
import { tapaDisco, componerTitulo, PORTADA } from './tapas.mjs';

let fallas = 0;
const ok = (c, t) => { if (!c) fallas++; console.log(`${c ? 'OK   ' : 'FALLA'} ${t}`); };
const g = cargarGenero('jazz');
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
frena(m => { m.lineas[0].discos[0].disco = 'no-existe'; }, 'disco inexistente', 'un disco no existe');
frena(m => { m.lineas[0].discos[0].disco = 'nefertiti'; }, 'está dos veces', 'un disco se repite');
frena(m => { m.lineas = []; }, 'al menos una línea', 'no hay líneas');
ok(personasDelMapa(miles, g).get('Jimmy Cobb').discos.length === 5, 'Jimmy Cobb, sin ficha, se reconoce en sus 5 discos del mapa');

const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// Las tapas y las listas de temas se controlan en todos los géneros cargados.
for (const otro of cargarGeneros().map(x => x.id).filter(id => id !== 'jazz' && fs.existsSync(path.join(RAIZ, 'datos', id, 'genero.json')))) {
  const o = cargarGenero(otro);
  ok(o.discos.every(d => !d.portada || (PORTADA.test(d.portada) && d.ids.musicbrainz)), `${otro}: las ${o.discos.filter(d => d.portada).length} portadas son de Internet Archive`);
  ok(o.discos.every(d => { const { f, renglones } = componerTitulo(d.titulo); return f > 0 && Number.isFinite(f) && renglones.join(' ') === d.titulo.split(/\s+/).join(' '); }), `${otro}: ningún título pierde palabras en la tapa tipográfica`);
  ok(o.discos.every(d => !d.temas || (d.temasFuente === 'Bandcamp' ? /^https:\/\/[a-z0-9-]+\.bandcamp\.com\/album\//.test(d.temasUrl) : d.temasEdicion)), `${otro}: cada lista de temas dice de qué edición sale`);
  ok(o.mapas.every(m => !revisarMapa(m, o).length), `${otro}: mapas válidos (${o.mapas.length})`);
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
