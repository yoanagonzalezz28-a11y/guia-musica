// Dibujos de los géneros de bandas: uno fijo por sonido, barras por etapa y un mapa por escena, más la escala de color.
// Todos miden 160 × 72 (los mapas altos, un poco más) y son decorativos: el nombre y las cantidades van siempre escritos al lado.
import { anioDeEtapa } from './datos.mjs';

// ---------- La escala: de profundo a lavanda, según el lugar dentro del grupo ----------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => `#${c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
export function tono({ desde, hasta }, i, n) {
  // Diez pasos fijos: un grupo de cinco toma uno de cada dos, y los tonos coinciden entre grupos.
  const t = n > 1 ? Math.min(1, (i * 10) / n / 9) : 0, [a, b] = [rgb(desde), rgb(hasta)];
  return hex(a.map((v, k) => v + (b[k] - v) * t));
}
// Aclara u oscurece sin perder saturación: mezclar con negro o blanco dejaría los violetas grises.
export function conLuz(color, l) {
  const [r, g, b] = rgb(color).map(v => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, L = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * L - 1)) : 0, h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h % 2) - 1)), m = l - c / 2;
  return hex([[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6].map(v => (v + m) * 255));
}
export const luzDe = color => { const c = rgb(color); return (Math.max(...c) + Math.min(...c)) / 510; };

// ---------- Mapas ----------
const RAD = Math.PI / 180;
// De longitud y latitud a un plano de radio 1, con el norte arriba. Son las fórmulas de Snyder para la esfera.
const PLANOS = {
  mercator: () => (x, y) => [x, -Math.log(Math.tan(Math.PI / 4 + y / 2))],
  // Cónica de Albers: la de los mapas de Estados Unidos.
  albers: ({ centro, paralelos }) => {
    const [l0, f0] = centro.map(v => v * RAD), [f1, f2] = paralelos.map(v => v * RAD);
    const n = (Math.sin(f1) + Math.sin(f2)) / 2, c = Math.cos(f1) ** 2 + 2 * n * Math.sin(f1), ro = f => Math.sqrt(c - 2 * n * Math.sin(f)) / n;
    return (x, y) => [ro(y) * Math.sin(n * (x - l0)), ro(y) * Math.cos(n * (x - l0)) - ro(f0)];
  },
  // Azimutal de áreas iguales de Lambert, para regiones altas o anchas.
  azimutal: ({ centro }) => {
    const [l0, f0] = centro.map(v => v * RAD);
    return (x, y) => {
      const c = Math.cos(x - l0), k = Math.sqrt(2 / (1 + Math.sin(f0) * Math.sin(y) + Math.cos(f0) * Math.cos(y) * c));
      return [k * Math.cos(y) * Math.sin(x - l0), -k * (Math.cos(f0) * Math.sin(y) - Math.sin(f0) * Math.cos(y) * c)];
    };
  },
};
export function proyectar(p) {
  const plano = PLANOS[p.tipo](p), { escala = 1, corrimiento: [dx, dy] = [0, 0] } = p;
  return (lon, lat) => { const [x, y] = plano(lon * RAD, lat * RAD); return [x * escala + dx, y * escala + dy]; };
}
const uno = v => Math.round(v * 10) / 10;

// Un punto por ciudad con bandas. Sin ciudad confirmada no hay punto.
export function puntosDeEscena(g, e) {
  const mapa = g.mapasDeEscenas[e.id], aqui = proyectar(mapa.proyeccion), porCiudad = new Map();
  for (const id of e.bandas) {
    const m = g.por.musico.get(id), c = m.ciudad && ciudadDe(g, m);
    if (c) porCiudad.set(c, (porCiudad.get(c) || 0) + 1);
  }
  // El área crece con la cantidad. Los grandes van primero, para que no tapen a los chicos.
  return [...porCiudad].map(([c, n]) => { const [x, y] = aqui(c.lon, c.lat); return { ciudad: c.ciudad, n, x: uno(x), y: uno(y), r: uno(2 + 0.5 * Math.sqrt(n)) }; }).sort((a, b) => b.n - a.n);
}
export const ciudadDe = (g, m) => g.ciudades.find(c => c.ciudad === m.ciudad && m.paises.includes(c.pais));

// ---------- Los tres dibujos ----------
const svg = (dentro, clase, alto = 72) => `<svg class="dibujo${clase ? ` ${clase}` : ''}" viewBox="0 0 160 ${alto}" style="--alto:${alto}" fill="none" stroke="currentColor" aria-hidden="true" focusable="false" preserveAspectRatio="xMaxYMid meet">${dentro}</svg>`;

export const dibujoDeSonido = (g, s, clase = '') => svg(g.dibujos[s.id], `${clase}${['pulso-bajo', 'gravedad', 'deshielo'].includes(s.id) ? ' lleno' : ''}`.trim());

export function discosPorAnio(g) {
  const anios = g.discos.map(anioDeEtapa), ini = Math.min(g.etapas[0].periodo.desde, ...anios), fin = Math.max(...anios);
  return Array.from({ length: fin - ini + 1 }, (_, i) => ({ anio: ini + i, n: anios.filter(a => a === ini + i).length }));
}
export function dibujoDeEtapa(g, e, clase = '') {
  const barras = discosPorAnio(g), paso = 160 / barras.length, alto = 68 / Math.max(...barras.map(b => b.n));
  // Las encendidas y las apagadas, cada grupo en un solo trazo.
  const trazo = lista => lista.map(b => `M${uno((b.i + 0.5) * paso)} 72V${uno(72 - Math.max(1, b.n * alto))}`).join('');
  const [si, no] = [true, false].map(v => barras.map((b, i) => ({ ...b, i })).filter(b => (b.anio >= e.periodo.desde && b.anio <= (e.periodo.hasta ?? Infinity)) === v));
  return svg(`<g stroke-width="${Math.round(paso * 70.5) / 100}"><path class="apagada" d="${trazo(no)}"/><path d="${trazo(si)}"/></g>`, clase);
}

export function dibujoDeEscena(g, e, clase = '') {
  const mapa = g.mapasDeEscenas[e.id];
  return svg(`<path d="${mapa.silueta}" fill="currentColor" stroke="none"/>${mapa.zonas ? `<path class="zona" d="${mapa.zonas}" stroke="none"/>` : ''}${puntosDeEscena(g, e).map(p => `<circle class="punto" cx="${p.x}" cy="${p.y}" r="${p.r}"/>`).join('')}`, `mapa-escena${clase ? ` ${clase}` : ''}`, mapa.alto);
}

const mapaAlto = (g, e) => g.mapasDeEscenas[e.id].alto;

// Lo que tiene que estar para poder dibujar. Devuelve [quién, qué falta].
export function revisarDibujos(g) {
  const mal = [];
  for (const s of g.sonidos) if (!g.dibujos[s.id]) mal.push([`sonido ${s.id}`, 'no tiene dibujo en dibujos.json']);
  const vistas = new Set();
  for (const c of g.ciudades) {
    const d = `ciudad ${c.ciudad} (${c.pais})`;
    if (!(Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180) || !/^Q\d+$/.test(c.wikidata || '')) mal.push([d, 'necesita lat, lon y su id de Wikidata']);
    if (vistas.has(d)) mal.push([d, 'está repetida']); vistas.add(d);
  }
  for (const e of g.escenas) {
    if (!g.mapasDeEscenas[e.id]) { mal.push([`escena ${e.id}`, 'no tiene mapa en mapas-escenas.json']); continue; }
    for (const id of e.bandas) { const m = g.por.musico.get(id); if (m.ciudad && !ciudadDe(g, m)) mal.push([`escena ${e.id}`, `falta ${m.ciudad} (${m.pais}) en ciudades.json, por ${m.nombre}`]); }
    for (const p of puntosDeEscena(g, e)) if (p.x < 0 || p.x > 160 || p.y < -2 || p.y > mapaAlto(g, e) + 2) mal.push([`escena ${e.id}`, `${p.ciudad} cae fuera del mapa`]);
  }
  return mal;
}
