// Nombre corto del artista para las tapas tipográficas chicas. Las personas van por el apellido; un grupo nunca queda
// reducido a su última palabra ("Band"): si no entra entero, lleva una forma corta escrita acá.
const CORTOS = {
  // Grupos
  'Original Dixieland Jass Band': 'O.D.J.B.',
  'Modern Jazz Quartet': 'M.J.Q.',
  'New York Art Quartet': 'N.Y.A.Q.',
  'World Saxophone Quartet': 'W.S.Q.',
  'Art Ensemble of Chicago': 'Art Ensemble',
  'Medeski, Martin & Wood': 'M.M.W.',
  'United Future Organization': 'U.F.O.',
  'The Brand New Heavies': 'Brand New H.',
  'A Tribe Called Quest': 'A.T.C.Q.',
  BADBADNOTGOOD: 'BBNG',
  'Binker and Moses': 'Binker&Moses',
  'Domi & JD Beck': 'Domi & Beck',
  'Buckshot LeFonque': 'Buckshot L.',
  'Digable Planets': 'Digable P.',
  'Ezra Collective': 'Ezra C.',
  'Hidden Orchestra': 'Hidden Orch.',
  'Portico Quartet': 'Portico Q.',
  'Return to Forever': 'R.T.F.',
  'Mahavishnu Orchestra': 'Mahavishnu',
  'Weather Report': 'Weather Rep.',
  'The Brecker Brothers': 'Brecker Bros',
  'The Quintet': 'The Quintet',
  'The Blue Notes': 'Blue Notes',
  'The Rosenberg Trio': 'Rosenberg T.',
  'Yussef Kamaal': 'Yussef K.',
  'Trío Ibarburu': 'Ibarburu',
  'Colegiales Trío': 'Colegiales T.',
  'Bolsa de naylon en la rama de un árbol': 'Bolsa naylon',
  'Shabaka and the Ancestors': 'Shabaka',
  'Shakti con John McLaughlin': 'Shakti',
  "M'Boom (Max Roach)": "M'Boom",
  "Darcy James Argue's Secret Society": 'Argue',
  "Charles Tolliver's Music Inc.": 'Music Inc.',
  "King Oliver's Creole Jazz Band": 'King Oliver',
  "Roy Hargrove's Crisol": 'Crisol',
  "Marcus Strickland's Twi-Life": 'Strickland',
  'Horace Silver and the Jazz Messengers': 'Messengers',
  'Art Blakey & the Jazz Messengers': 'Messengers',
  'Art Blakey & The Jazz Messengers': 'Messengers',
  'Art Blakey and the Jazz Messengers': 'Messengers',
  'Art Blakey & The Jazz Messengers y Thelonious Monk': 'Blakey, Monk',
  'The Tony Williams Lifetime': 'Lifetime',
  'The New Tony Williams Lifetime': 'Lifetime',
  'Guillermo Klein y Los Guachos': 'Los Guachos',
  'Dollar Brand (Abdullah Ibrahim)': 'Dollar Brand',
  'Cachao y su Ritmo Caliente': 'Cachao',
  'Bark Psychosis': 'Bark Psych.',
  'Disco Inferno': 'Disco Inf.',
  'Remember Remember': 'Remember R.',
  'Aereogramme e Isis': 'Aereogramme',
  'Aspasia y Beatrice Beatrice': 'Aspasia y B.B.',
  'Black Hill y Cousin Silas': 'Black Hill',
  'Black Hill y Silent Island': 'Black Hill',
  'Parahelio, Droste y Escape From The Machinery': 'Parahelio',
  'La Ciencia Simple': 'C. Simple',
  'City of the Sun': 'City Sun',
  // Varios líderes
  'Bix Beiderbecke y Frankie Trumbauer': 'Bix y Tram',
  'Ella Fitzgerald y Louis Armstrong': 'Ella y Louis',
  'Carlos Santana y John McLaughlin': 'Carlos y John',
  'Gil Scott-Heron y Brian Jackson': 'Gil y Brian',
  'Wayne Shorter con Milton Nascimento': 'Wayne y Milton',
  'Pat Metheny y Ornette Coleman': 'Pat y Ornette',
  'Stochelo Rosenberg y Romane': 'Stochelo, Romane',
  'Angelo Debarre y Tchavolo Schmitt': 'Debarre, Schmitt',
  'Albert Ayler, Don Cherry, John Tchicai, Roswell Rudd, Gary Peacock y Sunny Murray': 'Ayler y otros',
  'Joe Lovano & Marcin Wasilewski Trio': 'Lovano',
  'Wes Montgomery y Wynton Kelly Trio': 'Wes y Kelly',
  // Personas cuyo nombre no se reconoce por la última palabra
  'Phineas Newborn Jr.': 'Newborn Jr.',
  'Tenório Jr.': 'Tenório Jr.',
  'Grachan Moncur III': 'Moncur III',
  'Sun Ra': 'Sun Ra',
  'St Germain': 'St Germain',
  'Al Di Meola': 'Di Meola',
  'Linda May Han Oh': 'Linda M. Oh',
  'Jorge López Ruiz': 'López Ruiz',
  'Baby López Furst': 'López Furst',
  'Diego el Cigala': 'El Cigala',
  'Bill Evans (saxofonista)': 'Bill Evans',
  'Hasaan Ibn Ali': 'Hasaan',
};
const FORMACION = /^(The )?(.+?)(?:'s)?(?: Jazz)?(?: (?:Trio|Trío|Quartet|Cuarteto|Quintet|Quinteto|Sextet|Septeto|Septet|Octet|Group|Grupo|Orchestra|Blacktet|All-Stars|Experiment|NTU Troop)(?: & Trio| \+ \d)?| (?:and|&|y) (?:His|the|The|su|sus|Orkestra|The Nectar|Five|Africa|Bossa|His Friends).*)$/;
const UNION = /\s*(?:,| y | & | con | and )\s*/;

export function nombreCorto(credito, { esGrupo, esPersona }) {
  if (CORTOS[credito]) return CORTOS[credito];
  if (esGrupo(credito)) return credito.replace(/^The /, '');
  const sin = credito.replace(/\s*\(.*\)$/, '');
  const apellido = n => CORTOS[n] || (esGrupo(n) ? n : n.split(' ').at(-1));
  if (esPersona(credito)) return apellido(sin);
  const formacion = credito.match(FORMACION);
  if (formacion) return apellido(formacion[2]);
  const partes = sin.split(UNION);
  if (partes.length > 2) return `${apellido(partes[0])} y otros`;
  if (partes.length === 2) return partes.map(p => apellido(p.match(FORMACION)?.[2] || p)).join(' y ');
  return apellido(sin); // Sin ficha y sin forma escrita arriba: es una persona.
}
