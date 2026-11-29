// Arranque del visor de cartas
import { Motor } from './motor.js';
import { UI, Musica } from './ui.js';
import { abrirSobre } from './sobre.js';
import { universo } from './universo.js';
import { flores } from './flores.js';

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
  const carta = Carta.completar(datos || { p: 'universo', c: 'amor', l: idiomaNav });
  const ui = new UI(carta.l);
  document.documentElement.lang = carta.l === 'pt' ? 'pt-BR' : 'es';
  document.title = carta.para ? `💌 ${ui.T('Para')} ${carta.para}` : `💌 ${ui.T('Una carta para ti')}`;
  document.querySelector('#carga p').textContent = ui.T('Cargando la magia…');
  ui.progreso(.3);

  if (!hayWebGL()) { ui.error(ui.T('Tu navegador no puede mostrar esta carta en 3D. Prueba con Chrome actualizado.')); return; }

  const vistaPrevia = new URLSearchParams(location.search).has('vista');
  const boton = document.getElementById('btn-musica');
  boton.setAttribute('aria-label', ui.T('Música'));
  const musica = new Musica(carta.a !== 'no' && !vistaPrevia ? `../assets/musica-${carta.a}.mp3` : '', boton);

  if (esEjemplo) {
    const a = document.createElement('a');
    a.className = 'ejemplo'; a.href = '../'; a.target = '_top';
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
  if (carta.p === 'flores') await flores(motor, ui, carta, opciones);
  else await universo(motor, ui, carta, opciones);
}

iniciar().catch(err => {
  console.error(err);
  const p = document.querySelector('#carga p');
  if (p) p.textContent = 'Ups… algo falló al abrir la carta. Recarga la página.';
});
