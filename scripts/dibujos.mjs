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
const svg = (dentro, clase, alto = 72, ajuste = 'xMaxYMid meet') => `<svg class="dibujo${clase ? ` ${clase}` : ''}" viewBox="0 0 160 ${alto}" style="--alto:${alto}" fill="none" stroke="currentColor" aria-hidden="true" focusable="false" preserveAspectRatio="${ajuste}">${dentro}</svg>`;

export const dibujoDeSonido = (g, s, clase = '') => svg(g.dibujos[s.id], `${clase}${['pulso-bajo', 'gravedad', 'deshielo'].includes(s.id) ? ' lleno' : ''}`.trim());

export function discosPorAnio(g) {
  const anios = g.discos.map(anioDeEtapa), ini = Math.min(g.etapas[0].periodo.desde, ...anios), fin = Math.max(...anios);
  return Array.from({ length: fin - ini + 1 }, (_, i) => ({ anio: ini + i, n: anios.filter(a => a === ini + i).length }));
}
export function dibujoDeEtapa(g, e, clase = '', ajuste) {
  const barras = discosPorAnio(g), paso = 160 / barras.length, alto = 68 / Math.max(...barras.map(b => b.n));
  // Las encendidas y las apagadas, cada grupo en un solo trazo.
  const trazo = lista => lista.map(b => `M${uno((b.i + 0.5) * paso)} 72V${uno(72 - Math.max(1, b.n * alto))}`).join('');
  const [si, no] = [true, false].map(v => barras.map((b, i) => ({ ...b, i })).filter(b => (b.anio >= e.periodo.desde && b.anio <= (e.periodo.hasta ?? Infinity)) === v));
  return svg(`<g stroke-width="${Math.round(paso * 70.5) / 100}"><path class="apagada" d="${trazo(no)}"/><path d="${trazo(si)}"/></g>`, clase, 72, ajuste);
}

export function dibujoDeEscena(g, e, clase = '', trazos) {
  const mapa = { ...g.mapasDeEscenas[e.id], ...trazos };
  return svg(`<path d="${mapa.silueta}" fill="currentColor" stroke="none"/>${mapa.zonas ? `<path class="zona" d="${mapa.zonas}" stroke="none"/>` : ''}${puntosDeEscena(g, e).map(p => `<circle class="punto" cx="${p.x}" cy="${p.y}" r="${p.r}"/>`).join('')}`, `mapa-escena${clase ? ` ${clase}` : ''}`, mapa.alto);
}

// El mapa de conexiones en chico: el disco de inicio y sus líneas. Cada punto es un disco, más grande cuanta más gente lo une con el anterior.
export function dibujoDeMapa(m) {
  const pasos = Math.max(...m.lineas.map(l => l.discos.length)), n = m.lineas.length;
  const x = i => uno(48 + (i * 102) / Math.max(1, pasos - 1)), y = i => (n > 1 ? uno(9 + (i * 54) / (n - 1)) : 36);
  const gente = p => ['musicos', 'produccion', 'grabacion'].reduce((s, k) => s + (p[k]?.length || 0), 0);
  const vias = `M12 36H27M27 ${y(0)}V${y(n - 1)}${m.lineas.map((l, i) => `M27 ${y(i)}H${x(l.discos.length - 1)}`).join('')}`;
  const puntos = m.lineas.flatMap((l, i) => l.discos.map((p, k) => `<circle class="punto" cx="${x(k)}" cy="${y(i)}" r="${uno(2.2 + 0.6 * Math.min(5, gente(p)))}"/>`));
  return svg(`<path stroke-width="1.6" d="${vias}"/><circle class="punto" cx="12" cy="36" r="7"/>${puntos.join('')}`, 'mini-mapa', 72, 'xMidYMid meet');
}

// ---------- El fondo de las cabeceras ----------
// Ondas y barras se estiran a lo ancho; los mapas, los puntos y el círculo conservan su forma. La clase dice cómo se ubica cada uno.
const FONDOS = { 'pulso-bajo': ['bloque', 'none'], gravedad: ['bloque', 'none'], deshielo: ['puntos', 'xMaxYMid slice'], madrugada: ['luna', 'xMidYMid meet'] };
export const fondoDe = {
  sonido(g, s) {
    const [clase, ajuste] = FONDOS[s.id] || ['linea', 'none'];
    // El horizonte de Madrugada sigue más allá del cuadro, para cruzar toda la cabecera.
    const dibujo = s.id === 'madrugada' ? g.dibujos[s.id].replace('M0 60H160', 'M-400 60H560') : g.dibujos[s.id];
    return { clase, svg: svg(dibujo, '', 72, ajuste) };
  },
  etapa: (g, e) => ({ clase: 'bloque', svg: dibujoDeEtapa(g, e, '', 'none') }),
  escena(g, e) {
    const { detalle, detalleZonas } = g.mapasDeEscenas[e.id];
    return { clase: 'mapa', svg: dibujoDeEscena(g, e, '', { silueta: detalle, zonas: detalleZonas }) };
  },
};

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
    if (!g.mapasDeEscenas[e.id].detalle) mal.push([`escena ${e.id}`, 'no tiene el mapa con detalle de su cabecera']);
    for (const id of e.bandas) { const m = g.por.musico.get(id); if (m.ciudad && !ciudadDe(g, m)) mal.push([`escena ${e.id}`, `falta ${m.ciudad} (${m.pais}) en ciudades.json, por ${m.nombre}`]); }
    for (const p of puntosDeEscena(g, e)) if (p.x < 0 || p.x > 160 || p.y < -2 || p.y > mapaAlto(g, e) + 2) mal.push([`escena ${e.id}`, `${p.ciudad} cae fuera del mapa`]);
  }
  return mal;
}
