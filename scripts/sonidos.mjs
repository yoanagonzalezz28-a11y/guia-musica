// Páginas de sonidos, etapas y escenas: las tres maneras de recorrer un género de bandas, como el post-rock.
// Recibe de construir.mjs las piezas compartidas (tapas, listas, marcas). El género activo se pide con genero().
import { anioDeEtapa } from './datos.mjs';

const plural = (n, uno, muchos) => `${n} ${n === 1 ? uno : muchos}`;
export const cuantos = (bandas, discos) => `${plural(bandas, 'banda', 'bandas')} · ${plural(discos, 'disco', 'discos')}`;
export const aniosDeEtapa = e => `${e.periodo.desde}–${e.periodo.hasta ?? 'hoy'}`;

export function paginasDeSonidos({ genero, fondoDe, pagina, nuevoContexto, URL, marca, esc, sinCitas, largoTitular, tintaVars, numerado, tapaDe, corrienteDe, marcarDisco, enlaceEscuchar, listaDiscos, tarjetaMusico, lineaDeTiempo, grillaDeTapas, fuentesPlegadas, bloqueRespaldo, dos }) {
  const discosDelSonido = s => genero().discos.filter(d => d.sonido === s.id).sort((a, b) => a.edicion.anio - b.edicion.anio || a.titulo.localeCompare(b.titulo));
  const bandas = (ctx, ids) => `<ul class="lista-musicos">${ids.map(id => tarjetaMusico(ctx, id)).join('')}</ul>`;
  const porNombre = ids => [...ids].sort((a, b) => genero().por.musico.get(a).nombre.localeCompare(genero().por.musico.get(b).nombre, 'es', { sensitivity: 'base' }));
  const hitos = (ctx, x) => (x.hitos?.length ? `<ol class="hitos-linea" aria-label="Años clave">${x.hitos.map(h => `<li><span class="hito-fecha dato">${esc(h.fecha)}</span><p>${ctx.texto(h.texto)}</p></li>`).join('')}</ol>` : '');
  const parrafos = (ctx, lista) => lista.map(p => `<p>${ctx.texto(p)}</p>`).join('');
  const bloques = lista => lista.filter(Boolean).map(([titulo, cuerpo], i) => numerado(i + 1, cuerpo, titulo)).join('');
  // La cabecera es negra, de lado a lado, con el dibujo de fondo.
  const cabecera = (tipo, x, { datos, lema, extra = '' }) => { const fondo = fondoDe(tipo, x); return `<header class="portada-dibujo de-${tipo}" style="--tinta-d:${x.tintaCabecera || x.tinta}">
        <div class="fondo fondo-${fondo.clase}" aria-hidden="true">${fondo.svg}</div>
        <div class="portada-texto">
        <p class="afiche-datos dato">${datos.map(d => `<span>${esc(d)}</span>`).join('')}</p>
        <h1 style="--largo:${largoTitular(x.nombre)}">${esc(x.nombre)}</h1>
        <p class="afiche-lema">${esc(lema)}</p>
        ${extra}</div>
      </header>`; };

  return {
    sonidos() {
      const g = genero(), ruta = URL.corrientes(), ctx = nuevoContexto(ruta);
      pagina(ruta, ctx, {
        titulo: 'Sonidos', descripcion: `Los ${g.sonidos.length} sonidos del ${g.nombre.toLowerCase()}, con sus bandas y sus discos.`, seccion: 'corrientes',
        cuerpo: `<header class="encabezado" style="--largo:7"><h1>Sonidos</h1><p>${g.sonidos.length} maneras de sonar. Cada banda está en su sonido principal y cada disco, en uno solo.</p></header>
        ${grillaDeTapas(ctx)}`,
      });
    },

    sonido(s) {
      const g = genero(), ruta = URL.corriente(s.id), ctx = nuevoContexto(ruta);
      const discos = discosDelSonido(s), secundarias = g.musicos.filter(m => m.sonidos[1] === s.id).map(m => m.id);
      const boton = `<button type="button" class="boton-completar" data-completar="${marca('sonido', s.id)}" data-completar-titulo="${esc(s.nombre)}" aria-pressed="false">Sonido estudiado</button>`;
      pagina(ruta, ctx, {
        titulo: s.nombre, descripcion: `${s.nombre}: ${s.frase}. ${sinCitas(s.reconocer[0])}`, seccion: 'corrientes', claseCuerpo: 'con-cabecera',
        cuerpo: `<div class="hojas" style="${tintaVars(s)}">
      ${cabecera('sonido', s, { datos: [`Sonido ${dos(g.orden.indexOf(s.id) + 1)} de ${g.sonidos.length}`, cuantos(s.musicos.length, discos.length)], lema: s.frase, extra: `
        <div class="completar-arriba">${boton}<span class="completar-fecha dato" data-completar-fecha></span></div>` })}
      ${bloques([
        ['Cómo se reconoce', `<ul class="suena">${s.reconocer.map(x => `<li>${ctx.texto(x)}</li>`).join('')}</ul>`],
        ['De dónde viene', `<div class="lectura">${parrafos(ctx, s.origen)}</div>`],
        ['Qué bandas lo definieron', `<ul class="definieron">${s.definieron.map(x => { const m = g.por.musico.get(x.banda); return `<li><a href="${ctx.a(URL.musico(m.id))}">${esc(m.nombre)}</a><p>${ctx.texto(x.porque)}</p></li>`; }).join('')}</ul>`],
        ['Por dónde empezar', `<ol class="esenciales">${s.discosEsenciales.map(e => {
          const d = g.por.disco.get(e.disco);
          return `<li class="esencial" style="${tintaVars(corrienteDe(d))}"><a class="tapa-enlace" href="${ctx.a(URL.disco(d.id))}" tabindex="-1" aria-hidden="true">${tapaDe(d)}</a><div class="esencial-cuerpo"><span class="dato">${esc(d.credito)} · ${d.edicion.anio}</span><h3><a href="${ctx.a(URL.disco(d.id))}">${esc(d.titulo)}</a></h3><p>${ctx.texto(e.porque)}</p><div class="resena-pie">${marcarDisco(d)}${enlaceEscuchar(d)}</div></div></li>`;
        }).join('')}</ol>`],
        ['Sus bandas', `${bandas(ctx, porNombre(s.musicos))}${secundarias.length ? `<h3 class="tambien">También lo tocan</h3><p class="ayuda">Bandas con otro sonido principal. No suman en el total de este.</p>${bandas(ctx, porNombre(secundarias))}` : ''}`],
        ['Sus discos', `<p class="ayuda">${plural(discos.length, 'disco', 'discos')}. Marcá los que vas escuchando: tu camino se llena con ellos.</p>${listaDiscos(ctx, discos)}`],
      ])}
      <section class="completar" aria-label="Estado del sonido">
        ${boton}
        <p class="completar-fecha dato" data-completar-fecha></p>
        <p class="ayuda">No hace falta marcar todos los discos: tocalo cuando sientas que ya lo reconocés. Se puede desmarcar.</p>
      </section>
      ${fuentesPlegadas(ctx, { respaldo: bloqueRespaldo(s), cotejado: false })}
      </div>`,
      });
    },

    etapas() {
      const g = genero(), ruta = URL.etapas(), ctx = nuevoContexto(ruta);
      pagina(ruta, ctx, {
        titulo: 'Etapas', descripcion: `La historia del ${g.nombre.toLowerCase()} en ${g.etapas.length} etapas.`, seccion: 'etapas',
        cuerpo: `<header class="encabezado" style="--largo:6"><h1>Etapas</h1><p>La historia en ${['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis'][g.etapas.length] ?? g.etapas.length} tramos. Cada disco entra por el año en que salió; las recopilaciones, por el año en que se grabó la música.</p></header>
        ${listaDeEtapas(ctx)}`,
      });
    },

    etapa(e) {
      const g = genero(), ruta = URL.etapa(e.id), ctx = nuevoContexto(ruta);
      const discos = g.discos.filter(d => d.etapa === e.id).sort((a, b) => anioDeEtapa(a) - anioDeEtapa(b) || a.titulo.localeCompare(b.titulo));
      const editaron = g.musicos.filter(m => m.etapasConDiscos.includes(e.id)), nuevas = editaron.filter(m => m.etapasConDiscos[0] === e.id);
      const i = g.etapas.indexOf(e), vecina = (x, texto) => (x ? `<a class="comparar-enlace" href="${ctx.a(URL.etapa(x.id))}"><span class="dato">${texto}</span> ${esc(x.nombre)}</a>` : '');
      pagina(ruta, ctx, {
        titulo: e.nombre, descripcion: `${e.lema}. ${sinCitas(e.texto[0])}`, seccion: 'etapas', claseCuerpo: 'con-cabecera',
        cuerpo: `<div class="hojas" style="${tintaVars(e)}">
      ${cabecera('etapa', e, { datos: [`Etapa ${i + 1} de ${g.etapas.length}`, aniosDeEtapa(e), cuantos(editaron.length, discos.length)], lema: e.lema })}
      ${bloques([
        ['Qué pasó', `<div class="lectura">${parrafos(ctx, e.texto)}</div>`],
        ['Años clave', hitos(ctx, e)],
        ['Quiénes aparecieron', `<p class="ayuda">${plural(nuevas.length, 'banda', 'bandas')}, por su primer disco en el banco.</p>${bandas(ctx, porNombre(nuevas.map(m => m.id)))}`],
        ['Qué dejó', `<div class="lectura"><p class="entrada">${ctx.texto(e.legado)}</p></div>`],
        ['Línea de tiempo', `${lineaDeTiempo(ctx, e, discos)}<p class="ayuda"><a href="${ctx.a(URL.discos())}?etapa=${e.id}">Ver estos ${discos.length} discos en una lista, con filtros</a></p>`],
      ])}
      <div class="vecinas-etapa">${vecina(g.etapas[i - 1], 'Antes')}${vecina(g.etapas[i + 1], 'Después')}</div>
      ${fuentesPlegadas(ctx, { respaldo: bloqueRespaldo(e), cotejado: false })}
      </div>`,
      });
    },

    escenas() {
      const g = genero(), ruta = URL.escenas(), ctx = nuevoContexto(ruta);
      pagina(ruta, ctx, {
        titulo: 'Escenas', descripcion: `Lugares donde el ${g.nombre.toLowerCase()} tuvo una vida propia.`, seccion: 'escenas',
        cuerpo: `<header class="encabezado" style="--largo:7"><h1>Escenas</h1><p>Lugares donde el género tuvo una vida propia. Están solo las bandas de cada lugar, suenen como suenen; las demás se encuentran por país en <a href="${ctx.a(URL.musicos())}">Bandas</a>.</p></header>
        <ul class="lista-regiones">${g.escenas.map(e => `<li><a href="${ctx.a(URL.escena(e.id))}"><strong>${esc(e.nombre)}</strong><span>${esc(e.lema)}. ${plural(e.bandas.length, 'banda', 'bandas')}.</span></a></li>`).join('')}</ul>`,
      });
    },

    escena(e) {
      const g = genero(), ruta = URL.escena(e.id), ctx = nuevoContexto(ruta);
      const discos = g.discos.filter(d => d.lideres.some(l => e.bandas.includes(l)));
      pagina(ruta, ctx, {
        titulo: e.nombre, descripcion: `${e.lema}. ${sinCitas(e.texto[0])}`, seccion: 'escenas', claseCuerpo: 'con-cabecera',
        cuerpo: `<div class="hojas" style="${tintaVars(e)}">
      ${cabecera('escena', e, { datos: ['Escena', cuantos(e.bandas.length, discos.length)], lema: e.lema })}
      ${bloques([
        ['El lugar', `<div class="lectura">${parrafos(ctx, e.texto)}</div>`],
        ['Años clave', hitos(ctx, e)],
        ['Sus bandas', `${(e.excepciones || []).map(x => `<p class="ayuda">${esc(x.motivo)}</p>`).join('')}${bandas(ctx, porNombre(e.bandas))}`],
      ])}
      ${fuentesPlegadas(ctx, { respaldo: bloqueRespaldo(e), cotejado: false })}
      </div>`,
      });
    },
  };

  function listaDeEtapas(ctx) {
    const g = genero();
    return `<ol class="lista-etapas">${g.etapas.map(e => `<li><a href="${ctx.a(URL.etapa(e.id))}"><span class="dato">${aniosDeEtapa(e)}</span><strong>${esc(e.nombre)}</strong><span>${esc(e.lema)}. ${plural(g.discos.filter(d => d.etapa === e.id).length, 'disco', 'discos')}.</span></a></li>`).join('')}</ol>`;
  }
}
