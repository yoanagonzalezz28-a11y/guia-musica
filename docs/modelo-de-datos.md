# Modelo de datos

Cada ficha es un archivo JSON propio, y las fichas se conectan por `id`. El `id` es el nombre del archivo, sin `.json`.

```
datos/
  fuentes.json              registro de fuentes
  generos.json              jazz, clásica, post-rock
  ids-publicados.json       todos los ids de épocas, músicos y discos que se publicaron alguna vez
  renombres.json            qué pasó con cada id publicado que ya no existe
  jazz/
    genero.json             configuración y regiones planificadas
    corrientes/bebop.json
    regiones/cuba.json
    musicos/parker.json
    discos/moanin.json
    comparaciones/bebop-vs-hard-bop.json
    podcasts/anatomia.json
    audiovisual/…
```

## Cómo se conectan

```
corriente ◄──── disco ────► músico (lista de personal)
    ▲             ▲ ▲
    │             │ └────── época del músico (disco clave + resto)
 comparación      └──────── región
```

Lo que se escribe a mano va en un solo sentido. El resto se calcula al construir el sitio:

| Se escribe | Se calcula |
|---|---|
| Los músicos de cada disco | "Tocó con", "También toca en" |
| Las corrientes de cada disco | Lista de discos de la corriente, "Quiénes cruzan de un lado al otro" |
| `deriva` de una corriente | "De acá sale…" |

## Las cinco fichas

### Disco

| Campo | Qué guarda | Por qué así |
|---|---|---|
| `titulo`, `credito`, `tituloOriginal` | Título, cómo figura el artista y título original si cambió | *Massey Hall* se acredita a "The Quintet"; *Moanin'* salió con el nombre de la banda |
| `lideres` | Músicos con ficha que lideran | Separado del crédito impreso |
| `grabacion` | `desde`, `hasta`, `detalle` | Las sesiones pueden durar meses o años. No siempre se muestra: ver "Cuándo se muestra la grabación" |
| `edicion` | `anio`, `detalle` | Puede haber una década de diferencia con la grabación |
| `sello`, `catalogo`, `lugar` | Datos de edición | `catalogo` y `lugar` pueden estar vacíos |
| `tipo`, `compilacion` | `estudio` o `vivo`, y si es recopilación | Un disco puede ser de estudio y además recopilación |
| `recopilacion` | `desde`, `hasta` (o `anios` como texto) y `original` | La ficha dice "Recopilación de grabaciones de 1945 a 1948" y, si se sabe, dónde salieron primero |
| `musicos` | `musico` (id o `null`), `nombre`, `instrumento`, `nota` | Se puede listar a alguien antes de que tenga ficha |
| `personalNota` | Aclaración sobre la lista de músicos | Hay sesiones con personal dudoso, como la de "Ko-Ko" |
| `solista` | `true` si una sola persona toca todo el disco | Distingue un disco solista de uno de grupo al que le falta cargar el personal |
| `noEsRepetidoDe` | Ids de discos parecidos que no son el mismo | La construcción avisa si dos discos comparten link de Spotify, o título y líder; esto declara los casos correctos, como dos LP que Spotify junta en un álbum |
| `corrientes`, `corrienteNota`, `regiones` | Clasificación y por qué | Algunas ubicaciones son provisorias y conviene decirlo |
| `comentario` | Reseña propia de dos o tres frases: cómo suena, qué tiene de particular y por qué está en el banco | |
| `spotify` | `verificado` con link, `busqueda` con consulta, o `fuera` con `motivo` y `alternativas` | Nunca se inventa un link y no se guarda nada más de Spotify (la construcción lo frena). `dentroDe: true` marca un tema que se escucha dentro de una recopilación. `fuera` con `via: "youtube-music"` es un disco que va a su álbum en el canal oficial "Topic" de YouTube Music; el botón dice "YouTube" |
| `portada` | Dirección final de la imagen de 250 px en Internet Archive | Sale del Cover Art Archive con `ids.musicbrainz`. Guardar la final evita dos redirecciones; la de 500 px se arma cambiando el número. Sin este campo se ve la tapa tipográfica |
| `temas`, `temasFuente`, `temasEdicion` | Lista de temas, `"MusicBrainz"` y el id de la edición de donde salió | La ficha enlaza esa edición, porque otras pueden tener más temas |
| `temasUrl` | Solo si el disco no está en MusicBrainz: `temasFuente` es `"Bandcamp"` y acá va la página oficial de donde sale la lista | Reemplaza a `temasEdicion` |
| `ids` | MusicBrainz (el *release-group*, que junta todas las ediciones), Discogs, Wikidata, Wikipedia | Permite volver a verificar la ficha y encontrar la portada y los temas |
| `discrepancias` | Dónde no coinciden las fuentes | Se muestra en la ficha |
| `respaldo` | `fuente`, `acceso` y `aporta` | Alcanza con una fuente (ver más abajo) |
| `verificacion` | `sin-verificar` si tiene una sola fuente | No se nota en el sitio; sirve para saber qué falta reforzar |
| `redescubrimiento` | `motivo` | Etiqueta para joyas poco conocidas |
| `corrientePendiente` | Nombre de la corriente por cargar | Permite cargar discos regionales antes de migrarla |
| `revision` | `estado` (`borrador` o `revisado`) y `gioia` (`pendiente` o `cotejado`) | Controla tu aprobación y el cotejo con Gioia |

**Cuándo se muestra la grabación.** La ficha dice "Grabado" y "Editado" si se cumple una de estas condiciones; si no, solo "Editado":

- `grabacion.detalle` tiene la fecha ("17 de septiembre de 1962");
- algún año de `grabacion` es distinto del de `edicion`;
- en el jazz, la ficha está verificada (no lleva `sin-verificar`). En los géneros de bandas esto no cuenta: al cargarlos, el año de edición se copiaba siempre que faltaba el de grabación.

Es porque muchas fichas tienen el año de edición repetido en la grabación, sin comprobar. **El dato no se borra**, y las épocas, el orden y los filtros lo siguen usando igual que antes. Para que una fecha aparezca sola, se completa `detalle` con su fuente en `respaldo`, aunque el año sea el mismo. La regla es `grabacionConfiable`, en `scripts/datos.mjs`; también la usan las comparaciones, que si no dicen "editado en".

### Músico

Datos básicos (`nombre`, `apodo`, `nacimiento`, `muerte`, `instrumentos`, `corrientes`, `regiones`, `resumen`, `spotify`), más `respaldo`, `verificacion` y `epocas`:

```json
{
  "titulo": "El puente",
  "desde": 1959,
  "hasta": 1962,
  "texto": "…",
  "discoClave": { "disco": "the-bridge", "explicacion": "…" },
  "discos": []
}
```

`epocasPendientes` sigue existiendo para listar etapas por cargar, pero hoy no queda ninguna.

### Banda

En los géneros con `"fichaPrincipal": "banda"` (hoy, el post-rock) las fichas van en `datos/<género>/bandas/` y ocupan el lugar de los músicos: su marca es `prmusico:<id>` y su dirección, `/post-rock/bandas/<id>/`.

| Campo | Qué guarda |
|---|---|
| `nombre`, `alias`, `ciudad`, `pais` | `alias` son otras formas de escribir el nombre, para el buscador |
| `actividad` | Lista de períodos `desde`–`hasta`. `hasta: null` es "hoy" |
| `sonidos`, `resumen` | El sonido principal y, si hay, uno secundario. El principal es el que cuenta en los totales y en el filtro |
| `enfoque` | Uno de los de `enfoques` en `genero.json`: `instrumental`, `voz` o `ambient`. Es obligatorio y no reemplaza al sonido |
| `etiqueta` | Qué relación tiene la banda con la palabra post-rock, si es dudosa o la rechaza |
| `integrantes` | `nombre`, `instrumento` y `periodos`. Con eso se dibujan las barras |
| `integrantesNota` | Aclaraciones: años aproximados, músicos de gira |
| `discoClave`, `etapas` | Un disco clave por banda, y la historia por etapas (`titulo`, `desde`, `hasta`, `texto`, `discos`) |
| `ids`, `spotify`, `respaldo`, `revision` | Igual que en las demás fichas |

Un disco con `"discoteca": true` está en la biblioteca de Yoana: la ficha lo dice en una línea, y el link de Spotify es el de su archivo. La banda puede llevar `bandcamp` (la dirección principal) cuando no está en Spotify; en ese caso su botón va ahí.

La ficha de disco lleva `sonido` (uno solo, así no se cuenta dos veces) en lugar de `corrientes`, y suma `enfoque` (puede ser distinto del de su banda), `produccion` y `estudios` (listas; vacías si no se confirmaron), `ingenieria` y `formato` (`"EP"`).

### Género

`genero.json` guarda `nombre`, `lema`, `intro`, `papel` (color de fondo claro y oscuro, para calcular el contraste), `tintas` y `tintasCabecera` (solo en los géneros de bandas: los dos extremos de la escala de color de los dibujos, en las tapas y en las cabeceras de sonido), `acento` (`claro` y `oscuro`: el color de lo que se lee en cada versión), `prefijo` (el de las marcas), `orden` (la numeración de las corrientes o de los sonidos), `ordenEtapas` y `ordenEscenas` (solo en los géneros de bandas), `enfoques` (`id` y `nombre`, en el orden del filtro) y `corrientesPlanificadas` (solo en el jazz). Con `"publicado": false` el género se construye, pero la portada no lo enlaza, sus fuentes no se cuentan en "Sobre este banco" y sus ids todavía pueden cambiar.

### Corriente

`nombre`, `lema`, `tinta` y `tintaTexto` (sus colores), `periodo` (`desde`, `hasta`, `aproximado`), `deriva`, `derivaPendiente`, `regiones`, `lugares`, `texto`, `suena`, `hitos`, `legado`, `musicos`, `musicosPendientes`, `discosEsenciales`, `respaldo` y `revision`.

### Sonido, etapa y escena

Los géneros de bandas (hoy, el post-rock) no tienen corrientes. Tienen tres carpetas:

- **`sonidos/`**, la entrada principal: `nombre`, `frase` (se muestran siempre juntos), `reconocer`, `origen`, `definieron` (`banda` y `porque`) y `discosEsenciales`.
- **`etapas/`**: `nombre`, `lema`, `periodo` (`hasta: null` es "hoy"), `texto`, `hitos` y `legado`. La etapa de un disco **no se anota: se calcula** con su año de edición. En una recopilación (`compilacion: true`) se usa `grabacion.hasta`, y la ficha muestra los dos años.
- **`escenas/`**: `nombre`, `lema`, `texto`, `hitos` y `lugar` (`ciudades` o `paises`). Las bandas entran solas por su ciudad o su país. `excepciones` (`banda` y `motivo`) suma a una de otro lugar, y el motivo se muestra en la página.

`npm run construir` frena si un sonido no existe, si las etapas se pisan o dejan años afuera, o si una escena queda sin bandas.

El color y los dibujos no se anotan en las fichas. El tono de cada sonido, etapa y escena sale de su lugar en el orden y de `tintas` (`desde` y `hasta`) de `genero.json`. Los dibujos usan tres archivos de la carpeta del género:

- **`dibujos.json`**: el dibujo fijo de cada sonido, por id (trazos SVG en un cuadro de 160 × 72).
- **`mapas-escenas.json`**: `fuente` y, por escena, `proyeccion`, `alto`, `silueta` y `zonas` (la parte que se resalta), más `detalle` y `detalleZonas`, lo mismo con más puntos, para la cabecera.
- **`ciudades.json`**: `fuente` y la lista de ciudades con `ciudad`, `pais`, `lat`, `lon` y `wikidata`. Se une a las bandas por ciudad y país. Una banda sin ciudad confirmada, o que solo tiene una región (Essex, Condado de Wicklow), no se dibuja.

`npm run construir` también frena si a un sonido le falta el dibujo, a una escena el mapa, a una banda de una escena las coordenadas de su ciudad, o si un punto cae fuera del mapa. En el código compartido con el jazz, `corrientes` es la categoría principal de cada género: las épocas en el jazz y los sonidos acá (ver `categoriasDeBandas` en `scripts/datos.mjs`).

### Región

`nombre`, `resumen`, `texto`, `corrientes`, `musicos`, `discos`, `figurasPendientes`, `sellos` y `escenaActual` (`musico`, el id de su ficha, más `nombre`, `instrumento`, `base`, `ultimaActividad`, `detalle`, `fuentes`). Un disco pertenece a una región si figura en su lista `discos` o si tiene esa región en su campo `regiones`. Hay 15 regiones; la última, Europa occidental (17/11/2026), reúne los discos de Francia, Alemania, Italia, Austria, Suiza, España, Bélgica y Países Bajos. Las regiones que todavía no tienen ficha se listan en `genero.json`.

### Comparación

`a`, `b`, `tintaCruce`, `intro`, `ejes` (`eje`, `a`, `b`) y `escuchaParalela` (dos temas y una consigna).

### Mapa de conexiones

Un archivo por mapa en `datos/<género>/mapas/`. Sirve para un músico, un sello o cualquier recorrido.

| Campo | Qué es |
|---|---|
| `id` | Igual al nombre del archivo. |
| `titulo` | El nombre del mapa (se usa en el buscador). |
| `musico` | Si está, el mapa vive en la ficha de ese músico, en `#mapa`. En un género de bandas es el id de la banda. Si falta, tiene página propia: `jazz/mapas/<id>/`, como Blue Note y ECM. |
| `presentacion`, `respaldo` | Solo en los de página propia, y ahí obligatorios: el párrafo que va antes del mapa y sus fuentes, igual que en las fichas. La página lleva título, presentación, mapa y fuentes, nada más. En la sección "Mapas" van después de los músicos. |
| `musicos` | En lugar de `musico`, cuando el mapa es compartido: la lista de fichas donde se muestra. Es un solo archivo; en la sección "Mapas" aparece una vez, con su `titulo`, y lleva a la primera ficha. Una ficha no puede tener dos mapas. |
| `inicio` | `disco`, `etiqueta` y `texto` del disco por el que se empieza. |
| `lineas` | Lista de líneas, cada una con `nombre` y sus `discos` en orden. |

Cada disco de una línea lleva `disco` (id), `musicos` (nombres completos de quienes tocan en él y lo unen con el anterior) y `frase` (propia, hasta 12 palabras). Si hace falta, también:

| Campo | Qué es |
|---|---|
| `rotulo` | Los mismos `musicos`, en el mismo orden, con el nombre corto: "Kelly y Chambers". Si son más de cuatro, termina en "y otros" (ver "A quiénes nombra el rótulo"). |
| `produccion`, `grabacion` | Nombres de quienes lo unen por producir o grabar, no por tocar. Tienen que figurar en `produccion` o en `ingenieria` de la ficha y, con cualquier crédito, en el disco anterior. En el mapa se lee "Paul Savage, producción". Con esto, `musicos` puede faltar. |
| `genero` | El género del disco, si es otro que el del mapa (`"jazz"`). Hace falta porque hay ids repetidos (`aurora`, `standards`). Lleva el cartel "Jazz", y sus links y su marca son los del jazz. |
| `corto` | El principio del título, para que entre debajo de la tapa ("No Title as of…"). Dos renglones en el celular son unas 20 letras. El panel muestra el título entero. Una palabra muy larga puede llevar un guion optativo (`\u00ad`), que solo se ve si no entra: "Pithecan-thropus…". |

`inicio` también acepta `genero` y `corto`.

**A quiénes nombra el rótulo** (regla de Yoana, 1/1/2027):

- Si los dos discos comparten hasta cuatro músicos, los nombra a todos.
- Si comparten más de cuatro, nombra a tres y termina en "y otros": "Davis, Shorter, Williams y otros". En `musicos` van solo esos tres.
- Primero van el músico de la línea y los que tienen ficha.
- Van los apellidos. Si hay dos personas con el mismo en el mapa, va el nombre entero ("John Coltrane", "Alice Coltrane").

La construcción lo controla en el jazz con los músicos de las fichas: si en una ficha falta alguien, no puede saberlo. Los mapas del post-rock son anteriores a la regla y quedan como están.

El panel de cada disco se arma solo con la ficha: los links salen de `lideres` y del `musico` de cada crédito, y el botón dice Spotify o Bandcamp según el disco. Si una persona tiene ficha en uno de los géneros del mapa (Jeff Parker, en el jazz), el link sale en todos sus discos. No hay nada que anotar en el mapa.

La construcción frena si dos discos seguidos no comparten ningún músico, si alguno de los nombrados no figura en los dos, si el género no existe, si la frase pasa de 12 palabras, si un disco no existe o se repite, si el rótulo deja a alguien afuera (solo en el jazz) o si hay más de 20 discos.

## Fuentes

**Una fuente alcanza.** Un disco o un músico entra al banco con una sola fuente en `respaldo` (o en `ids.wikipedia`). Si le falta la segunda, lleva `"verificacion": "sin-verificar"`. Eso no se nota en el sitio: es una lista de lo que conviene reforzar. `npm run auditar` muestra las fichas que tienen una fuente y no llevan esa marca.

Esto reemplaza la regla de dos fuentes obligatorias de la primera versión. El resto de los [criterios editoriales](criterios-editoriales.md) sigue igual: el orden de las fuentes, cómo se declara el acceso y los redescubrimientos.

### Cotejo con Gioia

*Historia del jazz*, de Ted Gioia (Turner, 2012), figura en `fuentes.json` con el id `gioia` y está `consultada`, así que se puede citar.

- Se coteja **por capítulo y página** de la edición castellana. La referencia va en el `aporta` del respaldo, por ejemplo: `Cap. "Las big bands", p. 256: …`.
- Cuando una ficha está cotejada, `revision.gioia` pasa de `pendiente` a `cotejado`. El pie de "Fuentes" lo indica: "Texto propio, cotejado con *Historia del jazz*".
- Gioia se usa para comprobar datos y ordenar las épocas. Sus textos no se copian.
- Hoy hay 15 de las 18 épocas cotejadas. Los discos y los músicos todavía figuran como `pendiente`.

## Citas

En cualquier texto, `[^wp-bebop]` genera una nota numerada que enlaza a `fuentes.json`. Cada fuente tiene un `estado`: `consultada` o `pendiente`. Citar una fuente `pendiente` genera un aviso.

## Ids estables

Las marcas de cada persona se guardan con el id de la ficha (`disco:moanin`), y el id también arma la dirección de la página. Por eso un id publicado no debería cambiar. Si cambia, hay que dejarlo registrado:

- **`datos/ids-publicados.json`** lista todos los ids de épocas, músicos y discos que se publicaron alguna vez. `npm run construir` suma solo los nuevos y nunca borra ninguno. Este archivo se sube con el resto de los cambios.
- **`datos/renombres.json`** dice qué pasó con cada id que ya no existe. El valor es el id nuevo o `null`, si la ficha salió del banco:

  ```json
  { "renombres": { "disco:light-as-a-feather": "disco:light-as-a-feather-corea", "musico:roos": null } }
  ```

- **La construcción se frena** si falta un id publicado y no figura en `renombres.json`. También se frena si un renombre apunta a una ficha que no existe, si se encadena en círculo o si cambia de tipo (un disco que pasa a ser músico).
- **En el navegador**, la primera vez que alguien abre el sitio después del cambio, las marcas del id viejo se mudan al nuevo. Si ya tenía marcas en el id nuevo, se combinan con la regla de conflictos. Lo mismo pasa con un archivo o un link de marcas con ids viejos.
- **Las fichas retiradas** (`null`) conservan sus marcas y sus notas. En "Mis marcas" aparecen como "ya no está en el banco".
- **La dirección vieja** redirige a la ficha nueva.

## Marcas personales

Se guardan en el `localStorage` de cada navegador, con la clave `banco-musica:marcas`, y nunca en estos archivos:

```json
{
  "version": 2,
  "marcas": {
    "disco:moanin": {
      "escuchado": true,
      "fechaEscuchado": "2026-11-06T20:00:00.000Z",
      "puntaje": 4,
      "fechaPuntaje": "2026-11-06T20:00:00.000Z",
      "notas": [{ "texto": "…", "fecha": "2026-11-06T20:00:00.000Z" }],
      "titulo": "Moanin'",
      "actualizado": "2026-11-06T20:00:00.000Z"
    },
    "corriente:bebop": { "completada": true, "fechaCompletada": "2026-11-07T18:00:00.000Z", "…": "…" }
  }
}
```

El prefijo indica el tipo: `disco:` para lo escuchado, `musico:` para lo visto y `corriente:` para una época estudiada.

**Prefijos por género.** El jazz usa los prefijos sin nada adelante y no cambia nunca, porque ya hay marcas guardadas así. Cada género nuevo suma dos letras propias al principio: post-rock usa `prdisco:`, `prmusico:` y `prsonido:`. Así, dos fichas con el mismo id en géneros distintos no mezclan sus marcas. El prefijo va en minúsculas, sin guiones ni números (lo exige el validador de `sitio/marcas.js`), y las dos letras de un género no se reutilizan en otro.

### Regla de conflictos

Vale para importar un archivo, recibir un link y mudar un id renombrado:

- `escuchado`, `puntaje` y `completada` se resuelven cada uno por separado, y gana el cambio más reciente.
- Las notas distintas se conservan todas, cada una con su fecha. Las iguales quedan como una.

### Cambios de formato

Un cambio de formato no borra marcas:

- Cada versión sabe pasar a la siguiente (`MIGRACIONES` en `sitio/marcas.js`). Hoy existe el paso 1 → 2. Un formato 3 agregaría su propio paso 2 → 3, y una marca de la versión 1 pasaría por los dos.
- Antes de guardar el resultado de una conversión, la copia original queda en `banco-musica:marcas:respaldo:<fecha>`. Se conservan los tres respaldos más recientes.
- Si lo guardado no se puede leer (texto roto o formato desconocido), también pasa a respaldo antes de que una marca nueva escriba encima.
- Si lo guardado tiene un formato más nuevo que el código de la página (por ejemplo, una pestaña vieja abierta después de publicar), esa pestaña no lo toca y "Mis marcas" pide recargar.
- Los archivos exportados de la versión 1 se siguen pudiendo importar.

### Llevar las marcas a otro dispositivo

"Mis marcas" genera un link y un código QR con las marcas adentro, sin servidor ni cuenta:

- Las marcas viajan después de `#llevar=` en el link. Esa parte de la dirección no se envía al servidor, así que solo las ve quien tenga el link.
- Para que entren más marcas en el QR, cada una viaja como una lista corta: `["d:moanin", 1, fecha, 4, fecha]`. Las fechas van en minutos desde 2020, no viajan los ceros del final ni el título, y el conjunto se comprime (deflate) y se pasa a base64url. El título se recupera del índice del sitio.
- Al abrir el link, la página pregunta si **combinar** (con la regla de conflictos) o **reemplazar**. Si se reemplaza, las marcas anteriores quedan en respaldo. Si el navegador no tiene marcas, ofrece un solo botón para guardarlas.
- Hasta unas 55 marcas simples, o unos 1500 caracteres, aparece el QR, y está comprobado que se lee. Con más marcas el código sale demasiado denso, así que solo se muestra el link; probado con 600 marcas. Para cantidades grandes conviene exportar e importar el archivo.
- El generador de QR es [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), de Kazuhiko Arase (licencia MIT). Está copiado en `sitio/qrcode.js` y no se carga de afuera.

### Cuenta con Google (opcional)

Desde el 17/11/2026 se puede entrar con Google para que las marcas se guarden también en una cuenta y se sincronicen entre dispositivos. Sin cuenta, todo funciona como antes.

- **Servicio:** Supabase (proyecto en São Paulo). La tabla `marcas` tiene una fila por persona: `user_id`, `datos` (las marcas en el mismo formato que "Exportar") y `actualizado`. El SQL está en [supabase/marcas.sql](../supabase/marcas.sql): permisos explícitos, nada para anónimos y reglas por fila (RLS) para que cada persona lea y escriba solo la suya.
- **Claves:** `SUPABASE_URL` y `SUPABASE_ANON_KEY` (la clave publicable `sb_publishable_…`) en `.env` y como variables del repositorio en GitHub. Son públicas por diseño y la construcción las escribe en `recursos/cuenta-config.js`; sin ellas, el sitio se arma sin la sección de cuenta. La clave secreta y la de Google nunca van al sitio.
- **Ingreso:** `sitio/cuenta.js`, sin librerías, con el flujo PKCE de Supabase Auth. Siempre vuelve a la portada (la dirección autorizada) y desde ahí regresa a la página donde estaba. La sesión se guarda en `banco-musica:sesion` y se renueva sola.
- **Sincronización:** al abrir una página, al volver a la pestaña y unos segundos después de cada cambio. `Marcas.sincronizar` combina la cuenta con el navegador usando lo que quedó sincronizado la vez anterior (`banco-musica:sync`: fecha y lista de ids):
  - si una marca cambió de un solo lado, gana ese lado entero (así una nota borrada no vuelve);
  - si cambió en los dos, se combinan con la regla de conflictos de siempre;
  - si una marca que ya estaba sincronizada falta de un lado y del otro no cambió, se borró, y se va;
  - la primera vez se combina todo, y lo que había en el navegador queda como respaldo;
  - si la cuenta no tiene fila (tabla recreada, fila perdida o restaurada sin esa cuenta), también es una primera vez: nunca se toma como que se borró todo.
- **Respaldos:** una copia semanal de la tabla en el repositorio privado `guia-musica-respaldos`, que también evita que Supabase se pause. Ver [estado.md](estado.md).
- **Salir:** borra la sesión y deja las marcas en el navegador.
- **Pendiente (etapa 2):** página de privacidad y opción para borrar la cuenta.


## Qué rechaza la validación

El sitio no se construye si:

- una referencia apunta a una ficha que no existe;
- un texto cita una fuente inexistente;
- una grabación o una época termina antes de empezar, o un disco se edita antes de grabarse;
- una portada no es una dirección de Internet Archive, o una lista de temas no es de MusicBrainz;
- la ficha guarda de Spotify algo más que el link;
- un link de Spotify de un disco no tiene el formato de un álbum, o un link de YouTube no es de un canal registrado;
- el `id` no coincide con el nombre del archivo;
- un id publicado desapareció sin figurar en `renombres.json`.

Lo demás son avisos que no frenan la construcción y se listan con `npm run auditar`. Por ejemplo: fichas con una sola fuente sin la marca `sin-verificar`, un músico que lidera un disco que no está en ninguna de sus épocas o una cita a una fuente `pendiente`.

`npm run verificar` compara además cada disco con MusicBrainz, Discogs y Spotify, y avisa si algo no coincide. No modifica los datos.

## Límites conocidos

- **Spotify:** "verificado" significa que el álbum existe y que el título coincide. Esa comprobación no confirma el artista, y el link puede llevar a una reedición.
- **Temas:** no hay una ficha por tema. "Ko-Ko" aparece solo como texto dentro de un disco.
- **Clásica:** el modelo no le sirve tal cual, porque ahí una obra tiene muchas grabaciones. Va a necesitar un tipo de ficha "obra", que conviene diseñar en esa etapa.

## Podcasts

Cada programa es un archivo en `datos/jazz/podcasts/`, con sus episodios adentro. Hoy hay 8 programas y 53 episodios, **todos con link exacto de Spotify verificado**. Los episodios que solo estaban en otras plataformas o tenían el link roto quedaron afuera.

**Programa:** `nombre`, `conductor`, `descripcion`, `idioma`, `pais`, `web`, `rss`, `spotify`.

**Episodio:**

| Campo | Qué guarda |
|---|---|
| `titulo`, `codigo`, `fecha`, `duracionMin` | Datos del episodio |
| `spotify` | `verificado` con link exacto, `busqueda` con una consulta, o `sin-confirmar` |
| `original` | Link de la plataforma donde se publica |
| `verificacion` | Estado, código HTTP y fecha de la última comprobación |
| `temas` | Nombres de músicos, discos, corrientes o regiones |

Los `temas` se conectan solos con una ficha cuando existe. Si todavía no hay ficha, quedan esperando, y el episodio aparece solo cuando se carga.

Solo entran episodios con link exacto de Spotify o de YouTube. `npm run verificar:podcasts` vuelve a comprobar todos los links.
