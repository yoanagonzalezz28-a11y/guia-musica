// Mapa de conexiones: traza las vías, abre el panel de cada disco, sigue a un músico y muestra lo escuchado.
// Las tapas son links a cada ficha: sin este archivo, el mapa se puede usar igual.
(function () {
  const $$ = (s, el) => [...el.querySelectorAll(s)];
  document.querySelectorAll('[data-mapa]').forEach(iniciar);

  function iniciar(marco) {
    const mapa = marco.querySelector('.mapa');
    const panel = marco.querySelector('[data-mapa-panel]');
    const selector = marco.querySelector('[data-mapa-seguir]');
    const aviso = marco.querySelector('[data-mapa-aviso]');
    const inicio = mapa.querySelector('.mapa-inicio .tapa-disco');
    // Cada panel abierto es una entrada del historial: "atrás" lo cierra y, al volver de una ficha, aparece como estaba.
    const nombre = panel.getAttribute('aria-labelledby');
    const enHistorial = () => (history.state?.panel === nombre ? history.state : null);
    let cerrando = false;
    let ultimo = null;
    const enfocar = () => $$('[data-disco]', mapa).find(a => a.dataset.disco === ultimo)?.focus({ preventScroll: true });
    const filas = $$('.mapa-linea ol', mapa).map(o => $$('.tapa-disco', o));

    // Las vías se trazan midiendo dónde quedó cada tapa.
    function vias() {
      const b = mapa.getBoundingClientRect();
      if (!b.width) return;
      const caja = e => { const x = e.getBoundingClientRect(); return { l: x.left - b.left, r: x.right - b.left, y: x.top - b.top + x.height / 2 }; };
      const apaisado = getComputedStyle(mapa).gridTemplateColumns.split(' ').length > 1;
      const k = caja(inicio), lineas = filas.map(f => f.map(caja));
      const x = apaisado ? k.r + (mapa.querySelector('.mapa-lineas').getBoundingClientRect().left - b.left - k.r) / 2 : 9;
      const ys = [k.y, ...lineas.map(f => f[0].y)];
      const a = apaisado ? 8 : 5;
      let via = `M${apaisado ? k.r : k.l} ${k.y}H${x}M${x} ${Math.min(...ys)}V${Math.max(...ys)}`, puntas = '';
      for (const f of lineas) f.forEach((t, i) => {
        via += `M${i ? f[i - 1].r : x} ${t.y}H${t.l - a}`;
        puntas += `M${t.l - 1} ${t.y}l${-a} ${-a * 0.7}v${a * 1.4}z`;
      });
      mapa.querySelector('.mapa-vias').innerHTML = `<path d="${via}" fill="none" stroke="currentColor" stroke-width="${apaisado ? 2.5 : 2}"/><path d="${puntas}" fill="currentColor"/>`;
    }

    function pintarEscuchados() {
      const marcas = Marcas.leer().marcas;
      $$('[data-escuchado-de]', marco).forEach(e => { e.hidden = !marcas[e.dataset.escuchadoDe]?.escuchado; });
      $$('[data-mapa-escuchar]', panel).forEach(b => {
        const si = !!marcas[b.dataset.mapaEscuchar]?.escuchado;
        b.setAttribute('aria-pressed', String(si));
        b.textContent = si ? 'Escuchado' : 'Ya lo escuché';
      });
    }

    function abrir(id) {
      const molde = $$('template[data-panel-de]', marco).find(t => t.dataset.panelDe === id);
      if (!molde) return false;
      ultimo = id;
      panel.querySelector('[data-mapa-contenido]').replaceChildren(molde.content.cloneNode(true));
      pintarEscuchados();
      if (!panel.open) panel.showModal();
      panel.scrollTop = 0;
      window.Portadas?.observar(panel);
      return true;
    }

    // Deja el panel como dice el historial: abierto en ese disco o cerrado.
    function sincronizar() {
      cerrando = false;
      const estado = enHistorial();
      if (!estado) {
        if (!panel.open) return;
        panel.close();
        // Al volver un paso, el navegador suelta el foco: se lo devuelve al disco, para seguir con el teclado desde ahí.
        setTimeout(() => { if (!panel.open && document.activeElement === document.body) enfocar(); });
        return;
      }
      if (!panel.open) { ultimo = estado.disco; enfocar(); }
      if (abrir(estado.disco)) panel.scrollTop = estado.alto || 0;
    }

    // Cerrar es volver un paso. Un segundo toque mientras tanto no tiene que sacar a nadie de la página.
    function cerrar() {
      if (cerrando) return;
      if (!enHistorial()) { panel.close(); return; }
      cerrando = true;
      history.back();
    }

    function seguir() {
      const quien = selector.value;
      let n = 0;
      $$('[data-disco]', mapa).forEach(a => {
        const toca = !!quien && a.dataset.quienes.split('|').includes(quien);
        if (toca) n++;
        a.classList.toggle('toca', toca);
        a.closest('li')?.querySelector('.mapa-titulo').classList.toggle('no-toca', !!quien && !toca);
      });
      $$('.mapa-conexion', mapa).forEach(c => c.classList.toggle('no-toca', !!quien));
      aviso.textContent = quien ? `${selector.selectedOptions[0].dataset.nombre} ${selector.selectedOptions[0].dataset.verbo || 'toca'} en ${n} discos del mapa, marcados con un borde.` : '';
    }

    $$('[data-disco]', mapa).forEach(a => a.setAttribute('aria-haspopup', 'dialog'));
    mapa.addEventListener('click', e => {
      const a = e.target.closest('[data-disco]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (abrir(a.dataset.disco)) history.pushState({ panel: nombre, disco: a.dataset.disco }, '');
    });
    panel.addEventListener('click', e => {
      if (e.target === panel || e.target.closest('[data-mapa-cerrar]')) return cerrar();
      const enlace = e.target.closest('a[href]');
      if (enlace && enlace.target !== '_blank' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        if (enHistorial()) history.replaceState({ ...enHistorial(), alto: panel.scrollTop }, '');
        // El link a la ficha donde ya está el mapa no recarga: cierra el panel y sube al principio.
        if (enlace.origin === location.origin && enlace.pathname === location.pathname) {
          e.preventDefault();
          history.pushState(null, '', enlace.href);
          sincronizar();
          const titulo = document.querySelector('main h1');
          titulo?.setAttribute('tabindex', '-1');
          titulo?.focus({ preventScroll: true });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
        return;
      }
      const b = e.target.closest('[data-mapa-escuchar]');
      if (!b) return;
      Marcas.guardar(b.dataset.mapaEscuchar, { escuchado: b.getAttribute('aria-pressed') !== 'true' }, b.dataset.titulo);
      pintarEscuchados();
    });
    // Escape, y el "atrás" de Android, que el navegador también entrega como un pedido de cierre.
    panel.addEventListener('cancel', e => { if (e.target === panel) { e.preventDefault(); cerrar(); } });
    // Si el navegador lo cerró por su cuenta, el historial tiene que enterarse.
    panel.addEventListener('close', () => { if (!panel.open && enHistorial()) cerrar(); });
    window.addEventListener('popstate', sincronizar);
    window.addEventListener('pageshow', e => { if (e.persisted) { sincronizar(); pintarEscuchados(); } });
    selector.addEventListener('change', seguir);
    for (const evento of ['marcas-cambiaron', 'marcas-sincronizadas']) document.addEventListener(evento, pintarEscuchados);
    window.addEventListener('storage', e => { if (e.key === 'banco-musica:marcas') pintarEscuchados(); });

    pintarEscuchados();
    seguir();
    if (enHistorial()) sincronizar();
    new ResizeObserver(vias).observe(mapa);
    document.fonts?.ready.then(vias);
  }
})();
