// Mapas de conexiones: un disco de inicio y líneas de discos unidos por los músicos que comparten.
// Cada mapa es un archivo en datos/<género>/mapas/. Formato y reglas en docs/modelo-de-datos.md.

// Dos créditos son de la misma persona si tienen la misma ficha; si alguno no tiene ficha, si coincide el nombre.
export const clavePersona = m => m.musico || m.nombre;
const mismaPersona = (a, b) => (a.musico && b.musico ? a.musico === b.musico : a.nombre === b.nombre);

export const MAX_PALABRAS = 12;
// Spotify pide no mostrar más de 20 elementos por conjunto.
export const MAX_DISCOS = 20;
export const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
export const idsDelMapa = m => [m.inicio.disco, ...m.lineas.flatMap(l => l.discos.map(p => p.disco))];

// Devuelve la lista de errores: si hay alguno, la construcción frena.
export function revisarMapa(m, g) {
  const errores = [];
  const donde = `mapa ${m.id}`;
  const err = msg => errores.push(`${donde}: ${msg}`);
  if (m._archivo && m._archivo !== `${m.id}.json`) err(`el id no coincide con el archivo ${m._archivo}`);
  if (!/^[a-z0-9-]+$/.test(m.id || '')) err('id inválido');
  if (!m.titulo) err('necesita un título');
  if (m.musico && !g.por.musico.has(m.musico)) err(`músico inexistente: ${m.musico}`);
  if (!m.inicio?.disco || !Array.isArray(m.lineas) || !m.lineas.length) { err('necesita un disco de inicio y al menos una línea'); return errores; }

  const ids = idsDelMapa(m);
  ids.filter(id => !g.por.disco.has(id)).forEach(id => err(`disco inexistente: ${id}`));
  ids.filter((id, i) => ids.indexOf(id) !== i).forEach(id => err(`"${id}" está dos veces`));
  if (ids.length > MAX_DISCOS) err(`tiene ${ids.length} discos: el máximo es ${MAX_DISCOS}`);

  for (const l of m.lineas) {
    if (!l.nombre) err('hay una línea sin nombre');
    if (!l.discos?.length) { err(`la línea "${l.nombre}" no tiene discos`); continue; }
    l.discos.forEach((p, i) => {
      const previo = i ? l.discos[i - 1].disco : m.inicio.disco;
      const a = g.por.disco.get(previo), b = g.por.disco.get(p.disco);
      const paso = `de "${previo}" a "${p.disco}"`;
      if (!p.frase?.trim()) err(`${paso}: falta la frase`);
      if (palabras(p.frase) > MAX_PALABRAS) err(`${paso}: la frase tiene ${palabras(p.frase)} palabras y el máximo es ${MAX_PALABRAS}`);
      if (!a || !b) return;
      if (!b.musicos.some(x => a.musicos.some(y => mismaPersona(x, y)))) { err(`${paso}: los discos no comparten ningún músico`); return; }
      if (!p.musicos?.length) { err(`${paso}: falta decir qué músicos los unen`); return; }
      for (const nombre of p.musicos) {
        const enB = b.musicos.find(x => x.nombre === nombre);
        if (!enB || !a.musicos.some(y => mismaPersona(enB, y))) err(`${paso}: "${nombre}" no toca en los dos discos`);
      }
      // El rótulo corto ("Kelly y Chambers") tiene que nombrar a los mismos músicos, en el mismo orden.
      if (p.rotulo) {
        const cortos = p.rotulo.split(/, | y /);
        if (cortos.length !== p.musicos.length || cortos.some((c, k) => !p.musicos[k].includes(c))) err(`${paso}: el rótulo "${p.rotulo}" no coincide con sus músicos`);
      }
    });
  }
  return errores;
}

// Quién toca en qué discos del mapa: clave de la persona → { nombre, discos }.
export function personasDelMapa(m, g) {
  const personas = new Map();
  for (const id of idsDelMapa(m)) {
    for (const x of g.por.disco.get(id).musicos) {
      const k = clavePersona(x);
      if (!personas.has(k)) personas.set(k, { nombre: x.musico ? g.por.musico.get(x.musico).nombre : x.nombre, discos: [] });
      const p = personas.get(k);
      if (!p.discos.includes(id)) p.discos.push(id);
    }
  }
  return personas;
}
