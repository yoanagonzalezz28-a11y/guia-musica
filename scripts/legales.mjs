// Página de privacidad. Si cambia qué guarda el sitio o de dónde carga algo, hay que cambiarla.
// No hay términos de uso: los pedía Spotify por mostrar su contenido, y el sitio ya solo tiene links hacia allá.
const CONTACTO = 'bancodemusica31@gmail.com';
const FECHA = '28 de diciembre de 2026';
const contacto = `<a href="mailto:${CONTACTO}">${CONTACTO}</a>`;
const externo = (url, texto) => `<a href="${url}" rel="noopener">${texto}</a>`;

export const PAGINAS_LEGALES = {
  privacidad: {
    titulo: 'Privacidad',
    descripcion: 'Qué datos guarda el Banco de música, dónde, para qué y cómo borrarlos.',
    cuerpo: (a, URL) => `
    <p class="ayuda">Vigente desde el ${FECHA}.</p>
    <p>El Banco de música es un sitio personal, gratuito y sin publicidad. Lo que sigue vale para todos sus géneros. No vende datos, no hace perfiles comerciales y no usa herramientas para medir visitas.</p>
    <h2>Si no entrás con una cuenta</h2>
    <p>Lo que marcás en cualquier género (escuchados, puntajes, notas, épocas y sonidos estudiados) queda solo en tu navegador, en su almacenamiento local. También quedan ahí el modo claro u oscuro, la fecha de tu última exportación y hasta tres copias de respaldo de tus marcas. El sitio no recibe nada de eso.</p>
    <h2>Si entrás con Google</h2>
    <p>Es opcional y sirve para tener las mismas marcas en todos tus dispositivos. Se guardan tu mail, los datos básicos de perfil que envía Google (tu nombre y el link a tu foto) y tus marcas con tus notas. Tu contraseña de Google no llega nunca al sitio. En tu navegador queda además la sesión abierta, hasta que toques "Salir".</p>
    <ul>
      <li>Los datos están en ${externo('https://supabase.com/privacy', 'Supabase')}, en un servidor de San Pablo, Brasil. Cada cuenta solo puede leer y cambiar lo suyo.</li>
      <li>Una vez por semana se hace una copia de las marcas en un repositorio privado de GitHub, para poder recuperarlas si algo falla. Se conservan las 12 copias más recientes, y el historial de ese repositorio puede guardar otras más viejas.</li>
      <li>Quien mantiene el sitio puede acceder a esos datos para que funcione, hacer copias o borrarlos cuando se lo pidas. No los comparte con nadie más.</li>
    </ul>
    <h2>Portadas, links y otros servicios</h2>
    <p>Para mostrar algunas cosas, tu navegador se conecta con otros servicios, que reciben datos técnicos como tu dirección IP y el tipo de navegador:</p>
    <ul>
      <li><strong>Internet Archive:</strong> las portadas cargan desde sus servidores, donde está el Cover Art Archive, en el momento en que las ves. El sitio no las copia. ${externo('https://archive.org/about/terms.php', 'Términos y privacidad de Internet Archive')}.</li>
      <li><strong>Google:</strong> entrega las letras del sitio (Google Fonts) y, si lo elegís, el ingreso con tu cuenta. ${externo('https://policies.google.com/privacy', 'Política de privacidad de Google')}.</li>
      <li><strong>GitHub:</strong> aloja las páginas y puede registrar las visitas por seguridad. ${externo('https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement', 'Política de privacidad de GitHub')}.</li>
    </ul>
    <p>Los botones que abren Spotify (discos, músicos, bandas y playlists) o Bandcamp son links: el sitio no carga nada de esos servicios ni les manda datos tuyos. Al abrirlos salís del sitio y vale la ${externo('https://www.spotify.com/legal/privacy-policy/', 'política de privacidad de Spotify')} o la ${externo('https://bandcamp.com/privacy', 'de Bandcamp')}. Lo mismo pasa con los links a YouTube y a otras páginas.</p>
    <h2>Cookies</h2>
    <p>El sitio no pone cookies propias: usa el almacenamiento local del navegador para lo que se explica arriba. Los servicios de terceros pueden poner las suyas y juntar información sobre tu navegación, sobre todo cuando entrás con Google o abrís un link que lleva a otro sitio. Podés bloquear o borrar las cookies y el almacenamiento desde la configuración de tu navegador; si borrás el almacenamiento sin tener cuenta, se pierden tus marcas.</p>
    <h2>Cómo ver, llevarte o borrar tus datos</h2>
    <ul>
      <li>En <a href="${a(URL.marcas())}">Mis marcas</a> podés ver y exportar todo lo que marcaste.</li>
      <li>Para borrar lo que está en tu navegador, borrá los datos de este sitio desde su configuración.</li>
      <li>Para borrar tu cuenta y tus marcas guardadas, incluidas las copias, escribí a ${contacto} desde el mismo mail con el que entrás.</li>
    </ul>
    <h2>Contacto</h2>
    <p>Por cualquier duda o pedido sobre tus datos: ${contacto}.</p>
    <p>Si esta página cambia, se actualiza la fecha de arriba.</p>`,
  },
};
