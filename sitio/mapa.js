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
      const molde = marco.querySelector(`template[data-panel-de="${id}"]`);
      panel.querySelector('[data-mapa-contenido]').replaceChildren(molde.content.cloneNode(true));
      pintarEscuchados();
      if (!panel.open) panel.showModal();
      panel.scrollTop = 0;
      window.Portadas?.observar(panel);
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
      aviso.textContent = quien ? `${selector.selectedOptions[0].dataset.nombre} toca en ${n} discos del mapa, marcados con borde rojo.` : '';
    }

    $$('[data-disco]', mapa).forEach(a => a.setAttribute('aria-haspopup', 'dialog'));
    mapa.addEventListener('click', e => {
      const a = e.target.closest('[data-disco]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      abrir(a.dataset.disco);
    });
    panel.addEventListener('click', e => {
      if (e.target === panel || e.target.closest('[data-mapa-cerrar]')) return panel.close();
      const b = e.target.closest('[data-mapa-escuchar]');
      if (!b) return;
      Marcas.guardar(b.dataset.mapaEscuchar, { escuchado: b.getAttribute('aria-pressed') !== 'true' }, b.dataset.titulo);
      pintarEscuchados();
    });
    selector.addEventListener('change', seguir);
    for (const evento of ['marcas-cambiaron', 'marcas-sincronizadas']) document.addEventListener(evento, pintarEscuchados);
    window.addEventListener('storage', e => { if (e.key === 'banco-musica:marcas') pintarEscuchados(); });

    pintarEscuchados();
    seguir();
    new ResizeObserver(vias).observe(mapa);
    document.fonts?.ready.then(vias);
  }
})();
