// Portadas reales, del Cover Art Archive (Internet Archive). La página ya trae la dirección de cada una y se pide
// cuando la tapa aparece en pantalla. Mientras carga, y si no existe o falla, queda la tapa tipográfica.
(function () {
  const A_LA_VEZ = 6;
  const ESPERA = 20000;
  let cola = [];
  let enCurso = 0;

  // La chica mide 250 px y la grande 500: se elige según el tamaño en pantalla.
  const medida = (url, tapa) => (tapa.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 300 ? url.replace('_thumb250.', '_thumb500.') : url);
  // Internet Archive puede mudar un archivo a otro servidor. Esta dirección siempre lo encuentra, pero tarda más.
  const permanente = url => url.replace(/^.*\/(mbid-[^/]+\/[^/]+)$/, 'https://archive.org/download/$1');

  const cargar = src => new Promise((si, no) => {
    const img = new Image();
    const reloj = setTimeout(() => { img.src = ''; no(); }, ESPERA);
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.onload = () => { clearTimeout(reloj); si(img); };
    img.onerror = () => { clearTimeout(reloj); no(); };
    img.src = src;
  });

  async function poner(tapa) {
    const url = medida(tapa.dataset.portada, tapa);
    const img = await cargar(url).catch(() => cargar(permanente(url))).catch(() => null);
    if (!img) { tapa.classList.add('reintentar'); return; }
    img.alt = tapa.dataset.alt || '';
    if (tapa.dataset.alt) tapa.removeAttribute('aria-hidden');
    // Entera y sin recortar: si no es cuadrada, se ajusta por su lado más largo.
    img.className = img.naturalWidth >= img.naturalHeight ? 'a-lo-ancho' : 'a-lo-alto';
    tapa.replaceChildren(img);
    tapa.classList.add('real');
  }

  function avanzar() {
    while (enCurso < A_LA_VEZ && cola.length) {
      const tapa = cola.shift();
      observador.unobserve(tapa);
      enCurso++;
      poner(tapa).finally(() => { enCurso--; avanzar(); });
    }
  }
  const observador = new IntersectionObserver(entradas => {
    for (const e of entradas) {
      // Lo que pasó de largo sin llegar a pedirse sale de la cola.
      if (!e.isIntersecting) cola = cola.filter(t => t !== e.target);
      else if (!cola.includes(e.target)) cola.push(e.target);
    }
    avanzar();
  }, { rootMargin: '300px 0px' });

  const observar = donde => donde.querySelectorAll('.tapa-disco[data-portada]:not(.real)').forEach(t => observador.observe(t));
  observar(document);
  window.addEventListener('online', () => document.querySelectorAll('.tapa-disco.reintentar').forEach(t => {
    t.classList.remove('reintentar');
    observador.observe(t);
  }));
  window.Portadas = { observar };
})();
