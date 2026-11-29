// Utilidades: animaciones (tweens), azar, texturas dibujadas y formas para partículas
import * as THREE from 'three';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const esperar = (ms) => new Promise(r => setTimeout(r, ms));

export const ease = {
  lineal: t => t,
  inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  outQuint: t => 1 - Math.pow(1 - t, 5),
  in: t => t * t * t,
  outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1
};

// ---------- motor de tweens (lo mueve el bucle principal) ----------
const activos = new Set();
export function anim(dur, fn, curva = ease.inOut) {
  return new Promise(resolve => {
    const a = { t0: performance.now(), dur: Math.max(1, dur * 1000), fn, curva, resolve };
    activos.add(a);
    fn(0);
  });
}
export function actualizarTweens(ahora) {
  for (const a of activos) {
    const p = clamp((ahora - a.t0) / a.dur, 0, 1);
    a.fn(a.curva(p), p);
    if (p >= 1) { activos.delete(a); a.resolve(); }
  }
}
// tween de propiedades: tween(obj.position, {x: 1}, 2)
export function tween(obj, hacia, dur, curva = ease.inOut) {
  const desde = {};
  for (const k in hacia) desde[k] = obj[k];
  return anim(dur, t => { for (const k in hacia) obj[k] = lerp(desde[k], hacia[k], t); }, curva);
}
export function tweenVec(v, hacia, dur, curva = ease.inOut) {
  const d = v.clone();
  return anim(dur, t => v.lerpVectors(d, hacia, t), curva);
}

// ---------- texturas ----------
export function texturaBrillo(colorCentro = 'rgba(255,255,255,1)', tam = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = tam;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(tam / 2, tam / 2, 0, tam / 2, tam / 2, tam / 2);
  gr.addColorStop(0, colorCentro);
  gr.addColorStop(0.25, 'rgba(255,255,255,.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, tam, tam);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function texturaNebulosa(color, tam = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = tam;
  const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) {
    const x = tam / 2 + rand(-tam * .22, tam * .22), y = tam / 2 + rand(-tam * .22, tam * .22);
    const r = rand(tam * .18, tam * .42);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color.replace('ALPHA', '0.22'));
    gr.addColorStop(1, color.replace('ALPHA', '0'));
    g.fillStyle = gr; g.fillRect(0, 0, tam, tam);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Divide un texto en líneas que entren en "ancho"
// pone la fuente más grande posible (hasta `tam`) para que el texto entre en `ancho`
export function ajustarFuente(g, texto, ancho, tam, familia, peso = '') {
  let t = tam;
  g.font = `${peso} ${t}px ${familia}`;
  while (t > 14 && g.measureText(String(texto)).width > ancho) { t -= 4; g.font = `${peso} ${t}px ${familia}`; }
  return t;
}

export function partirTexto(g, texto, ancho) {
  const palabras = String(texto).split(/\s+/);
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    const prueba = actual ? actual + ' ' + p : p;
    if (g.measureText(prueba).width > ancho && actual) { lineas.push(actual); actual = p; } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

// ---------- formas para partículas ----------
// Corazón 3D relleno (escala ~1)
export function puntosCorazon(n, escala = 1) {
  // relleno uniforme con la ecuación del corazón: (x²+y²-1)³ - x²y³ <= 0
  const out = new Float32Array(n * 3);
  let i = 0;
  while (i < n) {
    const x = rand(-1.2, 1.2), y = rand(-1.05, 1.3);
    const a = x * x + y * y - 1;
    const f = a * a * a - x * x * y * y * y;
    if (f > 0) continue;
    // más densidad cerca del borde para que se note la forma
    if (f > -0.02 || Math.random() < .55) {
      const prof = Math.min(1, -f * 8);
      out[i * 3] = x / 1.15 * escala;
      out[i * 3 + 1] = (y / 1.15 - .05) * escala;
      out[i * 3 + 2] = (Math.random() - .5) * .45 * escala * prof;
      i++;
    }
  }
  return out;
}

export function puntosEsfera(n, radio = 1, hueca = false) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
    const r = radio * (hueca ? 1 : Math.cbrt(Math.random()));
    const s = Math.sqrt(1 - u * u);
    out[i * 3] = r * s * Math.cos(th); out[i * 3 + 1] = r * u; out[i * 3 + 2] = r * s * Math.sin(th);
  }
  return out;
}

// Galaxia espiral
export function puntosGalaxia(n, radio = 60, brazos = 4) {
  const pos = new Float32Array(n * 3);
  const mezcla = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = Math.pow(Math.random(), 1.6) * radio;
    const brazo = (i % brazos) / brazos * Math.PI * 2;
    const giro = r * 0.09;
    const dispersion = Math.pow(Math.random(), 3) * (Math.random() < .5 ? 1 : -1) * (2 + r * .18);
    const a = brazo + giro;
    pos[i * 3] = Math.cos(a) * r + dispersion * rand(.3, 1);
    pos[i * 3 + 1] = (Math.random() - .5) * (3 - r / radio * 2.2) * rand(.2, 1.4);
    pos[i * 3 + 2] = Math.sin(a) * r + dispersion * rand(.3, 1);
    mezcla[i] = r / radio;
  }
  return { pos, mezcla };
}

// Texto → puntos (muestrea un canvas). Devuelve n puntos centrados, ancho ~ "ancho"
export function puntosTexto(texto, n, ancho = 10, fuente = '700 160px Georgia, serif') {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = fuente;
  const lineas = partirLineas(g, texto, 1400);
  const alto = 190;
  const w = Math.min(1500, Math.max(...lineas.map(l => g.measureText(l).width)) + 40);
  c.width = Math.ceil(w); c.height = alto * lineas.length + 40;
  g.font = fuente;
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lineas.forEach((l, i) => g.fillText(l, c.width / 2, 20 + alto * (i + .5)));
  const data = g.getImageData(0, 0, c.width, c.height).data;
  const llenos = [];
  const paso = 3;
  for (let y = 0; y < c.height; y += paso) for (let x = 0; x < c.width; x += paso) {
    if (data[(y * c.width + x) * 4 + 3] > 128) llenos.push(x, y);
  }
  const out = new Float32Array(n * 3);
  const k = ancho / c.width;
  const cant = llenos.length / 2;
  for (let i = 0; i < n; i++) {
    if (!cant) { out[i * 3] = out[i * 3 + 1] = out[i * 3 + 2] = 0; continue; }
    const j = Math.floor(Math.random() * cant) * 2;
    out[i * 3] = (llenos[j] + rand(-1.5, 1.5) - c.width / 2) * k;
    out[i * 3 + 1] = -(llenos[j + 1] + rand(-1.5, 1.5) - c.height / 2) * k;
    out[i * 3 + 2] = rand(-.12, .12);
  }
  return out;
}
function partirLineas(g, texto, ancho) {
  const l = partirTexto(g, texto, ancho);
  return l.length ? l.slice(0, 3) : [' '];
}

// Calidad según el aparato
export function detectarCalidad() {
  const movil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || Math.min(innerWidth, innerHeight) < 600;
  const nucleos = navigator.hardwareConcurrency || 4;
  const memoria = navigator.deviceMemory || 4;
  let nivel = 2; // 0 bajo, 1 medio, 2 alto
  if (movil) nivel = 1;
  if (nucleos <= 4 && memoria <= 3) nivel = 0;
  return { nivel, movil, dpr: Math.min(devicePixelRatio || 1, [1.25, 1.6, 2][nivel]), bloom: nivel > 0, mult: [0.45, 0.7, 1][nivel] };
}

// ---------- formas para los finales (cada plantilla tiene la suya) ----------
// rellena n puntos dentro de una figura definida en el cuadro [-1,1] (dentro(x,y) → 0 fuera, >0 dentro; borde cerca de 0)
function muestrear(n, escala, dentro, caja = [-1.1, 1.1, -1.1, 1.1]) {
  const out = new Float32Array(n * 3);
  let i = 0, intentos = 0;
  while (i < n && intentos < n * 400) {
    intentos++;
    const x = rand(caja[0], caja[1]), y = rand(caja[2], caja[3]);
    const d = dentro(x, y);
    if (!(d > 0)) continue;
    if (d > .08 && Math.random() < .45) continue; // más densidad en el borde
    out[i * 3] = x * escala; out[i * 3 + 1] = y * escala; out[i * 3 + 2] = (Math.random() - .5) * .35 * escala * Math.min(1, d * 4);
    i++;
  }
  for (; i < n; i++) { out[i * 3] = rand(-1, 1) * escala; out[i * 3 + 1] = rand(-1, 1) * escala; }
  return out;
}
function enPoligono(x, y, pts) {
  let c = false, dmin = 9;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    const dx = xj - xi, dy = yj - yi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy)));
    dmin = Math.min(dmin, Math.hypot(x - xi - t * dx, y - yi - t * dy));
  }
  return c ? dmin : 0;
}
const enRect = (x, y, x0, x1, y0, y1) => (x > x0 && x < x1 && y > y0 && y < y1) ? Math.min(x - x0, x1 - x, y - y0, y1 - y) : 0;
const enCirculo = (x, y, cx, cy, r) => Math.max(0, r - Math.hypot(x - cx, y - cy));
const enLinea = (x, y, x0, y0, x1, y1, g) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))); return Math.max(0, g - Math.hypot(x - x0 - t * dx, y - y0 - t * dy)); };

const ESTRELLA = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : 1; return [Math.cos(a) * r, Math.sin(a) * r - .08]; });
export const FORMAS = {
  corazon: (n, e) => puntosCorazon(n, e),
  estrella: (n, e) => muestrear(n, e, (x, y) => enPoligono(x, y, ESTRELLA)),
  regalo: (n, e) => muestrear(n, e, (x, y) => Math.max(
    enRect(x, y, -.8, .8, -1, .35), enRect(x, y, -.9, .9, .35, .6),
    enCirculo(x, y, -.28, .78, .22) - (enCirculo(x, y, -.28, .78, .1) > 0 ? 1 : 0),
    enCirculo(x, y, .28, .78, .22) - (enCirculo(x, y, .28, .78, .1) > 0 ? 1 : 0))),
  globos: (n, e) => muestrear(n, e, (x, y) => Math.max(
    enCirculo(x, y, -.55, .42, .36), enCirculo(x, y, 0, .62, .4), enCirculo(x, y, .55, .38, .34),
    enLinea(x, y, -.55, .06, 0, -1, .025), enLinea(x, y, 0, .22, 0, -1, .025), enLinea(x, y, .55, .04, 0, -1, .025))),
  pastel: (n, e) => muestrear(n, e, (x, y) => Math.max(
    enRect(x, y, -.9, .9, -1, -.3), enRect(x, y, -.6, .6, -.3, .2),
    enRect(x, y, -.33, -.25, .2, .55), enRect(x, y, -.04, .04, .2, .6), enRect(x, y, .25, .33, .2, .55),
    enCirculo(x, y, -.29, .66, .08), enCirculo(x, y, 0, .72, .09), enCirculo(x, y, .29, .66, .08))),
  libro: (n, e) => muestrear(n, e, (x, y) => {
    const ax = Math.abs(x);
    if (ax > 1 || ax < .04) return 0;
    const c = Math.sin(Math.PI * ax) * .18, abajo = -.62 + c, arriba = .52 + c;
    if (y < abajo || y > arriba) return 0;
    return Math.min(y - abajo, arriba - y, 1 - ax, ax - .04);
  }),
  ola: (n, e) => muestrear(n, e, (x, y) => Math.max(
    enCirculo(x, y, .45, .55, .3),
    ...[-.05, -.45, -.85].map((o, k) => Math.max(0, .09 - Math.abs(y - (o + Math.sin(x * 4 + k) * .12)))))),
  flor: (n, e) => muestrear(n, e, (x, y) => {
    const yy = y - .25, r = Math.hypot(x, yy), a = Math.atan2(yy, x);
    return Math.max(Math.max(0, .72 * Math.abs(Math.cos(2.5 * a)) + .08 - r), enCirculo(x, y, 0, .25, .17), enLinea(x, y, 0, -.4, 0, -1.05, .035), enCirculo(x, y, .2, -.72, .12) * (y < -.6 ? 1 : 0));
  }),
  infinito: (n, e) => muestrear(n, e, (x, y) => {
    let d = 9;
    for (let k = 0; k < 120; k++) { const t = k / 120 * Math.PI * 2, s = 1 + Math.sin(t) ** 2; d = Math.min(d, Math.hypot(x - Math.cos(t) / s, y - Math.sin(t) * Math.cos(t) / s * 1.2)); }
    return Math.max(0, .13 - d);
  })
};

// ---------- texturas pintadas (detalle) ----------
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, g: c.getContext('2d') }; }
function aTextura(c, repetir = 1) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repetir !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetir, repetir); }
  return t;
}
// madera con vetas
export function texturaMadera(claro = '#6b3a22', oscuro = '#2a120a', w = 512, h = 512) {
  const { c, g } = lienzo(w, h);
  g.fillStyle = claro; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const y = Math.random() * h, a = Math.random() * 12 + 4, f = Math.random() * .03 + .01;
    g.strokeStyle = `rgba(${oscuro === '#2a120a' ? '40,16,8' : '0,0,0'},${Math.random() * .25 + .05})`; g.lineWidth = Math.random() * 3 + .5;
    g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * f + i) * a); g.stroke();
  }
  for (let i = 0; i < 6; i++) { // nudos
    const x = Math.random() * w, y = Math.random() * h;
    for (let r = 18; r > 2; r -= 4) { g.strokeStyle = 'rgba(30,10,4,.25)'; g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, Math.PI * 2); g.stroke(); }
  }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,180,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.25)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  return aTextura(c);
}
// venas para pétalos y hojas (blanco con líneas: se multiplica por el color)
export function texturaVenas(hoja = false) {
  const { c, g } = lienzo(256, 256);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  const base = hoja ? 'rgba(20,60,10,' : 'rgba(90,0,20,';
  g.strokeStyle = base + '.55)'; g.lineWidth = hoja ? 4 : 2;
  g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 0); g.stroke();
  for (let i = 0; i < (hoja ? 9 : 14); i++) {
    const y = 250 - i * (hoja ? 26 : 17), s = i % 2 ? 1 : -1;
    g.strokeStyle = base + (hoja ? '.4)' : '.18)'); g.lineWidth = hoja ? 2 : 1;
    [-1, 1].forEach(lado => { g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + lado * 50, y - 20 - s * 4, 128 + lado * 120, y - 60); g.stroke(); });
  }
  // borde un poco más oscuro y textura aterciopelada
  const gr = g.createRadialGradient(128, 200, 40, 128, 140, 170); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, hoja ? 'rgba(0,40,0,.25)' : 'rgba(60,0,10,.35)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1, 1); }
  return aTextura(c);
}
// mantel de encaje redondo
export function texturaEncaje(color = 'rgba(255,240,230,') {
  const { c, g } = lienzo(512, 512);
  g.translate(256, 256);
  for (let r = 250; r > 30; r -= 34) {
    g.strokeStyle = color + '.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    const n = Math.round(r / 7);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillStyle = color + '.5)'; g.beginPath(); g.arc(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14), 6, 0, Math.PI * 2); g.fill(); }
  }
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.strokeStyle = color + '.35)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); g.stroke(); }
  return aTextura(c);
}
// tela / papel con trama fina
export function texturaTela(color = '#ffffff', trama = 'rgba(0,0,0,.06)', w = 256) {
  const { c, g } = lienzo(w, w);
  g.fillStyle = color; g.fillRect(0, 0, w, w);
  g.strokeStyle = trama; g.lineWidth = 1;
  for (let i = 0; i < w; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .04})`; g.fillRect(Math.random() * w, Math.random() * w, 2, 1); }
  return aTextura(c, 2);
}
// sombra suave redonda (para apoyar los objetos en el suelo)
export function texturaSombra() {
  const { c, g } = lienzo(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(.5, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return aTextura(c);
}
