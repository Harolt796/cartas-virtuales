// Arranque del visor de cartas
import { Motor } from './motor.js';
import { UI, Musica } from './ui.js';
import { abrirSobre } from './sobre.js';

// cada plantilla se descarga solo cuando se usa
const PLANTILLAS = {
  universo: () => import('./universo.js').then(m => m.universo),
  flores: () => import('./flores.js').then(m => m.flores),
  rosa: () => import('./plantillas/rosa.js').then(m => m.default),
  pastel: () => import('./plantillas/pastel.js').then(m => m.default),
  regalo: () => import('./plantillas/regalo.js').then(m => m.default),
  globos: () => import('./plantillas/globos.js').then(m => m.default),
  linternas: () => import('./plantillas/linternas.js').then(m => m.default),
  estrellas: () => import('./plantillas/estrellas.js').then(m => m.default),
  libro: () => import('./plantillas/libro.js').then(m => m.default),
  cuento: () => import('./plantillas/cuento.js').then(m => m.default),
  botella: () => import('./plantillas/botella.js').then(m => m.default),
  arbol: () => import('./plantillas/arbol.js').then(m => m.default),
  arcade: () => import('./plantillas/arcade.js').then(m => m.default)
};

function hayWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

async function iniciar() {
  const Carta = window.Carta;
  const datos = await Carta.decodificar(location.hash);
  const esEjemplo = !datos;
  const idiomaNav = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'es';
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');
  const pDemo = PLANTILLAS[demo] ? demo : 'universo';
  const carta = Carta.completar(datos || { p: pDemo, l: idiomaNav, para: idiomaNav === 'pt' ? 'Você' : '' });
  if (!PLANTILLAS[carta.p]) carta.p = 'universo';
  const cargarPlantilla = PLANTILLAS[carta.p]();
  const ui = new UI(carta.l);
  document.documentElement.lang = carta.l === 'pt' ? 'pt-BR' : 'es';
  document.title = carta.para ? `💌 ${ui.T('Para')} ${carta.para}` : `💌 ${ui.T('Una carta para ti')}`;
  document.querySelector('#carga p').textContent = ui.T('Cargando la magia…');
  ui.progreso(.3);

  if (!hayWebGL()) { ui.error(ui.T('Tu navegador no puede mostrar esta carta en 3D. Prueba con Chrome actualizado.')); return; }

  const vistaPrevia = new URLSearchParams(location.search).has('vista');
  const boton = document.getElementById('btn-musica');
  boton.setAttribute('aria-label', ui.T('Música'));
  const fuente = (carta.a === 'universo' || carta.a === 'flores') ? `../assets/musica-${carta.a}.mp3` : carta.a;
  const musica = new Musica(carta.a !== 'no' && !vistaPrevia ? fuente : '', boton);
  // la semilla depende de los nombres: cada carta tiene su propia versión de la canción
  musica.semilla = Array.from((carta.para || '') + (carta.de || '')).reduce((a, ch) => (a * 31 + ch.codePointAt(0)) >>> 0, 7);

  if (esEjemplo && !vistaPrevia) {
    const a = document.createElement('a');
    a.className = 'ejemplo'; a.href = '../' + (demo ? '?p=' + carta.p : ''); a.target = '_top';
    a.textContent = `✨ ${ui.T('Esta es una carta de ejemplo')} · ${ui.T('Crea tu propia carta')}`;
    document.body.appendChild(a);
  }

  ui.progreso(.6);
  const motor = new Motor(document.getElementById('escena'));
  ui.progreso(.85);

  carta._alAbrir = () => musica.iniciar();
  await abrirSobre(motor, ui, carta);

  const opciones = {
    gif: '../assets/baile.gif',
    crearUrl: '../',
    repetir: () => location.reload(),
    prueba: new URLSearchParams(location.search).has('prueba')
  };
  const plantilla = await cargarPlantilla;
  await plantilla(motor, ui, carta, opciones);
}

iniciar().catch(err => {
  console.error(err);
  const p = document.querySelector('#carga p');
  if (p) p.textContent = 'Ups… algo falló al abrir la carta. Recarga la página.';
});
