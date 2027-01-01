# Estado del proyecto

Actualizado el 1 de enero de 2027. Sitio publicado: <https://yoanagonzalezz28-a11y.github.io/guia-musica/> (cada push a `main` publica).

> **PARA APROBAR (1/1/2027):** la sexta y última tanda de mapas del jazz (Geri Allen, Esperanza Spalding, Blue Note y ECM), en la rama local `mapas-jazz-6`, sin publicar. El detalle está en "Sexta tanda de mapas del jazz".
>
> **Con esto quedan hechos todos los mapas de la lista.** Lo que sigue, solo con el pedido de Yoana, es revisar las fichas del jazz con músicos de menos (ver "Mapas siguientes").
>
> **PUBLICADO (1/1/2027), con la aprobación de Yoana:**
>
> - **Quinta tanda de mapas del jazz:** Keith Jarrett, Charlie Haden, Alice Coltrane y Bill Frisell; la regla de los rótulos, tres links de Spotify y los músicos que faltaban en *Liberation Music Orchestra* y *Journey in Satchidananda*. El detalle está en "Quinta tanda de mapas del jazz".
> - **Cuarta tanda de mapas del jazz:** Ornette Coleman, Wayne Shorter, Art Blakey y Herbie Hancock; quince fechas de grabación con fuente, la etapa "Bebop" de Bud Powell y la ficha de *Life Time*. El detalle está en "Cuarta tanda de mapas del jazz".
> - **Más mapas del jazz:** Ellington, Parker y Dizzy, las voces y Rollins, con el link de *Jim Hall Live!*. El detalle está en "Tercera tanda de mapas del jazz".
> - **Fechas de grabación:** si el año de grabación es el de edición repetido, sin comprobar, la ficha dice solo "Editado". Ver "Cuándo se muestra la grabación" en [modelo-de-datos.md](modelo-de-datos.md) y "Fechas de grabación" más abajo.
> - **Mapas del jazz:** Coltrane, Monk, Bill Evans y Mingus, con las fechas de Baby López Furst (1937-2000), cuatro links de Spotify y la grabación de *Blue Train* (1957). El detalle está en "Segunda tanda de mapas del jazz".
> - **Portadas:** de 69 discos sin portada (los de los mapas y los rioplatenses), 5 encontradas (*Inception*, *The Amazing Bud Powell, Vol. 1*, *The Trio*, *One Step Beyond* y *Caliente!*) y 64 sin aparecer, en [portadas-que-faltan.md](portadas-que-faltan.md). Se revisaron por título, por artista y en todas las ediciones.
> - **Cambios pedidos por Yoana:** *Trío Fattoruso* (2001) se cambió por *En vivo en Medio y Medio* (2005), el disco que abría su link de Spotify. Salió del banco *Rada* (1969), que en MusicBrainz y en su tapa es *Las manzanas*. *Jazz argentino* pasó de 2005, que es la reedición, a 1967.
> - **Cuidado:** `musicbrainz -- portadas --de-nuevo` cambiaría la tapa de *Bud Powell* por la del disco de diez pulgadas de 1952; la puesta es la de la edición de doce. *Jazz argentino* queda sin id de MusicBrainz a propósito, porque ahí tiene cargada la tapa de un recopilatorio.
> - **Para revisar:** la playlist de Spotify del jazz rioplatense sigue teniendo el tema "Las manzanas", de Rada.
>
> **RETOMAR ACÁ (30/12/2026).** Publicados, con la aprobación de Yoana: los mapas de Hugo Fattoruso y Bebo Valdés (ver "Mapas nuevos del jazz"), la sección "Mapas" en la portada del jazz y del post-rock, los siete mapas del post-rock (Godspeed, Tortoise, Mogwai, Slint, Talk Talk, Mono y Explosions in the Sky; ver "Mapas del post-rock"), el botón de la playlist general en la portada del post-rock y el panel del mapa con links y "atrás" (ver "Panel del mapa").
>
> El post-rock está publicado completo: **167 bandas y 470 discos**, con la aprobación de Yoana. La última tanda sumó lo que tiene voz y el ambient (33 bandas y 72 discos).
>
> 1. **Playlists:** la general ya existe (el link lo pasó Yoana) y tiene su botón en la portada. **Las playlists por sonido no se hacen por ahora.** La lista con los temas está en `previo/playlists-post-rock.csv` (fuera de GitHub), con un tema por disco. No se usó la API de Spotify.
> 2. **Para que Yoana revise:** 43 bandas de sonido dudoso, al escucharlas ([post-rock-sin-confirmar.md](post-rock-sin-confirmar.md)). Para Establecer un Río quedó anotada para investigar, sin cargar ([post-rock-lista.md](post-rock-lista.md)).
> 3. **Mapas del jazz:** están hechos todos los de la lista (ver "Mapas siguientes").

## Para arrancar el post-rock

El jazz está publicado completo, con el diseño nuevo; los pendientes están en "Qué falta". **Empezar solo con el pedido de Yoana**, que lo pasa aparte; lo que diga ese pedido manda sobre esta lista.

- **Orden acordado:** post-rock → mapas siguientes del jazz (hechos) → mapa general. Los climas están cancelados, en jazz y en post-rock.
- **Forma de trabajo:** en una rama, frenar al final de cada etapa con la vista previa y no subir a `main` sin su aprobación.
- **Dónde está (29/12/2026):** las partes 1 y 2 están publicadas, con la lista completa: 167 bandas y 470 discos ([post-rock-lista.md](post-rock-lista.md)). Lo dudoso está en [post-rock-sin-confirmar.md](post-rock-sin-confirmar.md).
- **Sonidos, etapas y escenas (28/12/2026):** reemplazan a las corrientes en todo el género, con la aprobación de Yoana. Hay diez sonidos (la entrada principal, y lo que sigue "Tu camino"), cinco etapas y cinco escenas. La tabla completa y las bandas dudosas, para revisar al escucharlas, están en [post-rock-sonidos.md](post-rock-sonidos.md). La asignación se corrige en `.avance/post-rock/sonidos/sonidos.mjs`; después van `cargar.mjs`, `tabla.mjs` y `lista/generar.mjs`.
- **Los precursores** sigue siendo la etapa más corta (11 discos). Swans aparece en su texto, pero sus tres discos del banco son de 1996, 2012 y 2023.
- **En reserva:** 11 bandas del grupo 3. **No se cargan sin que Yoana lo pida.** Tope: 167 bandas y 470 discos.
- **Discos que no suenan desde Argentina:** la página pública de cada disco en Spotify dice si se puede escuchar. `escuchable.mjs todos` lo revisa (unos 10 minutos; guarda lo visto en `temas-spotify.json`). Si no suena y hay un Bandcamp oficial, el botón va ahí y la ficha explica por qué (`fuera` en `enlaces-extra.json`; con `"fijo": true` le gana al link de Spotify). Quedaron cuatro sin alternativa: *55:12*, *Lesson No. 1*, *The Ascension* y *Under the Pipal Tree*.
- **Perfiles y discos de Spotify sin API:** `discos-de-artista.mjs <banda>` lee la página pública de la banda y lista sus discos; `duenos.mjs <id>` dice de quién es un disco. En esta tanda, el perfil de Hood que da MusicBrainz era de otro artista.
- **Lista para las playlists:** `playlists.mjs` arma `previo/playlists-post-rock.csv` (436 discos) y `previo/playlists-post-rock-fuera-de-spotify.csv` (34). El tema sale de los que nombra el comentario; los 98 elegidos a mano están en `elegidos.mjs`. Solo tres pasan de 15 minutos, porque el disco no tiene otra opción: *Scum*, *My Father My King* y *program music I*.
- **Biblioteca de Yoana:** `fuentes/mi-postrock-guardado.csv` (no se sube). Sus discos llevan `"discoteca": true` y el link de ese archivo. El año del archivo puede ser el de una reedición.
- **Cómo se carga una tanda** (todo en `.avance/post-rock/`, fuera de GitHub):
  1. `cola.mjs` baja las ediciones de MusicBrainz a `mb2/`. `tanda.mjs` arma los hechos con créditos de Discogs, y `leer.mjs` los imprime.
  2. Los textos van en `textos/tN.mjs` los sonidos, las etapas y las escenas en `textos/sonidos.mjs`, `etapas.mjs` y `escenas.mjs`, y el sonido de cada banda nueva en `sonidos/sonidos.mjs`. Las fichas de `datos/post-rock/` se reescriben enteras: **se corrige siempre en los textos, nunca en las fichas**.
  3. `node .avance/post-rock/cargar.mjs --ver` escribe las fichas y frena si una cita no tiene fuente. Los candidatos a link se anotan en `candidatos.json` y `links.mjs` los comprueba de a uno: Spotify frena después de unos 110 pedidos seguidos, así que se corre por tramos (guarda lo visto). Los links ya comprobados se suman con `sumar-links.mjs`.
  - **Diseño:** no hay nada que elegir. El color sale solo, y la prueba del sitio frena si aparece un violeta fuera de los permitidos.
  - **Ciudad nueva:** si una banda es de una ciudad que no está en `datos/post-rock/ciudades.json`, se suma ahí con sus coordenadas y su id de Wikidata (`ciudades-wikidata.mjs` las busca y las muestra para revisar). Sin eso, la construcción frena si la banda es de una escena. Las barras, los puntos y las cantidades de las tapas se actualizan solos.
  - **Bandcamp:** a los scripts les responde un control antirrobots, así que se lee página por página, sin disfrazar el pedido. Las fuentes van en `textos/fuentes-extra.mjs` (`bc-…`) y las listas de temas de discos que no están en MusicBrainz, en `temas-bandcamp.json`.
  4. `portadas.mjs`, otra vez `cargar.mjs`, `lista/generar.mjs`, `sonidos/tabla.mjs`, `sin-confirmar.mjs`, `npm run construir` y los controles. `controles.mjs` busca repetidos, links, portadas, temas y créditos en segundos; `comparar.mjs <carpeta dist vieja>` comprueba que el jazz no cambió.
- **Controles del post-rock:** `npm run auditar -- --genero post-rock` (sin el género, revisa el jazz), `npm run verificar -- --genero post-rock` (MusicBrainz, Discogs con `DISCOGS_TOKEN`, Spotify y Bandcamp; tarda unos cuatro minutos), `.avance/post-rock/artistas.mjs` (que el link de cada banda sea el artista de sus discos; con `resto`, las que no son dudosas), `previo/pruebas/portada-post-rock.mjs` (la portada en ocho anchos, también sin la letra de Google), `cabeceras.mjs` (las veinte cabeceras, con el contraste medido sobre el dibujo), `violetas.mjs` (que por dentro solo haya los dos violetas permitidos) y `postrock.mjs`, que reparte las páginas en tramos dentro de un solo navegador. `general.mjs` se corre parado en `previo/pruebas/`. Las de navegador se corren de a una: con poca memoria libre, varias a la vez se cortan.
- **Puentes comprobables que aparecieron, para la parte 3:** Sophie Trudeau (Godspeed) escribió y grabó las cuerdas de *A Single Flower*, de We Lost the Sea; David Pajo pasó por Slint y Tortoise y toca en un disco de Mogwai; Susan Voelz y Alison Chesley tocan con Mono y con Russian Circles; Steve Albini grabó a Mono y a Godspeed; Jeff Parker une a Tortoise con el jazz.
- **Lo que hay:** `previo/postrock.json` (fuera de GitHub) es el borrador de la versión anterior, con 10 períodos y 27 figuras. No está verificado.
- **Marcas:** el post-rock usa los prefijos `prdisco:`, `prmusico:` y `prsonido:` (ver "Prefijos por género" en [modelo-de-datos.md](modelo-de-datos.md)). Los del jazz no cambian nunca.
- **Fuentes de los datos:** ids, temas y portadas salen de MusicBrainz y del Cover Art Archive. De Spotify se guarda solo el link. No se usa su API para las playlists.
- **Páginas citadas:** `verificar` no revisa Wikipedia, notas ni entrevistas. Para eso están `.avance/wiki-vivas.mjs` y después `.avance/fuentes-vivas.mjs`, que se repite hasta que no falte ninguna. El 29/12/2026 respondieron las 407.
- **Antes de publicar:** `npm run construir`, `probar:sitio`, `probar:mapas`, `probar:sincronizar` y las de navegador de `previo/pruebas/` (con `npm run servir:pages` andando). Después, `previo/pruebas/publicado.mjs` comprueba el sitio publicado.

## Playlists de Spotify: en pausa

En la cuenta de Yoana hay 19 playlists públicas: "Banco de música · Recorrido completo" (1414 temas) y una por época. Se armaron en noviembre de 2026 con `npm run playlists`, con un tema de cada disco.

- **No correr el script ni borrar las playlists.** Unos 408 discos con link, casi todos de la etapa previa, no están incluidos. Yoana los suma a mano, con las listas por época de `previo/playlists/` (fuera de GitHub).
- **Botones del sitio:** "Escuchar esta época en Spotify" en las 18 épocas y "Escuchar el recorrido completo en Spotify" en la portada del jazz. La portada del post-rock lleva el mismo botón, con su playlist general (clave `post-rock`). Salen de `datos/playlists.json`, que tiene solo los links.
- **Post-rock, por sonido:** no se hacen por ahora (decisión de Yoana, 30/12/2026).
- **Datos de la API:** `datos/spotify-playlists.json` (el tema elegido de cada disco) y `datos/spotify-busqueda.json` quedaron solo en la computadora de Yoana, en `.gitignore`. Siguen en el historial de Git, que no se reescribió.
- **Visibilidad:** Spotify crea las playlists públicas aunque se pidan privadas; se cambia a mano en la app.

## Cuenta y respaldos

- **Cuenta con Google probada contra el Supabase real** (21/11): `npm run probar:cuenta` dio 11 de 11. Sin sesión no se ve nada; con sesión, cada persona lee, guarda, cambia y borra solo su fila; no puede escribir la de otra; y la tabla rechaza datos con otro formato. La prueba usa un usuario de prueba con mail y contraseña (instrucciones al principio de `scripts/probar-cuenta.mjs`), que después se borra junto con el proveedor Email.
- **Repositorio privado [guia-musica-respaldos](https://github.com/yoanagonzalezz28-a11y/guia-musica-respaldos)**, con tres tareas de GitHub Actions:
  - *Mantener Supabase activo*: todos los días a las 10:23 de Uruguay (GitHub suele atrasar las tareas programadas varias horas). Escribe la fecha y una marca única de la corrida en la única fila de la tabla `latido` ([supabase/latido.sql](../supabase/latido.sql)) y la vuelve a leer en otra consulta; si no coincide, falla. El plan gratis pausa después de 7 días sin uso.
    - Hasta el 12/12/2026 corría tres veces por semana y solo hacía un `SELECT` a `marcas`: llegaba a la base y salía siempre en verde, pero el 11/12 Supabase avisó igual que iba a pausar el proyecto. Por eso ahora escribe, todos los días, en una tabla aparte que no toca las marcas.
    - `latido` tiene RLS activado y ninguna regla: anon y authenticated no tienen acceso (comprobado: anon recibe 401); solo la clave secreta lee y actualiza. Una restricción impide que tenga más de una fila.
    - Corrida a mano del 12/12/2026: `ultimo` pasó de 19:17:46 a 19:19:16 UTC y `corrida`, de vacío a `49015355197-1797103156654`. Si Supabase vuelve a avisar, el próximo paso sería revisar en el panel (Reports o logs) qué registra como actividad.
  - *Respaldo semanal*: los domingos a las 06:41 exporta la tabla a `respaldos/marcas-AAAA-MM-DD.json` y conserva las 12 copias más recientes. Si la tabla viene vacía no guarda nada y falla, para no desplazar copias buenas.
  - *Restaurar una copia*: solo a mano; por defecto solo prueba. Los pasos están en el README de ese repositorio.
  - Las tres se corrieron a mano el 21/11 y salieron bien. La primera copia tiene 1 cuenta con 0 marcas.
  - Secretos: `SUPABASE_URL` y `SUPABASE_SECRET_KEY` (la clave secreta, que saltea las reglas por fila). Están solo en ese repositorio, nunca en el código. Si una tarea falla, GitHub manda un mail.
- **Arreglo de la sincronización:** si la fila de la cuenta falta en Supabase (tabla recreada, fila perdida), el navegador lo trata como un primer ingreso y combina. Antes lo tomaba como que se había borrado todo, borraba las marcas ya sincronizadas y subía la lista vacía. `npm run probar:sincronizar` lo comprueba (5 casos).
- **Para restaurar en el sitio:** después de restaurar una copia, en cada dispositivo hay que ir a "Mis marcas" → Salir → Entrar con Google, para que el navegador combine la copia con lo suyo.

## Links de Spotify

Los links a los álbumes se buscaron en noviembre de 2026. Los que faltan están en [sin-spotify.md](sin-spotify.md). En las fichas se guarda **solo el link**: ni el título que da Spotify, ni temas, ni portadas.

Las credenciales están en `.env` (`SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET`), que nunca entró al repositorio.

## Qué está hecho

### Contenido (solo jazz, por ahora)

| | Cantidad |
|---|---|
| Épocas (corrientes) | 18 |
| Regiones | 15 |
| Músicos y grupos | 523 (378 con link de artista en Spotify) |
| Discos | 2027 (54 recopilaciones) |
| Discos con link exacto de Spotify | 1826 |
| Discos con portada real | 1806 |
| Discos con lista de temas (MusicBrainz) | 863 |
| Reseñas extensas | 19 |
| Redescubrimientos | 18 |
| Comparaciones | 3: bebop y hard bop, cool y hard bop, modal y free |
| Podcasts | 8 programas, 53 episodios, todos con link exacto de Spotify |
| Fichas audiovisuales | 45 (películas, documentales, series, conciertos y videos de canales oficiales) |
| Fuentes registradas (con las del post-rock) | 2038 |
| Discos con personal completo (cuenta del 12/12, antes de la etapa previa) | 1189 (476 dicen en qué temas toca cada músico) |
| Mujeres con ficha (cuenta del 12/12, antes de la etapa previa) | 49 de 379 músicos individuales (12,9 %) |

**Origen de los links exactos de Spotify** (cuenta del 8/11, antes de los 329 de la API del 10/11):
- 447 de los CSV de Yoana;
- 219 de MusicBrainz;
- 225 de la API de Spotify;
- 10 del buscador de Spotify;
- 71 de cargas anteriores.

- Las 18 épocas tienen texto, hitos, cómo suena, músicos, discos para empezar y fuentes. 15 están cotejadas con *Historia del jazz* de Ted Gioia por capítulo y página.
- No quedan fichas de músicos "por escribir" ni etapas de carrera pendientes.
- Todas las reseñas de discos tienen al menos dos frases. Las 1323 que tenían una sola pasaron a tres: cómo suena, qué tiene de particular y por qué está en el banco.
- El 8/11 se reescribieron 581 reseñas en las que la segunda frase repetía la primera. Ahora la primera dice cómo suena; la segunda, un dato particular (contexto, personal, sello o historia), y la tercera, por qué está en el banco. Para la frase del medio solo se usaron datos seguros; 12 reseñas quedaron con dos frases porque no había uno (ver "Qué falta").

### Sitio

- Generador estático propio, sin dependencias: `scripts/construir.mjs` arma `dist/` a partir de `datos/`.
- Validación (`scripts/datos.mjs`): frena la construcción solo ante referencias rotas, fechas imposibles y links mal formados. La falta de fuentes es un aviso; el detalle sale con `npm run auditar`.
- Marcas personales en el navegador (localStorage), con exportar e importar: disco escuchado, músico visto, puntaje, notas y época estudiada.
- **Puntaje con estrellas:** cinco estrellas que se tocan (área de 44 px); tocar la misma otra vez borra el puntaje. Se guarda el mismo número del 1 al 5 de siempre, así que los puntajes viejos se ven como estrellas sin convertir nada.
- **Tu perfil de escucha** (arriba de "Mis marcas", con link desde "Tu camino"): con 5 discos puntuados o más muestra los discos de 5 estrellas, los músicos favoritos, las épocas, regiones e instrumentos más escuchados y mejor puntuados, una frase de devolución y hasta 6 discos para escuchar después con el motivo ("porque te gustó Speak No Evil"). Antes, invita a puntuar. Se calcula en el navegador con `recursos/perfil.json` (60 KB comprimido), que se arma en la construcción y solo se baja en esa página. El instrumento de un disco es el de su líder; la región, la del disco o, si no tiene, la de sus líderes.
- **Llevar las marcas a otro dispositivo:** en "Mis marcas", un botón genera un link y un código QR con las marcas adentro, sin servidor ni cuenta. Al abrirlo, el otro navegador pregunta si combinar o reemplazar. El QR aparece hasta unas 55 marcas; con más, queda solo el link. "Mis marcas" también avisa que se guardan en este navegador y muestra cuándo fue la última exportación.
- **Ids estables:** si un id publicado desaparece sin estar en `datos/renombres.json`, la construcción se frena. Las marcas de un id renombrado se mudan solas al nuevo, y la dirección vieja redirige. Ya hay registrados cuatro renombres y cuatro fichas retiradas.
- **Formato de las marcas:** al convertir una versión vieja o mudar un id, la copia original queda como respaldo en el navegador. Los datos ilegibles o de una versión más nueva nunca se pisan. Detalle en [modelo-de-datos.md](modelo-de-datos.md).
- **Pruebas:** las de Playwright con Edge (43 generales, 18 de diseño y 31 de marcas) se corren a mano en local y **no están en el repositorio**. La publicación en GitHub Pages corre `npm run construir`, `probar:sitio` y `probar:mapas`, y se frena si algo falla, pero no corre las pruebas del navegador.

### Etapa previa: discos y músicos que faltaban (terminada el 27/12/2026)

- **Cantidades:** el banco pasó de 1606 a 2028 discos y de 399 a 523 músicos y grupos. Hoy, 1820 discos tienen link exacto de Spotify, 35 van a otro sitio (casi siempre YouTube) y 172 abren una búsqueda.
- **Músicos centrales:** se cargaron los 94 discos que faltaban de los 40 músicos centrales. Quedan otros 142 anotados para después, en una lista local (`previo/`, fuera de GitHub).
- **Aviso de repetidos:** la construcción avisa si dos fichas parecen el mismo disco.
- **Personal:** quedan 209 discos con el grupo incompleto ([personal-incompleto.md](personal-incompleto.md)).
- **Sin verificar:** 1556 discos tienen menos de dos fuentes de personal (campo `verificacion`); en el sitio no se muestra.
- **Homónimos:** se distinguen con una aclaración en el nombre, por ejemplo Steve Davis (contrabajista) y Steve Davis (trombonista).
- **Lo que sigue:** ver "Para arrancar el post-rock", al principio.

### Etapa de diseño (publicada el 28/12/2026)

- **Portadas reales:** salen del Cover Art Archive (coverartarchive.org, con las imágenes en Internet Archive). 1806 discos tienen portada real y 221 llevan tapa tipográfica (141 sin id de MusicBrainz y 80 con id pero sin imagen).
  - **Qué se guarda:** solo la dirección final de la imagen de 250 px (campo `portada`); la de 500 px se arma cambiando el número. Las imágenes no se bajan ni se copian.
  - **Por qué la dirección final:** la de coverartarchive.org pasa por dos redirecciones que sumaban unos 3 segundos. Si Internet Archive mueve el archivo, el navegador prueba con la dirección permanente (`sitio/portadas.js`). Para actualizar todas: `npm run musicbrainz -- portadas aplicar --de-nuevo`.
  - **Mientras carga, o si no hay,** se ve la tapa tipográfica. Las que no son cuadradas se muestran enteras, sin nada encima.
- **Listas de temas:** salen de MusicBrainz, de la edición más antigua con la cantidad de temas habitual de su época, para no sumar los agregados de las reediciones. La ficha enlaza la edición. 863 discos tienen lista; 42 que mostraban la de Spotify se quedaron sin ella.
- **Ids de MusicBrainz:** 1884 de 2028 discos. De los 617 que faltaban se encontraron 474; se corrigieron además 7 ids equivocados, casi todos de simples o recopilaciones en lugar del disco (*After You've Gone* quedó sin id). 29 quedaron dudosos y 115 no aparecen. Los dudosos y los que no aparecen están en [sin-musicbrainz.md](sin-musicbrainz.md).
- **Spotify queda solo como link:** "Escuchar en Spotify", los links a los álbumes y los botones de las playlists. El sitio no carga ni muestra nada más de Spotify.
- **Mapa de conexiones:** pieza reutilizable; cada mapa es un archivo en `datos/<género>/mapas/` (formato en [modelo-de-datos.md](modelo-de-datos.md)). El primero es el de Miles Davis, dentro de su ficha (`jazz/musicos/miles/#mapa`). Solo un mapa sin ficha donde ir tiene página propia.
- **Panel del mapa** (30/12/2026, sirve para todos los mapas):
  - **Links:** el título, la tapa y "Ver la ficha completa", junto a los otros dos botones, van a la ficha del disco. El artista y los músicos van a la suya, si la tienen; si no, quedan como texto (Weather Report, Jimmy Cobb).
  - **"Atrás":** cada panel abierto es una entrada del historial (`sitio/mapa.js`). "Atrás" lo cierra, en el celular y en la compu, y al volver de una ficha aparece abierto en el mismo disco y a la misma altura. La cruz, Escape y tocar afuera también vuelven un paso, para que el historial no se llene.
  - **El músico del mapa** (Miles en su propia ficha): el link cierra el panel y sube al principio, sin recargar.
  - **Marcas:** al volver con "atrás" se repintan, así se ve lo que se marcó en la ficha.
  - **Prueba:** `previo/pruebas/panel-mapa.mjs`, en compu, tableta y dos celulares, claro y oscuro, y con teclado. El "atrás" de un Android real no está probado.
- **Discos clave:** cada etapa de la carrera de un músico muestra la portada al lado del texto.
- **Privacidad:** página `privacidad/`, escrita en `scripts/legales.mjs` y enlazada al pie, con el contacto bancodemusica31@gmail.com. No hay página de términos: la pedía Spotify por mostrar su contenido, y ya no se muestra.
- **Créditos en español:** se tradujeron los restos en inglés del personal de 389 discos y se arreglaron los que tenían nombre e instrumento mezclados.
- **Línea de tiempo:** en cada época, los discos por año con sus portadas, para deslizar.
- **Pruebas:** `npm run probar:mapas`. Las de navegador están en `previo/pruebas/` (fuera de GitHub), con Internet Archive simulado.
- **Artista en las tapas tipográficas:** las personas van por el apellido y los grupos, enteros o con una forma corta escrita a mano ("O.D.J.B."), en `scripts/nombres-cortos.mjs`. Al sumar un grupo de nombre largo, agregarlo ahí.
- **Archivos con versión:** los CSS, JS y datos propios se piden con una versión calculada de su contenido (`estilos.css?v=…`, función `recurso` en `scripts/construir.mjs`). GitHub Pages los deja guardados 10 minutos y, sin eso, una página nueva podía cargar con el estilo viejo. Un archivo que se pida desde JavaScript tiene que recibir su dirección desde la página, como `perfil.json`.
- **Buscador:** primero las fichas de músicos, épocas y regiones que se llaman como lo buscado (hasta cinco, por cantidad de discos en el banco) y después el resto (`sitio/buscador.js`). La lista se alinea con el lado donde está el buscador y su alto se ajusta a lo que queda a la vista, también con el teclado del celular abierto. `previo/pruebas/anchos.mjs` lo controla de 320 a 1366 px, junto con el menú, los filtros, el mapa y "Mis marcas".

### Mapas del post-rock (30/12/2026)

- **Los tres primeros:** `datos/post-rock/mapas/` (`godspeed`, `tortoise`, `mogwai`), con 17 discos cada uno. Los discos, las uniones y las frases son de Yoana; todo coincidió con las fichas.
- **Segunda tanda, publicada el 30/12/2026:** `slint` (17 discos), `talk-talk` (10, tres del jazz), `mono` (16) y `explosions-in-the-sky` (15). Todas las uniones coinciden con las fichas.
  - **Dos frases ajustadas, aprobadas por Yoana:** decían del disco lo que la ficha dice de un solo tema, y ahora lo nombran: "The Seasons Reverse" en *Camoufleur* y "The Mighty Rio Grande" en *This Will Destroy You*.
  - ***Vespertine*, corregida (30/12/2026):** tocan solo Jeremy Galindo y Christopher Royal King, sin batería. Sale de la página oficial de la banda, citada en la ficha.
  - **Una línea con menos discos** empieza desde la izquierda, en la primera columna y con la flecha del mismo largo que las otras; las columnas que sobran quedan vacías (pedido de Yoana, 30/12/2026).
  - **Una banda como crédito:** en *Palmless Prayer* une "Mono", que figura así en la ficha y también en la producción del disco del centro. En "Seguí a un músico" cuenta en los discos que firma y lleva a su ficha.
  - **Homónimos entre los dos géneros:** Danny Thompson, Gareth Williams, Chris Griffin y Peter Gordon son dos personas cada uno. Están en `HOMONIMOS`, en `scripts/mapas.mjs`: si coinciden en un mapa, la construcción frena.
- **Qué suma la pieza, para todos los mapas:** discos de otro género, uniones por producción o grabación, títulos cortos y links a la ficha que un músico tenga en el otro género. Los campos están en [modelo-de-datos.md](modelo-de-datos.md).
- **Sección "Mapas" en la portada de cada género:** antes de "Tu camino", con el título, "Un disco lleva a otro" y los nombres en horizontal, cada uno con un punto del color del género. El nombre entero es el link a su `#mapa`. Sin tapas, dibujos ni datos (decisión de Yoana, 30/12/2026). Se arma sola con los archivos de `mapas/`, por orden alfabético del nombre que se muestra; los mapas sin `musico`, como los de sellos, van al final. Sin mapas, no aparece.
- **Decisión de Yoana (30/12/2026):** no se agrega "Está en el mapa de…" en los discos ni otros links a los mapas. El mapa queda en la ficha del artista, y se llega desde ahí o desde la portada del género.
- **Prueba de la sección:** `previo/pruebas/seccion-mapas.mjs`, en seis anchos, claro y oscuro, con los mapas de hoy, con uno solo y con veintitrés.
- **Prueba:** `previo/pruebas/mapas-post-rock.mjs` mide los siete mapas en quince tamaños, también con todo marcado como escuchado, y abre los 109 paneles. `MAPA=slint` prueba uno solo.

### Mapas nuevos del jazz (30/12/2026)

- **Los dos primeros:** `datos/jazz/mapas/` (`hugo-fattoruso`, 15 discos; `bebo-valdes`, 14). Los discos, las uniones y las frases son de Yoana; las uniones coinciden con las fichas. El de Bebo va en su ficha, aunque *Lágrimas negras* figure a nombre de Diego el Cigala.
- **Nombres unificados:** 209 créditos en 184 discos. Se enderezaron comillas, apóstrofos y guiones; se juntaron las variantes de la misma persona ("Cat" Anderson, Bernard "Pretty" Purdie, Toshiko Akiyoshi, que figuraba también en japonés) y se sumó el link de quienes tienen ficha (Paquito D'Rivera, Jeff "Tain" Watts, Chico O'Farrill, Cachao). Donde alguien estaba dos veces en un disco quedó una, con todos sus instrumentos. La construcción frena si un nombre de músico vuelve a llevar otro tipo de comillas, apóstrofo o guion.
- **Osvaldo Fattoruso:** "George" (*Goldenwings*) y "Jorge Osvaldo" (*Fingers*) son él. Su nombre completo es Jorge Osvaldo Fattoruso Dorci (Wikipedia en español e inglés; esta cita autores.uy), y la página de Opa lo nombra "George (Osvaldo) Fattoruso". Las dos fichas lo aclaran.
- **Parecidos que no se tocaron:** son dos personas Manuel Duran (pianista) y Manuel "Manny" Duran, Donald Bailey (contrabajista) y Donald "Duck" Bailey, y los padres e hijos con "Jr." (Roney, Hodges, Glenn, Reichenbach). Sin confirmar: Johnny Rodriguez en *Oye como va*, Paulo Guimaraes en *Feminina* y Ray Romero en *Justicia*. Ocho músicos siguen solo en su alfabeto (japonés, hebreo, urdu, amárico), sin otra forma en el banco.
- **Sin link exacto en Spotify:** *Magic Time* y *Montevideo*. Se buscaron el 30/12/2026 en el catálogo, en las páginas de Opa y Rada y por sus temas. El botón dice "Buscar en Spotify".
- **Prueba:** `previo/pruebas/mapas-jazz.mjs`, en quince tamaños, con los 29 paneles, el teclado y las marcas.

### Segunda tanda de mapas del jazz (1/1/2027, publicada)

- **Los cuatro:** `john-coltrane` (16 discos), `thelonious-monk` (15), `bill-evans` (13) y `charles-mingus` (14). Los discos, las uniones y las frases son de Yoana, y coinciden con las fichas.
- **Blue Train:** se grabó el 15 de septiembre de 1957 y se editó en enero de 1958 (Wikipedia). La ficha decía 1958. También se corrigió la reseña, que lo ubicaba después del paso de Coltrane por el cuarteto de Monk: tocó ahí de julio a diciembre de 1957.
- **Links de Spotify:** los cuatro discos aparecieron, con los mismos temas y duraciones. Desde Uruguay, *Puttin' It Together* y *The Ultimate Elvin Jones* suenan enteros, *Live at the Lighthouse* en parte (3 de 8 temas) y *Sahara* no suena. El link queda igual, como en los del post-rock que no suenan.
- **Baby López Furst:** nació en 1937 y murió en 2000, según Notorious Jazz; La Nación confirma el año de su muerte. IMDb no se pudo leer.
- **Títulos largos:** van abreviados debajo de la tapa (`corto`) y enteros en el panel. Una palabra muy larga puede llevar un guion optativo ("Pithecan-thropus…"). En celulares de 380 px o menos, la letra de esos títulos es más angosta en todos los mapas.
- **Prueba:** `mapas-jazz.mjs` también controla que ningún título se corte de costado.
- **Undercurrent:** es un dúo y ya están los dos; salió la nota que pedía más músicos y salió de [personal-incompleto.md](personal-incompleto.md).
- **En línea:** `previo/pruebas/publicado-jazz-2.mjs` comprueba los cuatro mapas y los datos corregidos en el sitio publicado.

### Tercera tanda de mapas del jazz (1/1/2027, publicada)

- **Los cuatro:** `duke-ellington` (15 discos), `parker-gillespie`, `las-voces` y `sonny-rollins` (14 cada uno). Los discos, las uniones y las frases son de Yoana, y coinciden con las fichas.
- **Mapas compartidos:** el de Parker y Dizzy se ve en las dos fichas, y el de las voces, en las de Armstrong, Billie Holiday y Ella Fitzgerald. Es un solo archivo con `musicos` (la lista de fichas) en lugar de `musico`. En la portada va una vez, con su título, y lleva a la primera ficha. La construcción frena si una ficha queda con dos mapas.
- **Rótulos:** van con apellidos, salvo donde hay dos personas con el mismo: Richie Powell (por Bud), y Lawrence y Ray Brown.
- **Títulos abreviados iguales:** los dos cancioneros de Ella dicen "Ella Fitzgerald…", porque la forma corta es siempre el principio del título. El panel los muestra enteros.
- **Jim Hall Live!:** está en Spotify como *Live!* (Verve, 1975), con los mismos cinco temas. Desde Uruguay no suena; el link queda igual.
- **Prueba:** `mapas-jazz.mjs` con `MAPA=ellington,parker,gillespie,armstrong,holiday,fitzgerald,rollins`, de a dos o tres.

### Cuarta tanda de mapas del jazz (1/1/2027, publicada)

- **Los cuatro:** `ornette-coleman`, `wayne-shorter` y `herbie-hancock` (14 discos cada uno) y `art-blakey` (13). Los discos, las uniones y las frases son de Yoana, y coinciden con las fichas.
- **Life Time:** la ficha decía que Tony Williams debutó a los 19 años. Eran 18: nació el 12/12/1945 y grabó el 21 y 24 de agosto de 1964 (Wikipedia). Se corrigió en la ficha del disco y en la suya, se completó la fecha y se sumaron Sam Rivers, Herbie Hancock, Richard Davis, Gary Peacock y Ron Carter, con sus temas. En el mapa de Hancock, los rótulos antes y después nombran a todos los que comparten los dos discos.
- **Rótulos incompletos:** en dos de esta tanda y en diez de mapas anteriores faltaba alguien que toca en los dos discos. Se completaron en la quinta tanda.
- **Sin tocar:** *Life Time* figura editado en 1964, y Wikipedia dice enero de 1965.
- **Bud Powell:** la etapa "Bebop" va de 1949 a 1953, los años en que se grabaron sus cuatro discos (Wikipedia). La oración sobre sus mejores grabaciones, de 1949–51, pasó de la etapa "Hard bop" a esa. El orden no cambió.
- **Estilo:** entre 1000 y 1199 px de ancho, la tapa le deja 2 px más a cada línea. El mapa de Blakey, el primero del jazz con tres discos en todas las líneas, se pasaba 2 px del alto de la pantalla.
- **Prueba:** `mapas-jazz.mjs` con `MAPA=ornette,shorter` y `MAPA=blakey,hancock`. Como mucho dos pruebas de navegador a la vez: con más, la computadora se queda sin memoria y aparecen fallas falsas.
- **En línea:** `previo/pruebas/publicado-jazz-4.mjs` comprueba los cuatro mapas, las fechas, *Life Time* y Bud Powell en el sitio publicado.

### Quinta tanda de mapas del jazz (1/1/2027, publicada)

- **Los cuatro:** `keith-jarrett` (13 discos), `charlie-haden` y `alice-coltrane` (14 cada uno) y `bill-frisell` (15). Los discos, las uniones y las frases son de Yoana, y coinciden con las fichas.
- **Regla de los rótulos** (de Yoana): hasta cuatro músicos en común, van todos; con más, tres "y otros". Está en [modelo-de-datos.md](modelo-de-datos.md), y la construcción la controla en el jazz. Los del post-rock quedaron como estaban.
- **Doce rótulos viejos completados:** siete de Ellington y uno en los de Blakey, Shorter, Miles Davis, Hugo Fattoruso y Rollins. En esta tanda cambió uno, el de *Expression*: los dos discos comparten cinco músicos, y dice "John Coltrane, Alice Coltrane, Sanders y otros".
- **Nombres enteros:** "Alice Coltrane" va entera en todo su mapa, para no confundirla con John. En *Fingers* dice "Hugo, Osvaldo, Thielmann y Amaro", como en el resto del mapa de Fattoruso.
- **Links de Spotify:** aparecieron tres. *Naked City* (26 temas), *Steal Away* (lo confirma MusicBrainz) y *Masada: Alef*, que ahí se llama *MASADA 1* (1994, los mismos once temas). *Turiya Sings* no está: figura solo *Kirtan: Turiya Sings*, de 2021, que es otra versión. Su botón dice "Buscar en Spotify".
- **Músicos completados** (Wikipedia): en *Liberation Music Orchestra*, Perry Robinson, Michael Mantler, Roswell Rudd y Howard Johnson; en *Journey in Satchidananda*, Majid Shabazz. Ninguno tiene ficha. Cambiaron tres rótulos: *The Third World*, *Escalator over the Hill* y *Thembi*. En los mapas de Ornette y John Coltrane no cambió ninguno.
- **"Tulsi"**, en *Universal Consciousness*, queda como está (decisión de Yoana). Puede ser Tulsi Sen Gupta, sin una fuente que lo diga.
- **"Vol. 1" no se separa** en los títulos de los mapas (`tituloDe`, en `scripts/mapas.mjs`).
- **Estilo:** entre 1000 y 1199 px de ancho, en un mapa con rótulos largos la tapa descuenta los 10 px de más que ocupa el título de cada línea. El de Jarrett se pasaba 34 px del alto de la pantalla.
- **Prueba:** `mapas-jazz.mjs` con `MAPA=jarrett`, `haden`, `alice` y `frisell`, de a dos a la vez. `previo/huellas.mjs` compara el sitio con una versión anterior en dos segundos, sin copiar la carpeta.
- **En línea:** `previo/pruebas/publicado-jazz-5.mjs` comprueba los cuatro mapas, los rótulos, los links y las dos fichas en el sitio publicado.

### Sexta tanda de mapas del jazz (1/1/2027, para aprobar)

Es la última de la lista. Está en la rama local `mapas-jazz-6`.

- **Los cuatro:** `geri-allen` (12 discos), `esperanza-spalding` (14), `blue-note` y `ecm` (15 cada uno). Los discos, las uniones y las frases son de Yoana, y coinciden con las fichas.
- **Páginas de los sellos:** `jazz/mapas/blue-note/` y `jazz/mapas/ecm/`, con título, presentación, mapa y fuentes. Son los primeros mapas sin ficha de músico: la construcción frena si les falta la presentación o las fuentes. En la portada van al final de la sección "Mapas", después de los músicos.
- **Sellos comprobados:** los 15 discos de cada mapa son del sello que corresponde. Lo controla `probar:mapas`.
- **Presentación de Blue Note:** Nueva York, 1939, confirmado en Wikipedia. Hubo otro fundador, Max Margulis, que no se nombra.
- **Presentación de ECM:** Múnich, 1969, confirmado por el sello y DownBeat. El espacio y el silencio están en DownBeat; lo nórdico y la música de cámara, en Ted Gioia. "Resonancia" tiene apoyo solo aproximado, y el propio sello dice que no hay un único "sonido ECM".
- **Rótulos:** se completó uno, el de *12 Little Spells*, con Matthew Stevens. Su ficha lo llamaba "Matt Stevens"; es la misma persona.
- **Links de Spotify:** aparecieron *Codona* (los mismos cinco temas), *The Mosaic Project* (catorce) y *The Nurturer* (nueve). *Twenty One* no está: dice "Buscar en Spotify". En *Dança das Cabeças* el botón dice "YouTube", que es adonde lleva.
- **Tapa de *Black Hope*:** sigue sin aparecer. MusicBrainz tiene una sola edición, sin imágenes. Queda la de reemplazo.
- **Títulos acortados:** *Money Jungle*, *Songwrights Apothecary Lab*, *New Standards Vol. 1* y *Back at the Chicken Shack*. Los demás van enteros.
- **Anotado, sin tocar:** la ficha de *Codona* no nombra a Collin Walcott, que toca sitar y tabla; la de *Twenty One* tiene el crédito "Geri Allen Trio", de músico; y *The Nurturer* lista a Kenny Garrett entre los integrantes, sin decir que es invitado. Entran en la revisión de fichas.
- **Prueba:** `mapas-jazz.mjs` con `MAPA=geri-allen`, `esperanza`, `blue-note` y `ecm`, de a dos a la vez, y `paginas-sellos.mjs` para las dos páginas enteras.

### Fechas de grabación (1/1/2027, publicado)

- **El problema:** en 1487 fichas del jazz el año de grabación era el de edición repetido. En el post-rock pasa en 294: el cargador lo copiaba cuando faltaba. Los datos siguen ahí; cambió solo lo que se muestra.
- **Jazz:** 1443 fichas pasaron a decir solo "Editado" y 584 siguieron con las dos fechas (1426 y 601 al sumar las de la cuarta tanda). De esas, 41 tienen el mismo año en las dos y quedan por estar verificadas con dos fuentes, aunque las fuentes no siempre hablan de la fecha.
- **Post-rock:** ya se ocultaba, pero también cuando los años eran distintos. Ahora *Aurora*, *Key* y *My Heart Has a Wish That You Would Not Go* muestran las dos: 176 fichas con las dos y 294 con una.
- **Corregidas con fuente:** *Money Jungle* (17/9/1962), *Duke Ellington & John Coltrane* (26/9/1962) y *The Amazing Bud Powell, Vol. 1* (8/8/1949 y 1/5/1951).
- **Completadas con fuente (cuarta tanda):** *Aura*, *Bags' Groove*, *Extensions*, *Search for the New Land*, *You Must Believe in Spring*, *Montreux Jazz Festival* (Elis Regina), *Power of Three*, *Sunrise* (Kikuchi), *It Might as Well Be Spring*, *Djangology*, *Blue Notes for Mongezi*, *Workin'*, *A Study in Frustration*, *Piano Starts Here* y *Dancing in Your Head*. También *The Amazing Bud Powell, Vol. 2*, por la etapa de Powell, y *Life Time*.
- **Sin confirmar, quedan como estaban:** *Benny Goodman Sextet* (1939–41), *Goin' to Minton's* (1946–47), *Hocus Pocus* (1927–36) y *Spinnin' the Webb* (1929–39; MusicBrainz solo fecha temas de 1935 a 1938).
- **La fuente no coincide con el comentario, quedan como estaban:**
  - *Milt Jackson and the Thelonious Monk Quintet*: el comentario dice que tocó con Monk en 1948 y 1952. Según Wikipedia, las sesiones con Monk son de 1948 y 1951, y la de 1952 es sin él.
  - *The Fabulous Fats Navarro, Vol. 2*: el comentario dice 1947 a 1949; Wikipedia, 1948 y 1949.
  - *The Beginning and the End*: el comentario dice que la última grabación es de la noche anterior a la muerte de Clifford Brown, en 1956. Su biógrafo Nick Catalano cree que puede ser del 31 de mayo de 1955.
- **De paso, sin tocar:** *Extensions* figura editado en 1972, y Wikipedia dice enero de 1973. *Charles Mingus and the Newport Rebels* se grabó en noviembre de 1960, pero el comentario nombra ese año por el festival.
- **De paso:** en los mapas de Slint y Talk Talk, *Systems/Layers* y *///Codename…* perdían el final en el celular. Ahora un título puede bajar de renglón después de una barra.
- **Prueba:** `probar:sitio` comprueba la regla ficha por ficha, en los dos géneros.

### Mapas siguientes

**Con la sexta tanda quedan hechos todos los mapas de la lista** (los cuatro últimos, para aprobar).

1. **Después de los mapas** (pedido de Yoana, 1/1/2027; no empezar sin su pedido): Revisar las fichas del jazz con músicos de menos: pasó en *Life Time*, *Liberation Music Orchestra*, *Journey in Satchidananda* y *Codona*. Comparar en forma automática con la fuente citada y pasar la lista antes de corregir.
2. **Sigur Rós no lleva mapa:** más adelante, un camino corto de cuatro discos en su ficha.

### Mapas siguientes del jazz

La lista completa, toda hecha. También está el de Miles Davis, que fue el primero.

1. **De dónde viene:** Duke Ellington; Charlie Parker y Dizzy Gillespie (un solo mapa); las voces (Louis Armstrong, Billie Holiday y Ella Fitzgerald).
2. **Los modernos:** Thelonious Monk, Sonny Rollins, John Coltrane, Charles Mingus, Bill Evans y Ornette Coleman.
3. **Los que conectan todo:** Wayne Shorter, Art Blakey, Herbie Hancock, Keith Jarrett y Charlie Haden.
4. **Ellas y la guitarra:** Alice Coltrane, Geri Allen, Esperanza Spalding y Bill Frisell.
5. **De este lado:** Bebo Valdés y Hugo Fattoruso.
6. **Sellos:** Blue Note y ECM.

### Cambios del 17/11/2026

- **Cuenta con Google (etapa 1):** entrar con Google desde "Mis marcas" y sincronizar las marcas entre dispositivos (Supabase, São Paulo). Detalle en [modelo-de-datos.md](modelo-de-datos.md). Se probó con 26 pruebas con un Supabase simulado (ingreso, renovación de la sesión, primera combinación, borrados de cada lado, notas, salir y sin conexión), que no quedaron guardadas, y el 21/11 contra el Supabase real (ver "Cuenta y respaldos").
- **Europa occidental:** región nueva con 63 discos (los 59 que no tenían región y los 4 de Django Reinhardt) y 17 músicos. Django estaba por error en Estados Unidos y pasó acá. Falta su escena actual.
- **Personal:** 16 discos de importancia alta completados con el buscador de Wikipedia; se descartaron tres páginas que eran de otro disco. Quedan 416 incompletos (144 de importancia alta).

### Cambios del 15/11/2026 (segunda tanda)

- **Spotify a mano:** *Forest Flower*, *Progress* y *Jealousy* (en Spotify salen juntos), *Songs: The Art of the Trio Vol. 3* y *Black Byrd* (en Spotify figura como *Blackbyrd*). Tres temas sueltos se enlazan dentro de una recopilación oficial, y la ficha lo aclara (campo `dentroDe`): *Perdido* (la toma de 1942, en *Never No Lament*), *Strange Fruit* (la grabación de Commodore, en *The Complete Commodore/Decca Masters*) y *Muskrat Ramble* (en *The Hot Fives, Volume I*).
- **YouTube:** 17 discos de importancia alta que no están en Spotify van a su álbum en YouTube Music, es decir, al canal "Topic" que arma el sello. Se buscaron con el buscador de álbumes de YouTube Music y se verificaron con oEmbed. El botón dice "YouTube" (estado `fuera`, `via: "youtube-music"`). Los de importancia media y baja siguen con la búsqueda de Spotify.
- **Músicos sin etapas:** Juan Tizol (Swing, disco clave *Caravan*), Jon Christensen (ECM, *Afric Pepperbird*) y Gilles Peterson (Acid jazz, *Positivity* de Incognito, editado por su sello) tienen ahora su etapa. Popo Romano pasó a Jazz rioplatense. Buddy Bolden (no dejó grabaciones) y Popo Romano (sin discos en el banco) siguen sin disco clave.
- **Escena actual:** con actividad de 2025-2026, Juan Pablo Chapital (Electric Miles en el Festival de Jazz de Montevideo, diciembre de 2025), Gonzalo Levin (homenaje a Coltrane en el 19.° Festival, 2 de diciembre de 2026), Andrés Hayes (Bebop Club, enero de 2026) y Seun Kuti (Coachella y gira europea, 2025). Samuel Yirga y Louiz Banks salieron de la escena actual por no tener nada documentado de los últimos dos años; siguen en la lista de su región.
- **Regiones de los discos:** 120 discos recibieron región, 78 por la de su líder y 42 a mano. GoGo Penguin, Matthew Halsall, Andy Sheppard, Shabaka Hutchings, Allan Holdsworth y Kenny Wheeler se sumaron a Reino Unido. Quedan 59 sin región porque son de países que el banco no tiene como región: Francia, Alemania, Italia, Austria, Suiza, España, Bélgica y Países Bajos.

### Revisión general del 15/11/2026

- Links internos: 57.067 en 2055 páginas, ninguno roto, ninguna ancla rota.
- Ids: ningún id publicado huérfano; los 8 renombres apuntan a fichas que existen.
- Textos de prueba o carteles provisorios visibles: ninguno.
- Celular (360 px) y modo oscuro en 18 páginas principales: sin desplazamiento horizontal ni errores.
- *Bolsa de naylon en la rama de un árbol* mostraba "Músicos" con la lista vacía: ahora la sección se oculta si no hay personal.
- El mapa de Regiones se probó y se descartó: Regiones sigue siendo una lista.

### Cambios del 10/11/2026

- **Personal:** se completó con los créditos de MusicBrainz (808 discos) y la sección de personal de Wikipedia (189). Las coincidencias de MusicBrainz con un año que no cuadra se aceptaron solo si eran un álbum común con el líder en la lista; se descartaron 41.
- **Recopilaciones:** 39 discos, cada uno con el rango de años que abarca y, cuando se sabe, dónde salieron primero las grabaciones (campo `recopilacion`).
- **Jazz rioplatense y Río de la Plata:** la época es el estilo (jazz con candombe, tango o folclore) y la región es el lugar (todo el jazz de Uruguay y la Argentina). 38 discos sin esas raíces pasaron a otras épocas y siguen en la región. La escena actual va solo en la región y se armó con premios Gardel 2023-2026, Graffiti 2025, el Festival de Punta del Este 2025-2026, el del Sodre y Jazz a la Calle.
- **Mujeres:** 20 fichas nuevas, de Lil Hardin Armstrong a Brandee Younger, y Roxana Amed y Ligia Piro en el Río de la Plata.
- **Carteles provisorios:** no queda ninguno visible. Los datos de borrador siguen en los JSON.

## Decisiones de diseño

- **Dirección visual:** tapas y contratapas de un sello de jazz. Base crema y negro, rojo de acento, grano de impresión suave y mucho espacio vacío. Se muestran las portadas reales de los discos, del Cover Art Archive; si no hay, una tapa tipográfica con el color de la época. Sin fotos sueltas de músicos ni logos reales de sellos.
- **Tipografías:** League Gothic para títulos y Archivo, de ancho variable, para el resto. Las dos son libres.
- **Color por época:** un color plano por época (azul profundo, naranja, violeta, rojo, verde oscuro y mostaza), con contraste comprobado en modo claro y oscuro. El nombre de la época va siempre escrito junto al color, nunca solo el color.
- **Portada del género:** "Jazz" y "El camino del jazz", con las épocas como tapas de disco agrupadas por década de inicio; las que conviven quedan una al lado de la otra.
- **Post-rock, en negro y violeta** (29/12/2026, sobre la muestra aprobada por Yoana; reemplaza los diez colores y el azul):
  - **Título de la portada:** degradé en blanco y negro, como niebla, sin violeta.
  - **Portada:** título con la frase y la presentación al lado, y tres grupos con el mismo formato y peso: Por sonido (10 tapas), Por etapa (5) y Por escena (5). Después va "Mapas", solo con nombres. Cinco por fila en compu, tres en tablet y dos en el celular; si el grupo es impar, la última ocupa el renglón entero. Toda la tapa es un link.
  - **Color:** las tapas son negras y su texto, blanco. Hay dos violetas y no se mezclan. **Los dibujos** llevan el tono propio de cada sonido, etapa y escena, de profundo (`#7a45f0`) a lavanda (`#c2a5fc`) a medida que avanza cada grupo; no se anota en las fichas, se calcula con el orden y las `tintas` de `genero.json`. **Lo que se lee** (números de sección, nombres de sonido, links, subrayados, franjas) va en el `acento`: `#3f2190` en la versión clara y `#a58be8` en la oscura. Lo que tiene fondo violeta, como las etiquetas de año, es siempre `#3f2190` con letra blanca. Nunca un violeta claro con letra negra.
  - **Dibujos:** uno fijo por sonido; en las etapas, barras con los discos por año y los años de la etapa encendidos; en las escenas, un mapa con un punto por ciudad, más grande donde hay más bandas. Barras y puntos se calculan al construir (`scripts/dibujos.mjs`). Van en la tapa, de fondo en la cabecera de cada página y, chico, junto al sonido en la ficha de la banda. Los lectores de pantalla los saltean.
  - **Cabecera de sonidos, etapas y escenas:** negra, de lado a lado, con el dibujo de fondo y encima, en blanco, datos, nombre, frase y "Sonido estudiado" (blanco lleno cuando está marcado). El dibujo se desvanece hacia la izquierda; hasta 800 px va arriba y el texto abajo, sin pisarse. Ondas y barras se estiran; los mapas, los puntos de Deshielo y el círculo de Madrugada no se deforman. En los sonidos el tono es algo más profundo que en la tapa (`tintasCabecera`).
  - **Mapas:** siluetas ya dibujadas en `mapas-escenas.json`, una simple para la tapa y otra con más detalle para la cabecera, sacadas de `world-atlas` y `us-atlas`. Se regeneran con `.avance/post-rock/mapas/generar.mjs`. Las fuentes están citadas en "Sobre este banco".
  - **Letra de reserva:** mientras no llega League Gothic se usa una letra del sistema achicada a su mismo ancho, así los títulos no se salen ni saltan.
  - Los estilos propios están en `sitio/post-rock.css`, que el jazz no carga.
- **Tu camino:** una línea de metro con las 18 épocas desde el principio, en gris. Cada parada se colorea a medias al marcar algo de esa época y se llena con ✓ al marcarla como estudiada. Debajo de cada parada van los años, un contador ("3 de 12") y la fecha de estudio. Abajo, la próxima parada sugerida y un selector para elegir otra.
- **Página de cada época:** un afiche con los años grandes, hitos sobre una línea y bloques numerados. El botón "Época estudiada" está arriba y al final, y no hace falta marcar todos los discos.
- **Ficha de disco:** contratapa de LP con catálogo, sello, año, ESTUDIO o EN VIVO, músicos con instrumento y temas. "Redescubrimiento" va como sticker rojo.
- **Fuentes discretas:** en el texto, como mucho un número gris; al pie, "Fuentes (n)" plegado. Página "Sobre este banco" con el criterio y todas las fuentes.
- **Tema:** claro (crema) por defecto, oscuro opcional con un botón que se recuerda en el navegador.
- **"Para ver y escuchar":** solo en las fichas con relevancia histórica que tienen películas, documentales o videos. Tiene tres grupos: podcasts, entrevistas y conciertos en YouTube, y películas y documentales. La página "Audiovisual" junta todo y se filtra por tipo.

## Criterios de contenido

- **Volumen antes que verificación.** Un disco o un músico entra con una fuente. Si le falta la segunda, queda con `verificacion: "sin-verificar"` en los datos y no se nota en el sitio. Esto reemplaza la regla de dos fuentes obligatorias de [criterios-editoriales.md](criterios-editoriales.md), que sigue valiendo para el resto: orden de las fuentes, cómo se declara el acceso y redescubrimientos.
- **Nada inventado.** Ante la duda, un dato se saca o se suaviza. Las fechas y los créditos se cotejan con MusicBrainz, Discogs y Wikipedia, y los desacuerdos se muestran en la ficha.
- **Textos propios.** No se copian de Gioia ni de otras fuentes.
- **Reseñas de disco de dos o tres frases:** cómo suena, qué tiene de particular y por qué está en el banco.
- **Qué es jazz.** El rock y la canción quedan afuera aunque sean rioplatenses: salieron Jaime Roos y Los Shakers, y El Kinto no entra. El jazz vocal no es una época sino un filtro por instrumento.
- **Podcasts:** solo episodios con link exacto de Spotify o de YouTube.
- **YouTube:** solo canales oficiales o con permiso, comprobados con el oEmbed de YouTube. Jazz Casual y Jazz Icons no tienen canal oficial: figuran como DVD, sin link.
- **Spotify:** solo links. No se guarda ni se muestra nada más de Spotify.
- **MusicBrainz:** si hay duda entre dos discos, la ficha queda sin id y se anota en sin-musicbrainz.md.

## Los archivos de `fuentes/`

La carpeta está en `.gitignore`: **nada de esto se sube a GitHub ni se publica.**

| Archivo | Qué es | Para qué se usa |
|---|---|---|
| `Historia_del_Jazz_Gioia_Ted.pdf` | *Historia del jazz*, de Ted Gioia (Turner, 2012), copia de Yoana | Cotejar datos, ordenar las épocas y reforzar los textos, citando capítulo y página. No se copia. |
| `gioia.txt` | Texto extraído del PDF | Buscar pasajes para el cotejo. |
| `mi-jazz-spotify.csv` | 1389 discos de jazz de la discoteca de Yoana en Spotify, con link exacto | Los discos que encajan entran al banco con su link resuelto. |
| `mi-jazz-rioplatense.csv` | 35 discos de jazz rioplatense de la discoteca de Yoana, con link exacto | Igual que el anterior. "Los sueños de los otros" figura dos veces; se usa la primera edición. |

## Qué falta

1. **Discos sin id de MusicBrainz:** elegir entre los candidatos de los dudosos en [sin-musicbrainz.md](sin-musicbrainz.md). Cada uno que se aprueba puede sumar portada y temas.
   - 30 discos, casi todos rioplatenses, tienen el año tomado de Spotify porque no aparecen en MusicBrainz, y 24 tienen el personal tomado a mano de los créditos de Spotify. La ficha lo dice; conviene buscarles otra fuente.
2. **Los que no aparecen en Spotify:** 158 (48 de importancia alta, que tampoco están en YouTube Music). Los de importancia media y baja quedan con la búsqueda de Spotify.
3. **Terminar de pulir las reseñas:**
   - Quedan unas 174 con una repetición más leve entre la primera y la segunda frase. Algunas todavía repiten, como *We Three* o *Plenty, Plenty Soul*, y otras están bien.
   - Estas 12 tienen dos frases porque falta un dato particular seguro: *Son dos*, *El jardín de Ordóñez*, *Turista*, *Cajita de música*, *La cocina magnética*, *Gonzalo Levin Octeto*, *Into Forever*, *Characters*, *Everyday, Everynight*, *Ravensburg*, *Downhill from Here* y *Live in Montreux 1987*.
4. **Ampliar los datos sin cotejar con Gioia:** quedan 3 épocas sin cotejar (de 18), y la mayoría de los discos y músicos tiene una sola fuente.
5. **Más datos por disco:** quedan 209 discos con el personal incompleto (73 de importancia alta; la lista está en [personal-incompleto.md](personal-incompleto.md)). El número de catálogo sigue faltando en muchos.
   - Mujeres: siguen sin ninguna Jazz latino, Jazz manouche, Jazz modal y Acid jazz.
   - Buddy Bolden y Popo Romano no tienen disco clave. Europa occidental todavía no tiene escena actual.
   - Popo Romano no tiene discos cargados (MusicBrainz solo registra *Susurro montevideano*, de 2009, sin datos para reseñarlo). *Éthiopiques, Vol. 21* no figura como recopilación porque no se sabe qué años abarca.
6. **Pendientes de contenido opcionales:** más reseñas extensas, más comparaciones si ayudan y nuevas regiones o épocas, por ejemplo spiritual jazz o third stream, que se propusieron pero no se agregaron.
   - **Jazz flamenco:** cargar a Pedro Iturralde, Paco de Lucía (con discos propios), Tete Montoliu, Carles Benavent, Jorge Pardo y Dorantes. Hoy ninguno tiene ficha.
7. **Otros géneros:** la música clásica está prevista en la portada pero sin contenido.
8. **Cuentas con sincronización:** la etapa 1 (entrar con Google y sincronizar) está hecha y probada con una cuenta real. Falta:
   - Después de la prueba del 21/11: borrar el usuario de prueba en Supabase, desactivar el proveedor Email (estaba activo y permitía crear cuentas con contraseña por la API) y sacar `SUPABASE_PRUEBA_EMAIL` y `SUPABASE_PRUEBA_CLAVE` de `.env`.
   - Etapa 2: opción para borrar la cuenta desde el sitio. Por ahora se pide por mail, como dice la página de privacidad. Borrar los datos también de las copias viejas del repositorio de respaldos es un trabajo manual.
   - El ingreso con link por mail queda para más adelante.
9. **Opcional:** sumar las pruebas de Playwright al repositorio y a la publicación, para que el sitio solo se publique si pasan.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run construir` | Valida los datos y genera el sitio en `dist/`. |
| `npm run servir:pages` | Construye y sirve el sitio en local con la misma ruta que GitHub Pages. |
| `npm run auditar` | Lista los avisos que no frenan la construcción, como fuentes faltantes. |
| `npm run musicbrainz -- ids temas portadas aplicar` | Busca en MusicBrainz y en el Cover Art Archive los ids, las listas de temas y las portadas que faltan, y los pasa a las fichas. Cada paso se puede correr solo y retomar. |
| `npm run spotify` | Busca en Spotify los discos sin link exacto. Guarda en las fichas solo el link. |
| `npm run verificar` | Compara cada disco con las fuentes externas (MusicBrainz) y reporta lo que no coincide, sin modificar los datos. |
| `npm run verificar:podcasts` | Comprueba los links de los podcasts. |
| `npm run probar:cuenta` | Prueba la tabla `marcas` y sus reglas contra el Supabase real. Sin usuario de prueba en `.env`, hace solo la primera comprobación. |
| `npm run probar:sincronizar` | Prueba la regla de sincronización con un navegador simulado. |
| `npm run probar:sitio` | Con el sitio ya construido, controla que los archivos propios se pidan con su versión y el orden del buscador. Corre también al publicar, igual que `probar:mapas`: si falla, no se publica. |
| `npm run probar:mapas` | Prueba las reglas de los mapas de conexiones y las tapas. |
| `npm run playlists` | **En pausa: no correr.** Crea o actualiza las playlists del banco en Spotify. |
