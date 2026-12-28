// Tapas de disco. La página lleva siempre la tapa tipográfica; sitio/portadas.js la cambia por la portada real cuando
// termina de cargar. Las portadas son del Cover Art Archive: en los datos queda su dirección, nunca la imagen.

// Figuras abstractas para que las tapas tipográficas no sean todas iguales.
const FIGURAS = [
  '<circle cx="78" cy="38" r="34" fill="currentColor" opacity=".16"/>',
  '<path d="M0 26h100v5H0zM0 36h100v3H0zM0 44h100v2H0z" fill="currentColor" opacity=".2"/>',
  '<path d="M100 14a34 34 0 0 0 0 52z" fill="currentColor" opacity=".3"/>',
  '<path d="M52 16h10v30H52zM66 16h10v18H66zM80 16h10v38H80z" fill="currentColor" opacity=".2"/>',
  '<path d="M100 12v56L44 12z" fill="#16130f" opacity=".3"/>',
  '<g fill="none" stroke="currentColor" stroke-width="1.6" opacity=".35"><circle cx="74" cy="40" r="8"/><circle cx="74" cy="40" r="15"/><circle cx="74" cy="40" r="22"/><circle cx="74" cy="40" r="29"/></g>',
  '<g fill="currentColor" opacity=".3"><circle cx="54" cy="24" r="4"/><circle cx="68" cy="24" r="4"/><circle cx="82" cy="24" r="4"/><circle cx="68" cy="38" r="4"/><circle cx="82" cy="38" r="4"/><circle cx="82" cy="52" r="4"/></g>',
];
export const SPRITE = `<svg width="0" height="0" class="figuras" aria-hidden="true"><defs>${FIGURAS.map((f, i) => `<symbol id="fig-${i}" viewBox="0 0 100 100" preserveAspectRatio="none">${f}</symbol>`).join('')}</defs></svg>`;

const figuraDe = id => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % FIGURAS.length;

// Parte el título en renglones y elige el cuerpo de letra más grande que entra (en % del ancho de la tapa).
const ANCHO_LETRA = 0.42; // League Gothic en mayúsculas, con margen
export function componerTitulo(titulo) {
  const partes = String(titulo).split(/\s+/).filter(Boolean);
  let mejor = { f: 0, renglones: [titulo] };
  for (let n = 1; n <= Math.min(partes.length, 7); n++) {
    // El ancho mínimo de renglón con el que las palabras entran en n renglones.
    const total = partes.join(' ').length;
    for (let ancho = Math.max(...partes.map(p => p.length)); ancho <= total; ancho++) {
      const renglones = [];
      for (const p of partes) {
        const u = renglones.length - 1;
        if (u >= 0 && `${renglones[u]} ${p}`.length <= ancho) renglones[u] += ` ${p}`; else renglones.push(p);
      }
      if (renglones.length > n) continue;
      const f = Math.min(42, 88 / (Math.max(...renglones.map(r => r.length)) * ANCHO_LETRA), 74 / (renglones.length * 0.84));
      if (f > mejor.f) mejor = { f, renglones };
      break;
    }
  }
  return { f: Math.round(mejor.f * 10) / 10, renglones: mejor.renglones };
}

export function tapaDisco(d, { esc, corto = d.credito, clase = '', estilo = '', alt = '' }) {
  const { f, renglones } = componerTitulo(d.titulo);
  // El nombre completo va solo donde entra entero: hasta 12 letras, siempre; hasta 24, en las tapas de más de 205 px.
  const largo = d.credito.length;
  const clases = `${clase ? ` ${clase}` : ''}${largo > 24 ? ' td-nunca' : largo > 12 ? ' td-si-entra' : ''}`;
  return `<span class="tapa-disco${clases}"${d.portada ? ` data-portada="${d.portada}"` : ''}${alt ? ` data-alt="${esc(alt)}"` : ''} style="${estilo ? `${estilo};` : ''}--f:${f}" aria-hidden="true"><svg><use href="#fig-${figuraDe(d.id)}"/></svg><span class="td-arriba"><span class="td-largo">${esc(d.credito)}</span><span class="td-corto">${esc(corto)}</span><span class="td-anio">${d.edicion.anio}</span></span><span class="td-titulo">${renglones.map(esc).join('<br>')}</span></span>`;
}

// Dirección final de la portada chica en Internet Archive (la mide y anota scripts/musicbrainz.mjs).
export const PORTADA = /^https:\/\/([a-z0-9.-]+\.)?archive\.org\/([a-z0-9]+\/)+mbid-[0-9a-f-]{36}\/mbid-[0-9a-f-]{36}-\d+_thumb250\.jpg$/;
