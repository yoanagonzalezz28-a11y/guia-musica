// Mapas de conexiones: un disco de inicio y líneas de discos unidos por la gente que comparten: tocando, produciendo o grabando.
// Cada mapa es un archivo en datos/<género>/mapas/. Formato y reglas en docs/modelo-de-datos.md.

// Dos créditos son de la misma persona si tienen la misma ficha; si alguno no tiene ficha, si coincide el nombre.
const mismaPersona = (a, b) => (a.musico && b.musico ? a.musico === b.musico : a.nombre === b.nombre);

// Mismo nombre, dos personas: una en el jazz y otra en el post-rock. No pueden ir en el mismo mapa, porque se unirían por el nombre.
// Danny Thompson: saxofonista de Sun Ra y contrabajista inglés. Gareth Williams: pianista y músico de This Heat.
// Chris Griffin: trompetista de swing e ingeniero de Swans. Peter Gordon: cornista y saxofonista.
export const HOMONIMOS = ['Danny Thompson', 'Gareth Williams', 'Chris Griffin', 'Peter Gordon'];

// Las fichas donde se muestra un mapa: una ("musico"), varias ("musicos", el mismo archivo en cada una) o ninguna (tiene página propia).
export const fichasDe = m => m.musicos || (m.musico ? [m.musico] : []);

export const MAX_PALABRAS = 12;
// Spotify pide no mostrar más de 20 elementos por conjunto.
export const MAX_DISCOS = 20;
export const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;

// Un disco del mapa puede ser de otro género ("genero"). Como hay ids repetidos entre géneros, esos llevan el género en la clave.
const claveDe = (p, g) => (p.genero && p.genero !== g.id ? `${p.genero}:${p.disco}` : p.disco);
const enOrden = m => [m.inicio, ...m.lineas.flatMap(l => l.discos)];
export const puntoDe = (p, g, generos = [g]) => {
  const suyo = p.genero && p.genero !== g.id ? generos.find(x => x.id === p.genero) : g;
  return { ...p, clave: claveDe(p, g), g: suyo, ajeno: suyo !== g, d: suyo?.por.disco.get(p.disco) };
};
export const puntosDelMapa = (m, g, generos) => enOrden(m).map(p => puntoDe(p, g, generos));

// La ingeniería de sonido se anota como texto: "Jim O'Rourke, John McEntire y Phil Bonnet".
const grabadores = d => String(d.ingenieria || '').split(/, | y /).map(s => s.trim()).filter(Boolean);
const produce = (d, nombre) => (d.produccion || []).includes(nombre);
const graba = (d, nombre) => grabadores(d).includes(nombre);
const figura = (d, x) => d.musicos.some(y => mismaPersona(x, y)) || produce(d, x.nombre) || graba(d, x.nombre);

// Las uniones que no son por tocar: campo del mapa, cómo se lee y cómo se comprueba en la ficha.
const ROLES = [['produccion', 'producción', produce], ['grabacion', 'grabación', graba]];
const lista = v => (v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} y ${v.at(-1)}`);
// Lo que dice la flecha: "Kelly y Chambers", "Paul Savage, producción" o las dos cosas.
export const rotuloDe = p => [p.rotulo || lista(p.musicos || []), ...ROLES.flatMap(([campo, texto]) => (p[campo] || []).map(n => `${n}, ${texto}`))].filter(Boolean).join('; ');
// Cuando dos discos comparten a más de MAX_NOMBRES músicos, el rótulo nombra a tres y termina así.
const OTROS = ' y otros';
export const MAX_NOMBRES = 4;
// En el mapa hay poco lugar: un título muy largo puede llevar una forma corta.
// "Vol. 1" no se separa: si no entra, baja entero al segundo renglón.
export const tituloDe = p => (p.corto || p.d.titulo).replace(/\b(Vols?\.) (?=\S)/g, '$1\u00a0');

// Devuelve la lista de errores: si hay alguno, la construcción frena.
export function revisarMapa(m, g, generos = [g]) {
  const errores = [];
  const donde = `mapa ${m.id}`;
  const err = msg => errores.push(`${donde}: ${msg}`);
  if (m._archivo && m._archivo !== `${m.id}.json`) err(`el id no coincide con el archivo ${m._archivo}`);
  if (!/^[a-z0-9-]+$/.test(m.id || '')) err('id inválido');
  if (!m.titulo) err('necesita un título');
  if (m.musicos && (m.musico || !Array.isArray(m.musicos) || new Set(m.musicos).size < 2 || new Set(m.musicos).size !== m.musicos.length)) { err('"musicos" es una lista de dos fichas o más, sin repetir, y reemplaza a "musico"'); return errores; }
  for (const id of fichasDe(m)) {
    if (!g.por.musico.has(id)) err(`${g.deBandas ? 'banda' : 'músico'} inexistente: ${id}`);
    const otro = g.mapas.find(x => x.id !== m.id && fichasDe(x).includes(id));
    if (otro) err(`la ficha "${id}" ya tiene el mapa ${otro.id}`);
  }
  // Sin ficha, el mapa tiene página propia: necesita contar qué es y de dónde sale.
  if (!fichasDe(m).length && (!m.presentacion?.trim() || !m.respaldo?.length)) err('sin ficha, necesita "presentacion" y "respaldo"');
  if (!m.inicio?.disco || !Array.isArray(m.lineas) || !m.lineas.length) { err('necesita un disco de inicio y al menos una línea'); return errores; }

  const puntos = m.lineas.every(l => Array.isArray(l.discos)) ? puntosDelMapa(m, g, generos) : [];
  for (const p of puntos) {
    if (!p.g) err(`género inexistente: ${p.genero}`);
    else if (!p.d) err(`disco inexistente: ${p.clave}`);
    else if (p.corto && !p.d.titulo.startsWith(p.corto.replace(/…$|\u00ad/g, ''))) err(`${p.clave}: la forma corta "${p.corto}" no es el principio de "${p.d.titulo}"`);
  }
  const claves = puntos.map(p => p.clave);
  claves.filter((id, i) => claves.indexOf(id) !== i).forEach(id => err(`"${id}" está dos veces`));
  if (claves.length > MAX_DISCOS) err(`tiene ${claves.length} discos: el máximo es ${MAX_DISCOS}`);

  for (const nombre of HOMONIMOS) {
    if (new Set(puntos.filter(p => p.d && figura(p.d, { nombre })).map(p => p.g.id)).size > 1) err(`"${nombre}" es una persona en cada género: no van juntas en un mapa`);
  }

  for (const l of m.lineas) {
    if (!l.nombre) err('hay una línea sin nombre');
    if (!l.discos?.length) { err(`la línea "${l.nombre}" no tiene discos`); continue; }
    l.discos.forEach((p, i) => {
      const previo = puntoDe(i ? l.discos[i - 1] : m.inicio, g, generos), este = puntoDe(p, g, generos);
      const a = previo.d, b = este.d;
      const paso = `de "${previo.clave}" a "${este.clave}"`;
      if (!p.frase?.trim()) err(`${paso}: falta la frase`);
      if (palabras(p.frase) > MAX_PALABRAS) err(`${paso}: la frase tiene ${palabras(p.frase)} palabras y el máximo es ${MAX_PALABRAS}`);
      if (!a || !b) return;
      const porRol = ROLES.flatMap(([campo, texto, cumple]) => (p[campo] || []).map(nombre => ({ nombre, texto, cumple })));
      if (!porRol.length && !b.musicos.some(x => figura(a, x))) { err(`${paso}: los discos no comparten ningún músico`); return; }
      if (!p.musicos?.length && !porRol.length) { err(`${paso}: falta decir qué músicos los unen`); return; }
      for (const nombre of p.musicos || []) {
        const enB = b.musicos.find(x => x.nombre === nombre);
        if (!enB || !figura(a, enB)) err(`${paso}: "${nombre}" no toca en los dos discos`);
      }
      // Quien une por producción o grabación tiene que figurar así en este disco y, con cualquier crédito, en el anterior.
      for (const { nombre, texto, cumple } of porRol) {
        if (!cumple(b, nombre)) err(`${paso}: "${nombre}" no figura en la ${texto} de "${este.clave}"`);
        if (!figura(a, { nombre })) err(`${paso}: "${nombre}" no figura en "${previo.clave}"`);
      }
      // El rótulo corto ("Kelly y Chambers") tiene que nombrar a los mismos músicos, en el mismo orden.
      if (p.rotulo) {
        const cortos = p.rotulo.replace(new RegExp(`${OTROS}$`), '').split(/, | y /);
        if (cortos.length !== p.musicos?.length || cortos.some((c, k) => !p.musicos[k].includes(c))) err(`${paso}: el rótulo "${p.rotulo}" no coincide con sus músicos`);
      }
      // En los mapas de músicos, el rótulo no deja a nadie afuera sin avisar. Los del post-rock nombran a quienes eligió Yoana.
      if (!g.deBandas) {
        const comunes = b.musicos.filter(x => a.musicos.some(y => mismaPersona(x, y))).map(x => x.nombre);
        const faltan = comunes.filter(n => !(p.musicos || []).includes(n)), otros = Boolean(p.rotulo?.endsWith(OTROS));
        if (comunes.length <= MAX_NOMBRES && (faltan.length || otros)) err(`${paso}: comparten ${comunes.length} y el rótulo los nombra a todos${faltan.length ? `; falta ${lista(faltan)}` : ''}`);
        if (comunes.length > MAX_NOMBRES && !(otros && p.musicos.length === 3)) err(`${paso}: comparten ${comunes.length}; el rótulo nombra a tres y termina en "y otros"`);
      }
    });
  }
  return errores;
}

// En un género de bandas, la ficha de una persona sola: Efrim Menuck es "Efrim Manuel Menuck".
const fichaPropia = (g, nombre) => (g.deBandas ? g.musicos.find(b => b.integrantes?.length === 1 && b.integrantes[0].nombre === nombre && nombre.split(' ').every(p => b.nombre.split(' ').includes(p))) : null);

// Un crédito puede ser una banda entera ("Mono: guitarras, bajo, batería"): está en todos los discos que firma.
const bandaDe = (g, nombre) => (g.deBandas ? g.musicos.find(b => b.nombre === nombre && b.integrantes?.length !== 1) : null);

// Quién está en qué discos del mapa: clave de la persona → { nombre, ficha, discos, toca }.
// Entran quienes tocan en alguno y quienes unen dos discos por producción o grabación. `toca` es falso si en alguno solo produce o graba.
export function personasDelMapa(m, g, generos) {
  const puntos = puntosDelMapa(m, g, generos), personas = new Map(), claves = new Map();
  // Una persona puede tener ficha en un género y ser solo un nombre en el otro: es la misma.
  for (const p of puntos) for (const x of p.d.musicos) if (x.musico && !claves.has(x.nombre)) claves.set(x.nombre, x.musico);
  const clave = x => x.musico || claves.get(x.nombre) || x.nombre;
  const sumar = (x, p) => {
    const k = clave(x);
    if (!personas.has(k)) {
      const propia = fichaPropia(g, x.nombre);
      personas.set(k, { nombre: x.nombre, ficha: propia ? { g, id: propia.id } : null, discos: [], toca: true });
    }
    const quien = personas.get(k);
    if (x.musico) Object.assign(quien, { nombre: p.g.por.musico.get(x.musico).nombre, ficha: { g: p.g, id: x.musico } });
    return quien;
  };
  for (const p of puntos) for (const x of p.d.musicos) { const q = sumar(x, p); if (!q.discos.includes(p.clave)) q.discos.push(p.clave); }
  for (const p of puntos) for (const [campo] of ROLES) for (const nombre of p[campo] || []) sumar({ nombre }, p);
  for (const p of puntos) for (const q of personas.values()) {
    if (!q.discos.includes(p.clave) && (produce(p.d, q.nombre) || graba(p.d, q.nombre))) { q.discos.push(p.clave); q.toca = false; }
  }
  for (const q of personas.values()) {
    const banda = q.ficha ? null : bandaDe(g, q.nombre);
    if (banda) Object.assign(q, { ficha: { g, id: banda.id }, discos: puntos.filter(p => p.g === g && (q.discos.includes(p.clave) || p.d.lideres.includes(banda.id))).map(p => p.clave), toca: true });
  }
  const lugar = new Map(puntos.map((p, i) => [p.clave, i]));
  for (const q of personas.values()) q.discos.sort((a, b) => lugar.get(a) - lugar.get(b));
  return Object.assign(personas, { clave });
}
