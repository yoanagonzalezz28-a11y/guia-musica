// Ficha de una banda: la ficha principal de los géneros que no se cuentan por músicos, como el post-rock.
// Recibe de construir.mjs las piezas compartidas (tapas, listas, marcas) y arma lo propio: integrantes, etapas y disco clave.
import { bandasVecinas } from './datos.mjs';

const HOY = new Date().getFullYear();
const tramo = t => (t.hasta === null ? `${t.desde}–hoy` : t.desde === t.hasta ? `${t.desde}` : `${t.desde}–${t.hasta}`);
export const aniosDe = lista => (lista || []).map(tramo).join(', ');
export const datosBanda = m => [m.ciudad, aniosDe(m.actividad)].filter(Boolean).join(' · ');

// Una barra por integrante, sobre los años de la banda: se ve quién estuvo cuándo.
function integrantes(m, { esc, ctx }) {
  const tramos = [...m.actividad, ...m.integrantes.flatMap(p => p.periodos || [])];
  const ini = Math.min(...tramos.map(t => t.desde)), fin = Math.max(...tramos.map(t => t.hasta ?? HOY)) + 1;
  const pos = a => Math.round(((a - ini) / (fin - ini)) * 1000) / 10;
  const barra = t => `<i style="left:${pos(t.desde)}%;width:${Math.round((pos((t.hasta ?? HOY) + 1) - pos(t.desde)) * 10) / 10}%"></i>`;
  return `<section class="bloque integrantes"><h2>Integrantes</h2>
    <ul>${m.integrantes.map(p => `<li><strong>${esc(p.nombre)}</strong><span class="integrante-toca">${esc(p.instrumento)}</span><span class="integrante-anios">${aniosDe(p.periodos) || 'años sin confirmar'}</span>${p.periodos?.length ? `<span class="integrante-barra" aria-hidden="true">${p.periodos.map(barra).join('')}</span>` : ''}</li>`).join('')}</ul>
    <p class="integrantes-escala" aria-hidden="true"><span>${ini}</span><span>${m.actividad.some(t => t.hasta === null) ? 'hoy' : fin - 1}</span></p>
    ${m.integrantesNota ? `<p class="ayuda">${ctx.texto(m.integrantesNota)}</p>` : ''}</section>`;
}

export function paginaBanda({ g, m, dibujoChico, ctx, discos, enfoque, URL, esc, unir, largoTitular, tintaVars, corrienteDe, enlaceMusico, enlaceSonido, enlaceEtapa, enlacePais, marcarMusico, marcarDisco, tapaDe, enlaceEscuchar, listaDiscos, mapas, fuentes }) {
  const clave = g.por.disco.get(m.discoClave.disco);
  const spotify = m.spotify || `https://open.spotify.com/search/${encodeURIComponent(m.nombre)}/artists`;
  const vecinas = bandasVecinas(g, m.id);
  const mini = id => { const d = g.por.disco.get(id); return `<li><a href="${ctx.a(URL.disco(d.id))}">${tapaDe(d)}<strong>${esc(d.titulo)}</strong><span>${d.edicion.anio}${d.formato === 'EP' ? ' · EP' : ''}</span></a></li>`; };
  return `<div style="${tintaVars(g.por.corriente.get(m.corrientes[0]))}">
      <header class="heroe-musico heroe-banda">
        <p class="heroe-anios dato">${esc([m.ciudad, m.pais].filter(Boolean).join(', '))} · ${aniosDe(m.actividad)}</p>
        <h1 style="--largo:${largoTitular(m.nombre)}">${esc(m.nombre)}</h1>
        <dl class="ficha ficha-banda">
          <div><dt>Sonido</dt><dd class="con-dibujo">${dibujoChico(m.sonidos[0])}<span>${enlaceSonido(ctx, m.sonidos[0])}</span></dd></div>
          ${m.sonidos[1] ? `<div><dt>También</dt><dd class="con-dibujo">${dibujoChico(m.sonidos[1])}<span>${enlaceSonido(ctx, m.sonidos[1])}</span></dd></div>` : ''}
          <div><dt>${m.etapasConDiscos.length > 1 ? 'Etapas' : 'Etapa'}</dt><dd>${unir(m.etapasConDiscos.map(e => enlaceEtapa(ctx, e)))}</dd></div>
          <div><dt>${m.paises.length > 1 ? 'Países' : 'País'}</dt><dd>${unir(m.paises.map(p => enlacePais(ctx, p)))}</dd></div>
          ${enfoque ? `<div><dt>Enfoque</dt><dd>${esc(enfoque)}</dd></div>` : ''}
        </dl>
        <div class="afiche-banda" aria-hidden="true"></div>
        <div class="musico-acciones" data-discos-de="${esc(discos.map(d => d.id).join(' '))}">${marcarMusico(m)}<a class="boton boton-chico" href="${esc(m.bandcamp || spotify)}" rel="noopener">${m.bandcamp ? 'Abrir en Bandcamp' : m.spotify ? 'Abrir en Spotify' : 'Buscar en Spotify'}</a></div>
      </header>
      <div class="lectura bloque"><p class="entrada">${ctx.texto(m.resumen)}</p>
      ${m.etiqueta ? `<p class="nota-datos"><strong>Sobre la etiqueta.</strong> ${ctx.texto(m.etiqueta)}</p>` : ''}</div>
      ${mapas}
      <section class="bloque clave-banda"><h2>Disco clave</h2><div class="clave-grilla" style="${tintaVars(corrienteDe(clave))}">
        <a class="tapa-enlace" href="${ctx.a(URL.disco(clave.id))}" tabindex="-1" aria-hidden="true">${tapaDe(clave)}</a>
        <div><h3><a href="${ctx.a(URL.disco(clave.id))}">${esc(clave.titulo)}</a></h3><p class="dato">${esc([clave.edicion.anio, clave.sello].filter(Boolean).join(' · '))}</p>
        <p>${ctx.texto(m.discoClave.explicacion)}</p><div class="resena-pie">${marcarDisco(clave)}${enlaceEscuchar(clave)}</div></div></div></section>
      ${integrantes(m, { esc, ctx })}
      <section class="bloque" aria-label="Historia por etapas"><h2>Historia</h2><div class="epocas">${m.etapas.map(e => `<article class="epoca">
        <header class="epoca-cabeza"><span class="epoca-anios">${tramo(e)}</span><h3>${esc(e.titulo)}</h3></header>
        <div class="epoca-cuerpo"><p>${ctx.texto(e.texto)}</p>${e.discos.length ? `<ul class="etapa-discos">${e.discos.map(mini).join('')}</ul>` : ''}</div></article>`).join('')}</div></section>
      <section class="bloque"><h2>Los discos</h2>${listaDiscos(ctx, discos)}</section>
      ${vecinas.length ? `<section class="bloque"><h2>Comparte gente con</h2><p class="ayuda">Sale de los integrantes y los créditos cargados.</p><ul class="vecinas">${vecinas.map(v => `<li>${enlaceMusico(ctx, v.id)}<span>${esc(unir(v.personas))}</span></li>`).join('')}</ul></section>` : ''}
      ${fuentes()}
      </div>`;
}
