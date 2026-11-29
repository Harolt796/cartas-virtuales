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
