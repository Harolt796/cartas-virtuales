// 🕹️ Arcade Retro: mini juego pixel art. Atrapa corazones, esquiva bombas, pasa 3 niveles y gana el mensaje
import { THREE, esperar, sonar, rand } from '../kit.js';

const PT = l => l === 'pt';
// sprites en pixeles (cada letra es un color de la paleta)
const SPR = {
  corazon: ['.11.11.', '1222111', '1221111', '1111111', '.11111.', '..111..', '...1...'],
  estrella: ['...3...', '...3...', '3333333', '.33333.', '..333..', '.33.33.', '3.....3'],
  bomba: ['....5..', '...5...', '.444...', '44444..', '44644..', '44444..', '.444...'],
  gato: ['1......1', '11....11', '11111111', '13111131', '11111111', '11122111', '.111111.', '.1.11.1.'],
  roto: ['.11.11.', '1211.11', '1111.11', '111.111', '.11.11.', '..1.1..', '...1...']
};

export default async function arcade(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const L = carta.l;
  // la escena 3D se apaga y se dibuja en un canvas 2D con pixeles grandes
  const vacia = new THREE.Scene(); vacia.background = new THREE.Color('#0f0f1a');
  motor.usarEscena(vacia, new THREE.PerspectiveCamera());
  motor.bloom.enabled = false;

  try {
    const f = new FontFace('Press Start 2P', 'url(https://fonts.gstatic.com/s/pressstart2p/v15/e3t4euO8T-267oIAQAu6jDQyK3nVivM.woff2)');
    document.fonts.add(await Promise.race([f.load(), esperar(2500).then(() => { throw 0; })]));
  } catch (e) { /* usa la fuente de respaldo */ }
  const FUENTE = '"Press Start 2P", monospace';

  const lienzo = document.createElement('canvas');
  Object.assign(lienzo.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', imageRendering: 'pixelated', zIndex: '5', touchAction: 'none', background: '#0f0f1a' });
  document.body.appendChild(lienzo);
  const crt = document.createElement('div');
  Object.assign(crt.style, { position: 'fixed', inset: '0', zIndex: '6', pointerEvents: 'none', background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 1px, transparent 1px 3px)', boxShadow: 'inset 0 0 120px rgba(0,0,0,.65)' });
  document.body.appendChild(crt);
  const g = lienzo.getContext('2d');
  let W = 192, H = 320;
  const ajustar = () => { const a = innerHeight / innerWidth; if (a >= 1) { W = 180; H = Math.round(180 * a); } else { H = 200; W = Math.round(200 / a); } lienzo.width = W; lienzo.height = H; g.imageSmoothingEnabled = false; };
  ajustar(); addEventListener('resize', ajustar);

  const PAL = { 1: tema.a, 2: '#ffffff', 3: '#ffd23f', 4: '#3a3a55', 5: '#ff8a00', 6: '#9aa0c0' };
  function sprite(nombre, x, y, esc = 1, pal = PAL) {
    const s = SPR[nombre];
    for (let j = 0; j < s.length; j++) for (let i = 0; i < s[j].length; i++) {
      const ch = s[j][i]; if (ch === '.') continue;
      g.fillStyle = pal[ch] || '#fff'; g.fillRect(Math.round(x + i * esc), Math.round(y + j * esc), esc, esc);
    }
  }
  function texto(t, x, y, tam = 8, col = '#fff', centro = true) {
    g.font = `${tam}px ${FUENTE}`; g.textAlign = centro ? 'center' : 'left'; g.textBaseline = 'top';
    g.fillStyle = '#000'; g.fillText(t, x + 1, y + 1); g.fillStyle = col; g.fillText(t, x, y);
  }

  // estrellas y ciudad de fondo
  const estrellas = Array.from({ length: 70 }, () => ({ x: rand(0, 400), y: rand(0, 600), v: rand(4, 18) }));
  const edificios = Array.from({ length: 24 }, (_, i) => ({ x: i * 18 - 20, h: rand(20, 70), w: rand(12, 18) }));
  function fondo(dt, t) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0f0f2a'); gr.addColorStop(1, '#2a1240');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    estrellas.forEach(e => { e.y += e.v * dt; if (e.y > H) { e.y = 0; e.x = rand(0, W); } g.fillStyle = e.v > 12 ? '#fff' : '#7a7ab0'; g.fillRect(e.x | 0, e.y | 0, 1, 1); });
    edificios.forEach(b => {
      g.fillStyle = '#1a1030'; g.fillRect(b.x, H - 18 - b.h, b.w, b.h);
      g.fillStyle = '#ffd23f';
      for (let yy = H - 14 - b.h; yy < H - 22; yy += 6) for (let xx = b.x + 2; xx < b.x + b.w - 2; xx += 4) if (((xx * 7 + yy * 3) % 5) < 2) g.fillRect(xx, yy, 2, 2);
    });
    g.fillStyle = '#3a2a5a'; g.fillRect(0, H - 18, W, 18);
    g.fillStyle = '#5a4a8a'; for (let x = (t * 30) % 8 - 8; x < W; x += 8) g.fillRect(x | 0, H - 18, 4, 2);
  }

  // controles: dedo / mouse / flechas
  let objetivoX = null, teclas = 0;
  const mover = e => { objetivoX = e.clientX / innerWidth * W; };
  lienzo.addEventListener('pointerdown', mover); lienzo.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') mover(e); });
  const kd = e => { if (e.key === 'ArrowLeft') teclas = -1; if (e.key === 'ArrowRight') teclas = 1; };
  const ku = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') teclas = 0; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);

  // ---------- bucle de juego ----------
  let estado = 'titulo', nivel = 0, puntos = 0, vidas = 3, items = [], jugador = { x: 90 }, tTexto = 0, chispas = [];
  const META = [8, 10, 12];
  let alTerminarNivel = null, alEmpezar = null;
  const quitar = motor.agregar((dt, t) => {
    fondo(dt, t);
    const py = H - 30;
    if (estado === 'jugando') {
      // jugador
      if (opciones.prueba) { const c = items.filter(i => i.tipo !== 'bomba').sort((a, b) => b.y - a.y)[0]; if (c) objetivoX = c.x; }
      if (teclas) objetivoX = null, jugador.x += teclas * 120 * dt;
      if (objetivoX != null) jugador.x += (objetivoX - 8 - jugador.x) * Math.min(1, dt * 12);
      jugador.x = Math.max(0, Math.min(W - 16, jugador.x));
      // aparecen cosas
      const vel = 38 + nivel * 16;
      if (Math.random() < dt * (1.4 + nivel * .5)) {
        const r = Math.random();
        const tipo = opciones.prueba ? 'corazon' : r < .2 + nivel * .06 ? 'bomba' : r > .93 ? 'estrella' : 'corazon';
        items.push({ tipo, x: rand(6, W - 14), y: -10, v: vel * rand(.8, 1.3), f: rand(0, 6) });
      }
      items.forEach(it => { it.y += it.v * dt; it.x += Math.sin(t * 3 + it.f) * .3; });
      // choques
      items = items.filter(it => {
        if (it.y > py - 4 && it.y < py + 12 && it.x > jugador.x - 6 && it.x < jugador.x + 14) {
          if (it.tipo === 'bomba') { vidas--; sonar.error(); for (let k = 0; k < 14; k++) chispas.push({ x: it.x + 3, y: it.y, vx: rand(-60, 60), vy: rand(-80, -10), c: '#ff8a00', v: .6 }); try { navigator.vibrate && navigator.vibrate(60); } catch (e) { /* nada */ } }
          else { puntos += it.tipo === 'estrella' ? 3 : 1; sonar.moneda(); for (let k = 0; k < 8; k++) chispas.push({ x: it.x + 3, y: it.y, vx: rand(-40, 40), vy: rand(-70, -20), c: it.tipo === 'estrella' ? '#ffd23f' : tema.a, v: .5 }); }
          return false;
        }
        return it.y < H;
      });
      items.forEach(it => sprite(it.tipo, it.x, it.y, 1));
      sprite('gato', jugador.x, py, 2, { 1: '#ffffff', 2: tema.a, 3: '#1a1030' });
      // HUD
      texto(`LV${nivel + 1}`, 4, 4, 8, '#ffd23f', false);
      texto(`${Math.min(puntos, META[nivel])}/${META[nivel]}`, W / 2, 4, 8, '#fff');
      for (let k = 0; k < 3; k++) sprite(k < vidas ? 'corazon' : 'roto', W - 26 + k * 8 - 4, 4, 1, k < vidas ? PAL : { 1: '#55557a', 2: '#77779a' });
      if (vidas <= 0) { estado = 'perdio'; tTexto = 0; sonar.error(); }
      if (puntos >= META[nivel]) { estado = 'nivel'; tTexto = 0; items = []; sonar.acierto(); }
    } else if (estado === 'titulo') {
      tTexto += dt;
      texto('CARTA', W / 2, H * .2, 14, '#ffd23f');
      texto('ARCADE', W / 2, H * .2 + 20, 14, tema.a);
      sprite('corazon', W / 2 - 14, H * .42, 4);
      texto(PT(L) ? 'PEGUE OS CORACOES' : 'ATRAPA CORAZONES', W / 2, H * .62, 6, '#fff');
      texto(PT(L) ? 'DESVIE DAS BOMBAS' : 'ESQUIVA LAS BOMBAS', W / 2, H * .62 + 12, 6, '#ff8a00');
      if (Math.sin(tTexto * 6) > 0) texto(PT(L) ? 'TOQUE PARA JOGAR' : 'TOCA PARA JUGAR', W / 2, H * .8, 7, '#fff');
    } else if (estado === 'nivel' || estado === 'perdio') {
      tTexto += dt;
      const ok = estado === 'nivel';
      texto(ok ? `LEVEL ${nivel + 1}` : 'GAME OVER', W / 2, H * .38, 12, ok ? '#ffd23f' : '#ff4d6d');
      texto(ok ? 'CLEAR!' : (PT(L) ? 'TENTE DE NOVO' : 'OTRA VEZ'), W / 2, H * .38 + 18, ok ? 12 : 7, '#fff');
      if (tTexto > 1.6 && alTerminarNivel) { const f = alTerminarNivel; alTerminarNivel = null; f(ok); }
    } else if (estado === 'gano') {
      tTexto += dt;
      if (Math.random() < .5) chispas.push({ x: rand(0, W), y: -4, vx: rand(-10, 10), vy: rand(30, 70), c: [tema.a, '#ffd23f', '#7cff6b', '#7ce0ff'][Math.floor(rand(0, 4))], v: 4 });
      texto('YOU WIN!', W / 2, H * .18, 14, '#ffd23f');
      const nom = (carta.para || carta.t).toUpperCase().slice(0, 14);
      const tam = Math.max(8, Math.min(16, Math.floor((W - 16) / (nom.length * 1.05))));
      texto(nom, W / 2, H * .3, tam, tema.a);
      sprite('corazon', W / 2 - 14, H * .3 + tam + 10, 4);
      texto(`SCORE ${String(puntos * 100).padStart(5, '0')}`, W / 2, H * .3 + tam + 44, 7, '#fff');
    }
    // chispas
    chispas = chispas.filter(c => { c.v -= dt; c.vy += 120 * dt; c.x += c.vx * dt; c.y += c.vy * dt; g.fillStyle = c.c; g.fillRect(c.x | 0, c.y | 0, 2, 2); return c.v > 0 && c.y < H; });
  });

  // ---------- historia ----------
  ui.puntos(carta.h.length);
  await new Promise(r => {
    if (opciones.prueba) return setTimeout(r, 800);
    const empezar = () => { lienzo.removeEventListener('pointerdown', empezar); removeEventListener('keydown', empezar); r(); };
    lienzo.addEventListener('pointerdown', empezar); addEventListener('keydown', empezar);
  });
  sonar.acierto();
  for (nivel = 0; nivel < 3; nivel++) {
    let pasado = false;
    while (!pasado) {
      puntos = 0; vidas = 3; items = []; estado = 'jugando';
      pasado = await new Promise(r => { alTerminarNivel = r; });
    }
    const msg = carta.h[nivel % carta.h.length];
    estado = 'pausa';
    await ui.mensaje({ etiqueta: `🕹️ LEVEL ${nivel + 1} / 3`, titulo: msg.t, texto: msg.x, estilo: 'abajo', boton: nivel < 2 ? (PT(L) ? 'PRÓXIMA FASE ▶' : 'SIGUIENTE NIVEL ▶') : '🏆' });
    ui.marcarPunto(nivel);
  }
  nivel = 2; estado = 'gano'; tTexto = 0;
  sonar.campana();
  await esperar(2600);
  ui.final({ titulo: carta.t, texto: carta.m, firma: carta.de ? `${carta.o} — ${carta.de}` : carta.o, emoji: '🏆', variante: 'arcade', crearUrl: opciones.crearUrl, alRepetir: opciones.repetir });
}
