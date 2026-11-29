// Sonidos generados en el navegador (sin archivos): efectos sutiles y músicas propias
let ctx = null, maestro = null, efectosVol = null, silencio = false;

export function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    maestro = ctx.createGain(); maestro.gain.value = 1; maestro.connect(ctx.destination);
    efectosVol = ctx.createGain(); efectosVol.gain.value = .35; efectosVol.connect(maestro);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function silenciar(v) { silencio = v; if (maestro) maestro.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, .05); }

function tono(frec, dur, { tipo = 'sine', vol = .3, ataque = .005, destino = null, cuando = 0, desliz = 0 } = {}) {
  const c = audio(); if (!c || silencio) return;
  const t = c.currentTime + cuando;
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(frec, t);
  if (desliz) o.frequency.exponentialRampToValueAtTime(Math.max(20, frec * desliz), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(destino || efectosVol);
  o.start(t); o.stop(t + dur + .05);
}
function ruido(dur, { vol = .2, filtro = 1200, cuando = 0, q = 1 } = {}) {
  const c = audio(); if (!c || silencio) return;
  const t = c.currentTime + cuando;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filtro; f.Q.value = q;
  const g = c.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(efectosVol);
  s.start(t);
}

// efectos cortos
export const sonar = {
  pop() { tono(520, .12, { tipo: 'triangle', vol: .35, desliz: 2.2 }); ruido(.06, { vol: .12, filtro: 2500 }); },
  brillo() { [1318, 1760, 2093].forEach((f, i) => tono(f, .35, { vol: .12, cuando: i * .05 })); },
  acierto() { [784, 988, 1175, 1568].forEach((f, i) => tono(f, .25, { tipo: 'triangle', vol: .18, cuando: i * .07 })); },
  error() { tono(220, .25, { tipo: 'square', vol: .08, desliz: .7 }); },
  whoosh() { ruido(.7, { vol: .25, filtro: 700, q: .6 }); },
  romper() { ruido(.35, { vol: .35, filtro: 3000, q: .8 }); tono(180, .3, { tipo: 'triangle', vol: .2, desliz: .5 }); },
  campana() { [1046, 1568, 2093].forEach((f, i) => tono(f, 1.6, { vol: .12 / (i + 1) })); },
  soplo() { ruido(.9, { vol: .3, filtro: 500, q: .4 }); },
  click() { tono(1400, .04, { tipo: 'square', vol: .05 }); },
  moneda() { tono(988, .08, { tipo: 'square', vol: .1 }); tono(1319, .25, { tipo: 'square', vol: .1, cuando: .08 }); },
  fuego() { ruido(.5, { vol: .2, filtro: 400 }); tono(90, .5, { vol: .25, desliz: .5 }); },
  gota() { tono(900, .15, { vol: .2, desliz: .4 }); }
};

// ---------- músicas generadas ----------
// caja musical: melodía original en Do mayor, con eco
const CAJITA = [
  [72, 1], [76, 1], [79, 1], [84, 2], [83, 1], [79, 1], [76, 2], [74, 1], [77, 1], [81, 1], [86, 2], [84, 1], [81, 1], [77, 2],
  [76, 1], [79, 1], [84, 1], [88, 2], [86, 1], [84, 1], [79, 2], [77, 1], [76, 1], [74, 1], [72, 3], [0, 1]
];
const BAJO = [48, 55, 52, 55, 50, 57, 53, 57, 48, 55, 52, 55, 43, 50, 47, 50];
// chiptune alegre, también original
const CHIP = [
  [76, 1], [79, 1], [84, 1], [79, 1], [81, 1], [84, 1], [88, 2], [86, 1], [84, 1], [81, 1], [79, 1], [76, 2], [0, 1], [74, 1],
  [76, 1], [77, 1], [79, 1], [81, 1], [79, 1], [77, 1], [76, 2], [72, 1], [74, 1], [76, 2], [0, 2]
];
const midi = n => 440 * Math.pow(2, (n - 69) / 12);

export class MusicaGenerada {
  constructor(tipo) { this.tipo = tipo; this.sonando = false; this.vol = null; this.timer = null; }
  iniciar() {
    const c = audio(); if (!c || this.sonando) return;
    this.sonando = true;
    this.vol = c.createGain(); this.vol.gain.value = 0; this.vol.connect(maestro);
    this.vol.gain.linearRampToValueAtTime(this.tipo === 'chip' ? .16 : .3, c.currentTime + 3);
    // eco suave
    this.eco = c.createDelay(); this.eco.delayTime.value = this.tipo === 'chip' ? .25 : .38;
    const fb = c.createGain(); fb.gain.value = .32;
    this.eco.connect(fb); fb.connect(this.eco); this.eco.connect(this.vol);
    this.t = c.currentTime + .1; this.i = 0; this.b = 0;
    const programar = () => {
      if (!this.sonando) return;
      while (this.t < c.currentTime + .6) this.siguiente();
      this.timer = setTimeout(programar, 150);
    };
    programar();
  }
  siguiente() {
    const c = ctx, chip = this.tipo === 'chip';
    const seq = chip ? CHIP : CAJITA, paso = chip ? .16 : .3;
    const [n, d] = seq[this.i % seq.length];
    if (n) {
      const g = c.createGain(), o = c.createOscillator();
      o.type = chip ? 'square' : 'sine';
      o.frequency.value = midi(n);
      g.gain.setValueAtTime(0, this.t);
      g.gain.linearRampToValueAtTime(chip ? .25 : .5, this.t + .005);
      g.gain.exponentialRampToValueAtTime(.0001, this.t + (chip ? paso * d * .9 : 1.6));
      o.connect(g); g.connect(this.vol); g.connect(this.eco);
      o.start(this.t); o.stop(this.t + 1.7);
      if (!chip) { // brillo metálico de la caja musical
        const o2 = c.createOscillator(), g2 = c.createGain();
        o2.frequency.value = midi(n) * 4.01; g2.gain.setValueAtTime(.08, this.t); g2.gain.exponentialRampToValueAtTime(.0001, this.t + .4);
        o2.connect(g2); g2.connect(this.vol); o2.start(this.t); o2.stop(this.t + .45);
      }
    }
    // bajo cada 2 pasos
    if (this.i % 2 === 0) {
      const nb = BAJO[this.b++ % BAJO.length] - (chip ? 0 : 12);
      const o = c.createOscillator(), g = c.createGain();
      o.type = chip ? 'triangle' : 'sine'; o.frequency.value = midi(nb);
      g.gain.setValueAtTime(chip ? .3 : .22, this.t); g.gain.exponentialRampToValueAtTime(.0001, this.t + paso * 2);
      o.connect(g); g.connect(this.vol); o.start(this.t); o.stop(this.t + paso * 2 + .05);
    }
    this.t += paso * d; this.i++;
  }
  pausar() { if (this.vol) this.vol.gain.setTargetAtTime(0, ctx.currentTime, .1); }
  reanudar() { if (this.vol) this.vol.gain.setTargetAtTime(this.tipo === 'chip' ? .16 : .3, ctx.currentTime, .3); }
}

// detector de soplido por micrófono (para el pastel)
export async function escucharSoplido(alSoplar, alNivel) {
  const c = audio();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
  const src = c.createMediaStreamSource(stream);
  const an = c.createAnalyser(); an.fftSize = 1024;
  src.connect(an);
  const datos = new Uint8Array(an.frequencyBinCount);
  let activo = true, seguido = 0;
  const leer = () => {
    if (!activo) return;
    an.getByteFrequencyData(datos);
    // soplar = mucha energía en frecuencias bajas-medias
    let s = 0; for (let i = 2; i < 60; i++) s += datos[i];
    const nivel = s / (58 * 255);
    alNivel && alNivel(nivel);
    seguido = nivel > .42 ? seguido + 1 : Math.max(0, seguido - 1);
    if (seguido > 12) { parar(); alSoplar(); return; }
    requestAnimationFrame(leer);
  };
  const parar = () => { activo = false; stream.getTracks().forEach(t => t.stop()); };
  leer();
  return parar;
}
