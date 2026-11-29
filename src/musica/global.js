// Versión para el editor (script normal): window.MusicaCartas
import { ESTILOS, crearCancion } from './compositor.js';
let ac = null, actual = null;
window.MusicaCartas = {
  ESTILOS,
  probar(id) {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    this.parar();
    actual = crearCancion(id, ac, ac.destination, { semilla: 7 });
    actual.iniciar();
    return actual.duracion;
  },
  parar() { if (actual) { actual.parar(.4); actual = null; } }
};
