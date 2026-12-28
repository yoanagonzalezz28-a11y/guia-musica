// Orden del buscador. Primero las fichas que se llaman como lo que se busca (músicos, épocas, regiones, bandas y sonidos); después, lo demás.
(function () {
  const PRIMERO = ['Músico', 'Época', 'Región', 'Banda', 'Sonido', 'Etapa', 'Escena'];
  const CUANTOS = 8;
  const FICHAS = 5; // Con un nombre muy común ("davis") quedan lugares para los discos.
  const normalizar = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  const preparar = indice => indice.map((x, i) => {
    const t = normalizar(x.titulo);
    return { x, i, t, claves: normalizar(x.claves), nombres: PRIMERO.includes(x.tipo) ? [t, normalizar(x.alias)].filter(Boolean) : [] };
  });

  function buscar(preparado, q) {
    const consulta = normalizar(q), terminos = consulta.split(' ').filter(Boolean);
    // Un título sin letras ni números, como "( )", se busca tal cual.
    if (!terminos.length) { const q2 = String(q).trim(); return q2 ? preparado.filter(f => f.x.titulo.startsWith(q2)).slice(0, CUANTOS).map(f => f.x) : []; }
    const empieza = n => { const palabras = n.split(' '); return terminos.every(t => palabras.some(p => p.startsWith(t))); };
    const hallados = preparado.filter(f => terminos.every(t => f.claves.includes(t)));
    // El índice trae a los músicos ordenados por la cantidad de discos en el banco: ese orden desempata.
    const fichas = hallados.filter(f => f.nombres.some(empieza))
      .map(f => ({ f, p: f.nombres.includes(consulta) ? 1 : 0 }))
      .sort((a, b) => b.p - a.p || a.f.i - b.f.i).slice(0, FICHAS).map(r => r.f);
    const resto = hallados.filter(f => !fichas.includes(f))
      .map(f => ({ f, p: (f.t.startsWith(terminos[0]) ? 3 : 0) + (terminos.every(t => f.t.includes(t)) ? 2 : 0) }))
      .sort((a, b) => b.p - a.p || a.f.x.titulo.localeCompare(b.f.x.titulo)).map(r => r.f);
    return [...fichas, ...resto].slice(0, CUANTOS).map(f => f.x);
  }
  window.Buscador = { preparar, buscar };
})();
