// =====================================================================
//  Compositor de Cartas Virtuales · Akinori796
//  Genera canciones originales en el navegador (sin archivos, sin derechos
//  de autor). Cada canción tiene intro, estrofas, estribillo, puente y final
//  (más de 90 segundos) y luego vuelve a empezar con variaciones.
// =====================================================================

// ---------- azar con semilla (la misma carta suena igual) ----------
function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const elegir = (r, a) => a[Math.floor(r() * a.length)];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

const ESCALAS = {
  mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], dorica: [0, 2, 3, 5, 7, 9, 10],
  lidia: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10]
};

// ---------- los 13 estilos (uno por plantilla) ----------
// prog: un grado por compás (0 = I). forma: secciones de la canción.
export const ESTILOS = {
  estelar: { es: 'Viaje Estelar', pt: 'Viagem Estelar', e: '🌌', tonica: 62, escala: 'lidia', bpm: 74, compas: 4, sub: 4,
    prog: { A: [0, 4, 5, 3, 0, 4, 1, 4], B: [3, 4, 2, 5, 3, 4, 0, 0], C: [5, 3, 0, 4, 5, 3, 1, 4] },
    ins: { mel: 'campana', mel2: 'cuerdas', arp: 'cajita', acomp: 'pad', bajo: 'bajo', bat: null }, arp: 'subida', reverb: .5, registro: 74, densidad: .55 },
  girasoles: { es: 'Jardín de Girasoles', pt: 'Jardim de Girassóis', e: '🌻', tonica: 67, escala: 'mayor', bpm: 96, compas: 4, sub: 4,
    prog: { A: [0, 4, 5, 3, 0, 4, 3, 4], B: [3, 0, 4, 5, 3, 0, 1, 4], C: [5, 2, 3, 0, 5, 2, 3, 4] },
    ins: { mel: 'flauta', mel2: 'pizz', arp: 'guitarra', acomp: null, bajo: 'bajo', bat: 'suave' }, arp: 'rasgueo', reverb: .3, registro: 76, densidad: .62 },
  vals: { es: 'Vals de la Rosa', pt: 'Valsa da Rosa', e: '🌹', tonica: 57, escala: 'menor', bpm: 138, compas: 3, sub: 2,
    prog: { A: [0, 3, 6, 2, 5, 3, 4, 4], B: [2, 6, 5, 2, 3, 0, 4, 4], C: [5, 6, 2, 0, 3, 4, 0, 4] },
    ins: { mel: 'piano', mel2: 'cuerdas', arp: 'piano', acomp: 'cuerdas', bajo: 'piano', bat: null }, arp: 'vals', reverb: .45, registro: 72, densidad: .5 },
  fiesta: { es: 'Fiesta de Cumpleaños', pt: 'Festa de Aniversário', e: '🎂', tonica: 65, escala: 'mayor', bpm: 118, compas: 4, sub: 4,
    prog: { A: [0, 3, 4, 0, 0, 3, 4, 4], B: [3, 4, 0, 5, 3, 4, 0, 0], C: [5, 3, 4, 0, 5, 3, 1, 4] },
    ins: { mel: 'marimba', mel2: 'campana', arp: 'pizz', acomp: 'epiano', bajo: 'bajo', bat: 'fiesta' }, arp: 'alberti', reverb: .2, registro: 77, densidad: .72 },
  sorpresa: { es: 'Sorpresa', pt: 'Surpresa', e: '🎁', tonica: 60, escala: 'mayor', bpm: 104, compas: 4, sub: 4,
    prog: { A: [0, 5, 3, 4, 0, 5, 1, 4], B: [3, 4, 2, 5, 1, 4, 0, 0], C: [5, 4, 3, 2, 1, 3, 4, 4] },
    ins: { mel: 'cajita', mel2: 'celesta', arp: 'pizz', acomp: 'cuerdas', bajo: 'pizz', bat: 'suave' }, arp: 'alberti', reverb: .35, registro: 79, densidad: .6 },
  atardecer: { es: 'Atardecer en la Ciudad', pt: 'Pôr do Sol na Cidade', e: '🎈', tonica: 58, escala: 'mayor', bpm: 82, compas: 4, sub: 4, swing: .14,
    prog: { A: [1, 4, 0, 5, 1, 4, 0, 0], B: [3, 2, 1, 4, 3, 2, 5, 4], C: [5, 1, 4, 0, 5, 1, 4, 4] }, septimas: true,
    ins: { mel: 'epiano', mel2: 'flauta', arp: 'epiano', acomp: 'pad', bajo: 'bajo', bat: 'lofi' }, arp: 'bloque', reverb: .3, registro: 72, densidad: .5 },
  linternas: { es: 'Mil Linternas', pt: 'Mil Lanternas', e: '🏮', tonica: 64, escala: 'mayor', penta: true, bpm: 70, compas: 4, sub: 4,
    prog: { A: [0, 5, 3, 4, 0, 5, 3, 0], B: [5, 3, 0, 4, 5, 3, 1, 4], C: [3, 0, 5, 4, 3, 0, 4, 4] },
    ins: { mel: 'koto', mel2: 'flauta', arp: 'arpa', acomp: 'pad', bajo: 'bajo', bat: null }, arp: 'subida', reverb: .55, registro: 76, densidad: .45 },
  noche: { es: 'Noche Estrellada', pt: 'Noite Estrelada', e: '✨', tonica: 63, escala: 'lidia', bpm: 64, compas: 4, sub: 4,
    prog: { A: [0, 1, 0, 4, 0, 1, 5, 4], B: [5, 3, 1, 4, 5, 3, 0, 0], C: [3, 1, 5, 4, 3, 1, 4, 4] },
    ins: { mel: 'celesta', mel2: 'cuerdas', arp: 'campana', acomp: 'pad', bajo: 'bajo', bat: null }, arp: 'lento', reverb: .6, registro: 79, densidad: .4 },
  papel: { es: 'Había una Vez', pt: 'Era uma Vez', e: '📖', tonica: 62, escala: 'mayor', bpm: 90, compas: 4, sub: 4,
    prog: { A: [0, 4, 5, 2, 3, 0, 3, 4], B: [3, 4, 0, 5, 3, 4, 1, 4], C: [5, 2, 3, 0, 1, 4, 0, 4] },
    ins: { mel: 'celesta', mel2: 'flauta', arp: 'arpa', acomp: 'cuerdas', bajo: 'pizz', bat: null }, arp: 'subida', reverb: .4, registro: 76, densidad: .55 },
  brisa: { es: 'Brisa del Mar', pt: 'Brisa do Mar', e: '🍾', tonica: 57, escala: 'mayor', bpm: 92, compas: 2, sub: 3,
    prog: { A: [0, 3, 0, 4, 0, 3, 4, 0], B: [5, 3, 0, 4, 5, 3, 1, 4], C: [3, 4, 5, 0, 3, 4, 4, 4] },
    ins: { mel: 'flauta', mel2: 'epiano', arp: 'guitarra', acomp: 'pad', bajo: 'bajo', bat: 'olas' }, arp: 'seisocho', reverb: .4, registro: 74, densidad: .55 },
  primavera: { es: 'Primavera', pt: 'Primavera', e: '🌸', tonica: 65, escala: 'mayor', bpm: 100, compas: 4, sub: 4,
    prog: { A: [0, 3, 1, 4, 0, 3, 4, 0], B: [5, 3, 4, 0, 5, 3, 1, 4], C: [3, 2, 5, 1, 3, 2, 4, 4] },
    ins: { mel: 'flauta', mel2: 'celesta', arp: 'arpa', acomp: 'cuerdas', bajo: 'pizz', bat: 'suave' }, arp: 'alberti', reverb: .4, registro: 77, densidad: .6 },
  arcade: { es: 'Nivel 1 (8-bit)', pt: 'Fase 1 (8-bit)', e: '🕹️', tonica: 60, escala: 'mayor', bpm: 138, compas: 4, sub: 4,
    prog: { A: [0, 5, 3, 4, 0, 5, 3, 4], B: [5, 3, 0, 4, 5, 3, 1, 4], C: [3, 4, 2, 5, 3, 4, 4, 4] },
    ins: { mel: 'chip', mel2: 'chip2', arp: 'chip2', acomp: null, bajo: 'chipbajo', bat: 'chip' }, arp: 'chiparp', reverb: .12, registro: 76, densidad: .8 },
  cuento: { es: 'Cuento Mágico', pt: 'Conto Mágico', e: '📚', tonica: 63, escala: 'mayor', bpm: 108, compas: 3, sub: 2,
    prog: { A: [0, 4, 5, 3, 0, 1, 4, 4], B: [3, 0, 4, 5, 3, 0, 4, 0], C: [5, 3, 1, 4, 5, 3, 4, 4] },
    ins: { mel: 'cajita', mel2: 'cuerdas', arp: 'celesta', acomp: 'cuerdas', bajo: 'pizz', bat: null }, arp: 'vals', reverb: .45, registro: 77, densidad: .55 }
};

const FORMA = [['I', 4], ['A', 8], ['B', 8], ['A', 8], ['C', 8], ['B', 8], ['A', 8], ['O', 4]];

// ---------- instrumentos sintetizados ----------
function crearInstrumentos(ac, salida) {
  const ruidoBuf = (() => { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  function env(g, t, a, pico, decae, sostener, fin) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pico, t + a);
    if (sostener != null) { g.gain.setTargetAtTime(pico * sostener, t + a, decae / 3); g.gain.setTargetAtTime(0.0001, fin, .12); }
    else g.gain.exponentialRampToValueAtTime(0.0001, t + a + decae);
  }
  function osc(tipo, f, t, fin, destino, detune = 0) {
    const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    o.connect(destino); o.start(t); o.stop(fin + .05); return o;
  }
  function filtro(tipo, f, q = .7) { const b = ac.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; }
  function suma(t, dur, parciales, decae, vol, destino, lp = 5000, ataque = .004) {
    const g = ac.createGain(); const fl = filtro('lowpass', lp); g.connect(fl); fl.connect(destino);
    env(g, t, ataque, vol, decae, null);
    parciales.forEach(([f, a, dec]) => {
      const gg = ac.createGain(); gg.gain.setValueAtTime(a, t); if (dec) gg.gain.exponentialRampToValueAtTime(.0001, t + dec);
      gg.connect(g); osc('sine', f, t, t + decae + .1, gg);
    });
  }
  const I = {
    piano(m, t, dur, v, d) { const f = hz(m); const dec = Math.max(.8, 3.2 - (m - 48) * .04); suma(t, dur, [[f, 1], [f * 2.001, .45, dec * .6], [f * 3.003, .22, dec * .35], [f * 4.01, .12, .4], [f * 5.02, .05, .25]], dec, .22 * v, d, 3800); },
    epiano(m, t, dur, v, d) {
      const f = hz(m), fin = t + Math.max(dur, .3) + 1.2;
      const g = ac.createGain(); g.connect(d); env(g, t, .006, .2 * v, 1.4, null);
      const mod = ac.createOscillator(), mg = ac.createGain(); mod.frequency.value = f; mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + .6);
      mod.connect(mg); const c = osc('sine', f, t, fin, g); mg.connect(c.frequency); mod.start(t); mod.stop(fin);
      const g2 = ac.createGain(); g2.gain.value = .25; g2.connect(g); osc('sine', f * 2, t, fin, g2);
    },
    cajita(m, t, dur, v, d) { const f = hz(m); suma(t, dur, [[f, 1], [f * 2.76, .35, .5], [f * 5.4, .14, .18], [f * 8.9, .06, .08]], 1.6, .2 * v, d, 7000, .002); },
    celesta(m, t, dur, v, d) { const f = hz(m); suma(t, dur, [[f, 1], [f * 2, .3, .6], [f * 4.02, .25, .25], [f * 6.1, .05, .1]], 1.8, .17 * v, d, 6500, .003); },
    campana(m, t, dur, v, d) {
      const f = hz(m), fin = t + 3.2;
      const g = ac.createGain(); g.connect(d); env(g, t, .003, .16 * v, 3, null);
      const mod = ac.createOscillator(), mg = ac.createGain(); mod.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * .02, t + 2.5);
      mod.connect(mg); const c = osc('sine', f, t, fin, g); mg.connect(c.frequency); mod.start(t); mod.stop(fin);
    },
    arpa(m, t, dur, v, d) {
      const f = hz(m), fin = t + 2;
      const g = ac.createGain(), fl = filtro('lowpass', 3500); g.connect(fl); fl.connect(d);
      fl.frequency.setValueAtTime(4200, t); fl.frequency.exponentialRampToValueAtTime(700, t + 1.2);
      env(g, t, .003, .2 * v, 1.8, null);
      osc('triangle', f, t, fin, g); const g2 = ac.createGain(); g2.gain.value = .4; g2.connect(g); osc('sine', f * 2, t, fin, g2);
    },
    guitarra(m, t, dur, v, d) {
      const f = hz(m), fin = t + 1.6;
      const g = ac.createGain(), fl = filtro('lowpass', 2800, 1.2); g.connect(fl); fl.connect(d);
      fl.frequency.setValueAtTime(3200, t); fl.frequency.exponentialRampToValueAtTime(500, t + .8);
      env(g, t, .002, .14 * v, 1.4, null);
      osc('sawtooth', f, t, fin, g, -4); osc('triangle', f, t, fin, g, 4);
    },
    pizz(m, t, dur, v, d) { const f = hz(m); const g = ac.createGain(), fl = filtro('lowpass', 1800); g.connect(fl); fl.connect(d); env(g, t, .003, .22 * v, .35, null); osc('triangle', f, t, t + .45, g); osc('sine', f * 2, t, t + .3, g); },
    marimba(m, t, dur, v, d) { const f = hz(m); suma(t, dur, [[f, 1], [f * 3.93, .32, .12], [f * 9.2, .06, .04]], .75, .26 * v, d, 6000, .002); },
    koto(m, t, dur, v, d) {
      const f = hz(m), fin = t + 1.4;
      const g = ac.createGain(), fl = filtro('lowpass', 3000, 2); g.connect(fl); fl.connect(d);
      env(g, t, .002, .2 * v, 1.2, null);
      const o = osc('triangle', f * 1.012, t, fin, g); o.frequency.exponentialRampToValueAtTime(f, t + .08);
      const g2 = ac.createGain(); g2.gain.value = .3; g2.connect(g); osc('sawtooth', f, t, t + .4, g2);
    },
    flauta(m, t, dur, v, d) {
      const f = hz(m), fin = t + dur + .25;
      const g = ac.createGain(), fl = filtro('lowpass', 2600); g.connect(fl); fl.connect(d);
      env(g, t, .07, .17 * v, .3, .8, t + dur);
      const o = osc('sine', f, t, fin, g); const o2 = ac.createGain(); o2.gain.value = .12; o2.connect(g); osc('triangle', f * 2, t, fin, o2);
      if (dur > .35) { const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .006, t + .35); lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(fin); }
      const n = ac.createBufferSource(); n.buffer = ruidoBuf; const nf = filtro('bandpass', f * 2, 2); const ng = ac.createGain(); ng.gain.setValueAtTime(.025 * v, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .15);
      n.connect(nf); nf.connect(ng); ng.connect(d); n.start(t, Math.random() * .5); n.stop(t + .2);
    },
    cuerdas(m, t, dur, v, d) {
      const f = hz(m), fin = t + dur + .7;
      const g = ac.createGain(), fl = filtro('lowpass', 1900); g.connect(fl); fl.connect(d);
      env(g, t, .28, .07 * v, .5, .85, t + dur);
      osc('sawtooth', f, t, fin, g, -7); osc('sawtooth', f, t, fin, g, 7);
    },
    pad(m, t, dur, v, d) {
      const f = hz(m), fin = t + dur + 2;
      const g = ac.createGain(), fl = filtro('lowpass', 900); g.connect(fl); fl.connect(d);
      env(g, t, 1.1, .045 * v, 1, .9, t + dur);
      osc('sawtooth', f, t, fin, g, -9); osc('sawtooth', f, t, fin, g, 9); osc('triangle', f * .5, t, fin, g);
    },
    bajo(m, t, dur, v, d) {
      const f = hz(m), fin = t + dur + .3;
      const g = ac.createGain(), fl = filtro('lowpass', 420); g.connect(fl); fl.connect(d);
      env(g, t, .01, .38 * v, .4, .6, t + dur);
      osc('sine', f, t, fin, g); const g2 = ac.createGain(); g2.gain.value = .35; g2.connect(g); osc('triangle', f, t, fin, g2);
    },
    chip(m, t, dur, v, d) { const f = hz(m); const g = ac.createGain(); g.connect(d); env(g, t, .002, .07 * v, .08, .7, t + dur * .92); osc('square', f, t, t + dur + .2, g); },
    chip2(m, t, dur, v, d) { const f = hz(m); const g = ac.createGain(); g.connect(d); env(g, t, .002, .05 * v, .05, .4, t + dur * .8); const o = osc('square', f, t, t + dur + .2, g); o.detune.value = 8; },
    chipbajo(m, t, dur, v, d) { const f = hz(m); const g = ac.createGain(); g.connect(d); env(g, t, .002, .28 * v, .1, .8, t + dur * .9); osc('triangle', f, t, t + dur + .2, g); }
  };
  // percusión
  const P = {
    bombo(t, v, d) { const g = ac.createGain(); g.connect(d); g.gain.setValueAtTime(.55 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35); const o = ac.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .25); o.connect(g); o.start(t); o.stop(t + .4); },
    caja(t, v, d) { const n = ac.createBufferSource(); n.buffer = ruidoBuf; const f = filtro('bandpass', 1800, .8), g = ac.createGain(); g.gain.setValueAtTime(.22 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .18); n.connect(f); f.connect(g); g.connect(d); n.start(t, Math.random() * .5); n.stop(t + .2); },
    palma(t, v, d) { [0, .012, .024].forEach(o => P.caja(t + o, v * .6, d)); },
    platillo(t, v, d, largo = .05) { const n = ac.createBufferSource(); n.buffer = ruidoBuf; const f = filtro('highpass', 7000), g = ac.createGain(); g.gain.setValueAtTime(.09 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + largo); n.connect(f); f.connect(g); g.connect(d); n.start(t, Math.random() * .5); n.stop(t + largo + .02); },
    shaker(t, v, d) { const n = ac.createBufferSource(); n.buffer = ruidoBuf; const f = filtro('bandpass', 6000, 1.2), g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 * v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .09); n.connect(f); f.connect(g); g.connect(d); n.start(t, Math.random() * .5); n.stop(t + .12); },
    chipbombo(t, v, d) { const g = ac.createGain(); g.connect(d); g.gain.setValueAtTime(.3 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12); const o = ac.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + .1); o.connect(g); o.start(t); o.stop(t + .15); },
    chipcaja(t, v, d) { const n = ac.createBufferSource(); n.buffer = ruidoBuf; const g = ac.createGain(); g.gain.setValueAtTime(.12 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .1); n.connect(g); g.connect(d); n.start(t, Math.random() * .5); n.stop(t + .12); }
  };
  return { I, P };
}

// reverb (respuesta al impulso generada)
function crearReverb(ac, segundos = 2.6) {
  const len = Math.floor(ac.sampleRate * segundos), b = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const cv = ac.createConvolver(); cv.buffer = b; return cv;
}

// ---------- composición ----------
function componer(est, semilla) {
  const r = azar(semilla);
  const escala = ESCALAS[est.escala];
  const pasosCompas = est.compas * est.sub;
  const grado = (g) => { const o = Math.floor(g / 7); const i = ((g % 7) + 7) % 7; return est.tonica + escala[i] + o * 12; }; // grado → midi
  const penta = est.penta ? [0, 1, 2, 4, 5] : null;
  const notaMel = (idx) => { // idx en grados (melodía)
    if (penta) { const o = Math.floor(idx / 5); const i = ((idx % 5) + 5) % 5; return est.tonica + escala[penta[i]] + o * 12; }
    return grado(idx);
  };
  const tamEsc = penta ? 5 : 7;
  const acordeTonos = (deg) => [0, 2, 4].concat(est.septimas ? [6] : []).map(k => deg + k);

  // ritmos posibles para un compás (en pasos)
  const ritmos = est.compas === 3
    ? [[2, 2, 2], [4, 2], [3, 1, 2], [2, 1, 1, 2], [6], [2, 4]]
    : est.compas === 2
      ? [[3, 3], [2, 1, 3], [1, 1, 1, 3], [3, 2, 1], [6], [2, 1, 2, 1]]
      : [[4, 4, 4, 4], [6, 2, 4, 4], [2, 2, 4, 8], [4, 2, 2, 8], [8, 4, 4], [3, 3, 2, 4, 4], [4, 4, 8], [2, 2, 2, 2, 4, 4], [12, 4]];
  const ritmosDensos = ritmos.filter(x => x.length >= 3);
  const ritmosLibres = ritmos.filter(x => x.length <= 3);

  function motivo(dens) {
    const lista = r() < dens ? ritmosDensos : ritmosLibres;
    return [elegir(r, lista), elegir(r, lista)];
  }
  // genera una frase de 8 compases sobre la progresión
  function frase(prog, centro, dens) {
    const m1 = motivo(dens), m2 = motivo(dens);
    const plan = [m1[0], m1[1], m1[0], m1[1], m2[0], m2[1], m1[0], [pasosCompas]];
    const notas = [];
    let actual = centro;
    let contorno = [];
    plan.forEach((ritmo, c) => {
      const tonos = acordeTonos(prog[c] % 7);
      let paso = 0;
      ritmo.forEach((dur, k) => {
        let objetivo;
        const fuerte = paso === 0 || (est.compas === 4 && paso === 8);
        if (c === 7) objetivo = Math.round(centro / tamEsc) * tamEsc; // cadencia en la tónica
        else if ((c === 2 || c === 6) && contorno[k] != null && r() < .7) objetivo = actual + contorno[k]; // repite el contorno del motivo
        else if (fuerte) {
          // tono del acorde más cercano
          let mejor = actual, dist = 99;
          for (let o = -2; o <= 2; o++) tonos.forEach(t => { const cand = (penta ? Math.round(t * 5 / 7) : t) + o * tamEsc; const dd = Math.abs(cand - actual) + (Math.abs(cand - centro) > 5 ? 3 : 0) + r() * 1.5; if (dd < dist) { dist = dd; mejor = cand; } });
          objetivo = mejor;
        } else objetivo = actual + elegir(r, [-2, -1, -1, 1, 1, 2, 0]);
        objetivo = Math.max(centro - 6, Math.min(centro + 7, objetivo));
        if (c === 0) contorno[k] = objetivo - actual;
        actual = objetivo;
        notas.push({ compas: c, paso, dur, idx: actual, vel: fuerte ? 1 : .8 });
        paso += dur;
      });
    });
    return notas;
  }
  const centroBase = Math.round(((est.registro - est.tonica) / 12) * tamEsc);
  const melodias = {
    A: frase(est.prog.A, centroBase, est.densidad),
    B: frase(est.prog.B, centroBase + 2, Math.min(.9, est.densidad + .15)),
    C: frase(est.prog.C, centroBase - 1, est.densidad * .6)
  };
  return { r, grado, notaMel, acordeTonos, melodias, pasosCompas, escala };
}

// ---------- reproductor ----------
export function crearCancion(estiloId, ac, salida, { semilla = 7, offline = false } = {}) {
  const est = ESTILOS[estiloId] || ESTILOS.papel;
  const maestro = ac.createGain(); maestro.gain.value = 0;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
  maestro.connect(comp); comp.connect(salida);
  const seco = ac.createGain(); seco.gain.value = 1; seco.connect(maestro);
  const rev = crearReverb(ac); const mojado = ac.createGain(); mojado.gain.value = est.reverb; rev.connect(mojado); mojado.connect(maestro);
  const bus = ac.createGain(); bus.connect(seco); bus.connect(rev);
  const { I, P } = crearInstrumentos(ac, bus);
  const volIns = (nombre, v) => { const g = ac.createGain(); g.gain.value = v; g.connect(bus); return g; };
  const canal = { mel: volIns('mel', 1), mel2: volIns('mel2', .7), arp: volIns('arp', .55), acomp: volIns('acomp', .8), bajo: volIns('bajo', .9), bat: volIns('bat', .8) };

  let vuelta = 0, c = componer(est, semilla);
  const spb = 60 / est.bpm / est.sub; // segundos por paso
  const durCompas = spb * c.pasosCompas;
  // la forma se alarga hasta durar al menos 1:40
  const forma = FORMA.slice();
  const totalCompases = () => forma.reduce((a, [, n]) => a + n, 0);
  let extra = 0;
  while (totalCompases() * durCompas < 100) { forma.splice(forma.length - 1, 0, extra % 2 ? ['C', 8] : ['B', 8], ['A', 8]); extra++; }
  const duracion = totalCompases() * durCompas;

  // lista de compases de la canción
  const compases = [];
  forma.forEach(([sec, n], si) => { for (let i = 0; i < n; i++) compases.push({ sec, i, si, ultimaA: sec === 'A' && si === forma.length - 2 }); });

  let tiempo = 0, indice = 0, activo = false, timer = null;
  const human = () => (c.r() - .5) * .016;

  function tocarCompas(info, t0) {
    const { sec, i } = info;
    const prog = est.prog[sec === 'I' || sec === 'O' ? 'A' : sec];
    const deg = prog[i % 8];
    const tonos = c.acordeTonos(deg);
    const final = sec === 'O' && i === 3;
    const nivel = sec === 'I' ? .5 : sec === 'O' ? .6 - i * .1 : sec === 'C' ? .75 : 1;

    // pad / acompañamiento sostenido
    if (est.ins.acomp && (sec !== 'I' || i > 0)) {
      const voz = tonos.slice(0, 3).map(g => c.grado(g) - 12);
      voz.forEach(m => I[est.ins.acomp](m, t0, durCompas * (final ? 2 : 1), nivel * .8, canal.acomp));
    }
    // bajo
    if (est.ins.bajo && sec !== 'I') {
      const raiz = c.grado(deg % 7) - 24;
      const golpes = est.compas === 3 ? [0] : est.compas === 2 ? [0, est.sub] : (est.ins.bat === 'lofi' ? [0, 6, 10] : [0, 8]);
      golpes.forEach((p, k) => I[est.ins.bajo](k === 2 ? raiz + 7 : raiz, t0 + p * spb + human(), spb * (est.compas === 3 ? 2 : 3.5), nivel, canal.bajo));
    }
    // arpegio / patrón
    if (est.ins.arp) {
      const base = tonos.map(g => c.grado(g));
      const n = c.pasosCompas;
      let pasos = [];
      switch (est.arp) {
        case 'subida': for (let p = 0; p < n; p += 2) pasos.push([p, base[(p / 2) % base.length] + (Math.floor(p / 2 / base.length) % 2) * 12, 2]); break;
        case 'lento': for (let p = 0; p < n; p += 4) pasos.push([p, base[(p / 4) % base.length] + 12, 6]); break;
        case 'alberti': { const o = [0, 2, 1, 2]; for (let p = 0; p < n; p += 2) pasos.push([p, base[o[(p / 2) % 4]], 2]); break; }
        case 'vals': for (let b = 1; b < est.compas; b++) base.forEach((m, k) => pasos.push([b * est.sub + k * .04, m, est.sub * .8])); pasos.push([0, base[0] - 12, est.sub]); break;
        case 'rasgueo': [0, 6, 8, 12].forEach(p => base.concat(base[0] + 12).forEach((m, k) => pasos.push([p + k * .06, m - 12, 3]))); break;
        case 'seisocho': for (let p = 0; p < n; p++) pasos.push([p, base[[0, 1, 2, 1, 2, 1][p % 6] % base.length], 1]); break;
        case 'bloque': [0, 6, 10].forEach(p => base.forEach((m, k) => pasos.push([p + k * .03, m, 2]))); break;
        case 'chiparp': for (let p = 0; p < n; p++) pasos.push([p, base[p % base.length] + 12, 1]); break;
      }
      const nivelArp = sec === 'C' ? nivel * .7 : nivel;
      pasos.forEach(([p, m, d]) => {
        const sw = est.swing && Math.floor(p) % 2 === 1 ? est.swing * spb * 2 : 0;
        I[est.ins.arp](m, t0 + p * spb + sw + human(), d * spb, nivelArp * (.75 + c.r() * .25), canal.arp);
      });
    }
    // melodía (no en la intro)
    if (sec === 'A' || sec === 'B' || sec === 'C') {
      const mel = c.melodias[sec].filter(nn => nn.compas === i);
      const ins = sec === 'C' ? est.ins.mel2 : est.ins.mel;
      const repeticion = info.ultimaA; // última A: se dobla con el segundo instrumento
      mel.forEach(nn => {
        const m = c.notaMel(nn.idx) + (repeticion && est.ins.mel !== 'chip' ? 0 : 0);
        const sw = est.swing && nn.paso % 2 === 1 ? est.swing * spb * 2 : 0;
        I[ins](m, t0 + nn.paso * spb + sw + human(), nn.dur * spb * .95, nn.vel * nivel, sec === 'C' ? canal.mel2 : canal.mel);
        if (repeticion && est.ins.mel2 && nn.dur >= est.sub) I[est.ins.mel2](m - 12, t0 + nn.paso * spb, nn.dur * spb, .5 * nivel, canal.mel2);
      });
    }
    // contramelodía en B: notas largas del acorde
    if (sec === 'B' && est.ins.mel2 && est.ins.mel2 !== est.ins.mel) {
      I[est.ins.mel2](c.grado(tonos[1]) + 12, t0, durCompas * .9, .45, canal.mel2);
    }
    // percusión
    const bat = est.ins.bat;
    if (bat && sec !== 'I' && !(sec === 'O' && i > 1) && !(sec === 'C' && i < 4)) {
      const n = c.pasosCompas;
      for (let p = 0; p < n; p++) {
        const t = t0 + p * spb + (est.swing && p % 2 ? est.swing * spb * 2 : 0);
        if (bat === 'suave') { if (p === 0) P.bombo(t, .6, canal.bat); if (p % 2 === 0) P.shaker(t, p % 4 ? .6 : 1, canal.bat); }
        if (bat === 'fiesta') { if (p % 8 === 0) P.bombo(t, 1, canal.bat); if (p % 8 === 4) P.palma(t, .9, canal.bat); if (p % 2 === 0) P.platillo(t, p % 4 ? .5 : .8, canal.bat); }
        if (bat === 'lofi') { if (p === 0 || p === 10) P.bombo(t, .8, canal.bat); if (p === 4 || p === 12) P.caja(t, .55, canal.bat); if (p % 2 === 0) P.platillo(t, .45, canal.bat, .03); }
        if (bat === 'olas') { if (p === 0) P.bombo(t, .45, canal.bat); P.shaker(t, p % 3 ? .45 : .9, canal.bat); }
        if (bat === 'chip') { if (p % 8 === 0) P.chipbombo(t, 1, canal.bat); if (p % 8 === 4) P.chipcaja(t, 1, canal.bat); if (p % 2 === 0) P.platillo(t, .35, canal.bat, .02); }
      }
    }
  }

  function programar() {
    if (!activo) return;
    const hasta = offline ? 1e9 : ac.currentTime + 1.5;
    while (tiempo < hasta) {
      if (offline && vuelta > 0) return;
      const info = compases[indice];
      tocarCompas(info, tiempo);
      tiempo += durCompas;
      indice++;
      if (indice >= compases.length) { // vuelve a empezar con una variación nueva
        indice = 0; vuelta++;
        c = componer(est, semilla + vuelta * 101);
        tiempo += durCompas * .5;
      }
    }
    if (!offline) timer = setTimeout(programar, 300);
  }

  // nivelado: todas las canciones suenan a un volumen parecido
  const NIVEL = { arcade: 1.6, sorpresa: 1.3, papel: 1.3, cuento: 1.3, primavera: 1.15, fiesta: .75, brisa: .7, atardecer: .85 };
  const volumen = .8 * (NIVEL[estiloId] || 1);
  return {
    estilo: est, duracion,
    iniciar() { if (activo) return; activo = true; tiempo = ac.currentTime + .15; maestro.gain.cancelScheduledValues(ac.currentTime); maestro.gain.setValueAtTime(maestro.gain.value, ac.currentTime); maestro.gain.linearRampToValueAtTime(volumen, ac.currentTime + 2.5); programar(); },
    pausar() { maestro.gain.setTargetAtTime(0, ac.currentTime, .15); activo = false; clearTimeout(timer); },
    reanudar() { if (activo) return; activo = true; tiempo = Math.max(tiempo, ac.currentTime + .1); maestro.gain.setTargetAtTime(volumen, ac.currentTime, .4); programar(); },
    parar(fade = .6) { activo = false; clearTimeout(timer); maestro.gain.setTargetAtTime(0, ac.currentTime, fade / 3); setTimeout(() => { try { maestro.disconnect(); } catch (e) { /* nada */ } }, fade * 1000 + 3000); }
  };
}
