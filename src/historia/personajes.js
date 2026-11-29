// Personajes con detalle para la historia: cabello, lentes, ropa, expresiones y animaciones
import * as THREE from 'three';
const enPos = (o, x, y, z) => { o.position.set(x, y, z); return o; };
import { anim, ease, rand } from '../ver/util.js';
import { sonar } from '../ver/sonido.js';

const mat = (c, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, extra));

function etiqueta(texto, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  let tam = 58; g.font = `600 ${tam}px Poppins, sans-serif`;
  while (g.measureText(texto).width > 420 && tam > 20) { tam -= 4; g.font = `600 ${tam}px Poppins, sans-serif`; }
  const w = Math.min(500, g.measureText(texto).width + 70);
  g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); if (g.roundRect) g.roundRect((512 - w) / 2, 18, w, 92, 46); else g.rect((512 - w) / 2, 18, w, 92); g.fill();
  g.strokeStyle = color; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#3a1a40'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 256, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(1.25, .31, 1); return s;
}

// globito de emoción sobre la cabeza
function burbuja(emoji) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 58, 50, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(50, 100); g.lineTo(64, 124); g.lineTo(74, 100); g.fill();
  g.font = '62px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 64, 62);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.setScalar(.6); return s;
}

/**
 * opciones: { piel, pelo, ojos, ropa, ropa2, pantalon, zapato, largo (cabello largo), lentes, ancha (sudadera ancha), vestido, canas, alto }
 * Diseño chibi: cabeza grande, cuerpo con silueta cerrada (torno), cabello que encaja con la cabeza.
 */
export function personaje(ctx, nombre, o = {}) {
  const op = Object.assign({ piel: '#f1c7a5', pelo: '#2a1a12', ojos: '#5a3418', ropa: '#5a7aa8', ropa2: '#ffffff', pantalon: '#3a3a52', zapato: '#2a1a20', alto: 1 }, o);
  const g = new THREE.Group();
  const cuerpo = new THREE.Group(); g.add(cuerpo);
  const piel = mat(op.piel, { roughness: .65 });
  const colorPelo = op.canas ? '#b8b0a8' : op.pelo;
  const matPelo = mat(colorPelo, { roughness: .45 });
  const R = .36; // radio de la cabeza
  const torno = (puntos, material, seg = 32) => new THREE.Mesh(new THREE.LatheGeometry(puntos.map(([x, y]) => new THREE.Vector2(x, y)), seg), material);

  // ----- cuerpo -----
  let hombro = .27;
  if (op.vestido) {
    // vestido: corpiño + falda acampanada, una sola pieza cerrada
    cuerpo.add(torno([[0, .22], [.43, .22], [.45, .25], [.36, .42], [.25, .58], [.2, .64], [.23, .76], [.24, .86], [.19, .95], [.09, 1.0], [0, 1.0]], mat(op.ropa, { roughness: .55 })));
    const cinta = new THREE.Mesh(new THREE.TorusGeometry(.205, .025, 8, 28), mat(op.ropa2)); cinta.rotation.x = Math.PI / 2; cinta.position.y = .64; cuerpo.add(cinta);
    const lazo = new THREE.Group(); [-1, 1].forEach(sx => { const l = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), mat(op.ropa2)); l.scale.set(1.3, .8, .6); l.position.x = sx * .06; lazo.add(l); }); lazo.position.set(0, .64, -.2); cuerpo.add(lazo);
    // falda con vuelo (borde ondulado)
    const vuelo = new THREE.Mesh(new THREE.TorusGeometry(.44, .025, 6, 40), mat(op.ropa2)); vuelo.rotation.x = Math.PI / 2; vuelo.position.y = .24; cuerpo.add(vuelo);
    hombro = .22;
  } else if (op.ancha) {
    // sudadera ancha, cerrada, con capucha atrás y bolsillo
    cuerpo.add(torno([[0, .36], [.31, .36], [.33, .4], [.33, .7], [.31, .86], [.24, .95], [.1, 1.0], [0, 1.0]], mat(op.ropa, { roughness: .8 })));
    const capucha = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(new THREE.Color(op.ropa).multiplyScalar(.9), { roughness: .8 })); capucha.rotation.x = -1.9; capucha.position.set(0, .95, -.2); cuerpo.add(capucha);
    const bolsillo = new THREE.Mesh(new THREE.BoxGeometry(.32, .14, .03), mat(new THREE.Color(op.ropa).multiplyScalar(.85), { roughness: .8 })); bolsillo.position.set(0, .52, .325); cuerpo.add(bolsillo);
    [-.06, .06].forEach(x => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(.01, .12, 2, 4), mat('#eeeeee')); c.position.set(x, .86, .29); cuerpo.add(c); });
    hombro = .31;
  } else {
    // camisa con cuello
    cuerpo.add(torno([[0, .36], [.25, .36], [.27, .42], [.27, .74], [.25, .88], [.18, .96], [.09, 1.0], [0, 1.0]], mat(op.ropa, { roughness: .6 })));
    [-1, 1].forEach(sx => { const c = new THREE.Mesh(new THREE.ConeGeometry(.07, .12, 3), mat(op.ropa2)); c.rotation.set(Math.PI, 0, sx * .5); c.position.set(sx * .06, .95, .13); cuerpo.add(c); });
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.015, 6, 4), mat(op.ropa2)); b.position.set(0, .82 - k * .12, .27); cuerpo.add(b); }
    hombro = .26;
  }
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(.085, .09, .16, 14), piel); cuello.position.y = 1.03; cuerpo.add(cuello);

  // ----- cabeza -----
  const cabeza = new THREE.Group(); cabeza.position.y = 1.36; cuerpo.add(cabeza);
  cabeza.add(new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), piel));
  const sobre = (x, y, d = 0) => Math.sqrt(Math.max(0, (R + d) * (R + d) - x * x - y * y)); // z sobre la superficie
  if (!op.largo) [-1, 1].forEach(sx => { const oreja = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 10), piel); oreja.scale.set(.55, 1, .8); oreja.position.set(sx * .35, 0, 0); cabeza.add(oreja); });
  // ojos grandes y brillantes
  const ojos = [-1, 1].map(sx => {
    const x = sx * .13, y = .0;
    const ojo = new THREE.Group(); ojo.position.set(x, y, sobre(x, y) - .02); ojo.lookAt(new THREE.Vector3(x * 4, y * 4, 3));
    const blanco = new THREE.Mesh(new THREE.SphereGeometry(.072, 16, 12), mat('#ffffff', { roughness: .25 })); blanco.scale.set(1, 1.18, .35); ojo.add(blanco);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(.052, 16, 12), mat(op.ojos, { roughness: .2 })); iris.scale.set(1, 1.15, .3); iris.position.z = .012; ojo.add(iris);
    const pupila = new THREE.Mesh(new THREE.SphereGeometry(.027, 12, 8), mat('#140a06', { roughness: .1 })); pupila.scale.z = .3; pupila.position.z = .022; ojo.add(pupila);
    const brillo = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); brillo.position.set(.018, .024, .03); ojo.add(brillo);
    const brillo2 = new THREE.Mesh(new THREE.SphereGeometry(.007, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); brillo2.position.set(-.016, -.02, .03); ojo.add(brillo2);
    if (op.largo) {
      // pestañas: arco fino sobre el ojo y una pestañita hacia afuera
      const arco = new THREE.Mesh(new THREE.TorusGeometry(.074, .011, 6, 18, Math.PI * .85), mat('#1a0e0a')); arco.rotation.z = Math.PI * .075; arco.scale.y = 1.15; arco.position.z = .01; ojo.add(arco);
      const punta = new THREE.Mesh(new THREE.ConeGeometry(.012, .05, 5), mat('#1a0e0a')); punta.position.set(sx * .075, .05, .01); punta.rotation.z = -sx * 1.0; ojo.add(punta);
    }
    cabeza.add(ojo); return ojo;
  });
  const cejas = [-1, 1].map(sx => {
    const x = sx * .13, y = .13;
    const c = new THREE.Mesh(new THREE.TorusGeometry(.06, op.largo ? .009 : .013, 5, 12, Math.PI * .7), mat(colorPelo)); c.rotation.z = Math.PI * .15;
    c.position.set(x, y, sobre(x, y) + .004); cabeza.add(c); return c;
  });
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), mat(new THREE.Color(op.piel).multiplyScalar(.93))); nariz.position.set(0, -.06, sobre(0, -.06) + .005); cabeza.add(nariz);
  [-1, 1].forEach(sx => { const x = sx * .21, y = -.08; const m = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 8), new THREE.MeshStandardMaterial({ color: '#ff8fa6', transparent: true, opacity: op.largo ? .6 : .3, roughness: .9, depthWrite: false })); m.scale.set(1, .6, .2); m.position.set(x, y, sobre(x, y) - .005); m.lookAt(new THREE.Vector3(x * 4, y * 4, 3)); cabeza.add(m); });
  const boca = new THREE.Mesh(new THREE.TorusGeometry(.045, .012, 6, 14, Math.PI), mat(op.largo ? '#d65a72' : '#8a2a3a')); boca.rotation.z = Math.PI; boca.position.set(0, -.13, sobre(0, -.13) + .002); cabeza.add(boca);

  // ----- cabello -----
  const casco = new THREE.Mesh(new THREE.SphereGeometry(R + .025, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matPelo); casco.rotation.x = -.36; cabeza.add(casco);
  // flequillo: una franja curva sobre la frente con el borde de abajo ondulado
  const fleq = new THREE.SphereGeometry(R + .03, 28, 6, Math.PI / 2 - (op.largo ? 1.15 : .95), op.largo ? 2.3 : 1.9, Math.PI * .16, Math.PI * (op.largo ? .2 : .14));
  { const p = fleq.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < .2) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - Math.abs(Math.sin(a * 7)) * .025 - (op.largo ? Math.max(0, p.getX(i)) * .12 : 0)); } } fleq.computeVertexNormals(); }
  cabeza.add(new THREE.Mesh(fleq, matPelo));
  if (op.largo) {
    // melena larga atrás (cerrada) y dos mechones a los lados de la cara
    const melena = torno([[0, .25], [.3, .2], [.37, .05], [.36, -.2], [.33, -.5], [.27, -.62], [0, -.65]], matPelo, 28); melena.scale.z = .72; melena.position.z = -.1; cabeza.add(melena);
    [-1, 1].forEach(sx => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .48, 6, 12), matPelo); m.position.set(sx * .3, -.26, .06); m.rotation.z = sx * .08; m.scale.z = .8; cabeza.add(m); });
    // broche de flor
    const flor = new THREE.Group();
    for (let k = 0; k < 5; k++) { const pe = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), mat('#ffd0e0')); const a = k / 5 * Math.PI * 2; pe.position.set(Math.cos(a) * .033, Math.sin(a) * .033, 0); flor.add(pe); }
    flor.add(new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), mat('#ffd36b')));
    flor.position.set(.26, .2, sobre(.26, .2, .03)); flor.lookAt(new THREE.Vector3(1.2, .8, 1.6)); cabeza.add(flor);
    // aretes
    [-1, 1].forEach(sx => { const ar = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), mat('#f3d48a', { metalness: 1, roughness: .2 })); ar.position.set(sx * .345, -.12, .05); cabeza.add(ar); });
  } else {
    // nuca y patillas cortas
    const nuca = new THREE.Mesh(new THREE.SphereGeometry(R + .02, 24, 10, Math.PI * 1.15, Math.PI * .7, Math.PI * .45, Math.PI * .2), matPelo); cabeza.add(nuca);
  }
  if (op.lentes) {
    const montura = mat('#1a1a22', { metalness: .5, roughness: .3 });
    [-1, 1].forEach(sx => {
      const x = sx * .13, z = sobre(x, 0) + .035;
      const aro = new THREE.Mesh(new THREE.TorusGeometry(.085, .013, 8, 24), montura); aro.position.set(x, .005, z); cabeza.add(aro);
      const vidrio = new THREE.Mesh(new THREE.CircleGeometry(.08, 24), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: .18, roughness: .05, depthWrite: false })); vidrio.position.set(x, .005, z); cabeza.add(vidrio);
      const pata = new THREE.Mesh(new THREE.BoxGeometry(.014, .014, .22), montura); pata.position.set(sx * .315, .03, .09); cabeza.add(pata);
    });
    const puente = new THREE.Mesh(new THREE.TorusGeometry(.03, .01, 6, 10, Math.PI), montura); puente.position.set(0, .03, sobre(0, .03) + .04); cabeza.add(puente);
  }

  // ----- brazos y piernas -----
  const brazo = sx => {
    const p = new THREE.Group(); p.position.set(sx * hombro, .9, 0);
    if (op.vestido) { const manga = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), mat(op.ropa, { roughness: .55 })); manga.scale.set(1, .9, 1); manga.position.y = -.04; p.add(manga); }
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(op.ancha ? .095 : .07, .28, 4, 10), op.vestido ? piel : mat(op.ropa, { roughness: .7 })); b.position.y = -.2; p.add(b);
    const mano = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 10), piel); mano.position.y = -.4; p.add(mano);
    cuerpo.add(p); return p;
  };
  const pierna = sx => {
    const p = new THREE.Group(); p.position.set(sx * .12, .36, 0);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(op.vestido ? .06 : (op.ancha ? .1 : .085), .2, 4, 10), op.vestido ? piel : mat(op.pantalon, { roughness: .8 })); b.position.y = -.17; p.add(b);
    const zap = new THREE.Mesh(new THREE.SphereGeometry(.1, 14, 10), mat(op.zapato, { roughness: .35 })); zap.scale.set(op.vestido ? .85 : 1, .55, 1.45); zap.position.set(0, -.33, .05); p.add(zap);
    if (!op.vestido) { const suela = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .03, 14), mat('#f3f3f3')); suela.scale.z = 1.45; suela.position.set(0, -.37, .05); p.add(suela); }
    g.add(p); return p;
  };
  const bI = brazo(-1), bD = brazo(1), pI = pierna(-1), pD = pierna(1);
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(.42, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .22, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = .006; g.add(sombra);
  let et = null;
  if (nombre) { et = etiqueta(nombre, op.ropa); et.position.y = 2.1; g.add(et); }
  g.add(enPos(ctx.zona(.6), 0, .8, 0));
  g.scale.setScalar(op.alto);
  const u = g.userData = { modo: 'quieto', t: rand(0, 5), saludo: 0, abrazo: 0, sentado: 0, cantar: 0, triste: 0, parpadeo: rand(1, 4), burbuja: null };
  ctx.agregar(dt => {
    u.t += dt;
    const camina = u.modo === 'caminar';
    const ph = u.t * 9, sw = camina ? Math.sin(ph) : 0;
    const sent = u.sentado;
    pI.rotation.x += ((sw * .7) * (1 - sent) - 1.4 * sent - pI.rotation.x) * .3;
    pD.rotation.x += ((-sw * .7) * (1 - sent) - 1.4 * sent - pD.rotation.x) * .3;
    cuerpo.position.y = (camina ? Math.abs(Math.sin(ph)) * .06 : Math.sin(u.t * 2.2) * .012) - sent * .28;
    cabeza.rotation.z = camina ? 0 : Math.sin(u.t * (u.cantar ? 6 : 1.3)) * (u.cantar ? .12 : .045);
    cabeza.rotation.x = u.triste * .3;
    const abr = u.abrazo;
    let rz = -.12 - .35 * abr, lz = .12 + .35 * abr, lx = -sw * .6 * (1 - abr) - 1.4 * abr, rx = sw * .6 * (1 - abr) - 1.4 * abr;
    if (u.saludo > 0) { u.saludo -= dt; rz = 2.5 + Math.sin(u.t * 14) * .35; }
    if (u.cantar) { lz = .8 + Math.sin(u.t * 5) * .4; rz = -(.8 + Math.cos(u.t * 5) * .4); }
    if (u.comer) { rx = -1.9 + Math.sin(u.t * 6) * .25; }
    bI.rotation.x += (lx - bI.rotation.x) * .2; bD.rotation.x += (rx - bD.rotation.x) * .2;
    bI.rotation.z += (-lz - bI.rotation.z) * .2; bD.rotation.z += (-rz - bD.rotation.z) * .2;
    boca.scale.y = u.cantar ? 1 + Math.abs(Math.sin(u.t * 9)) * 1.6 : (u.triste ? -.8 : 1);
    cejas.forEach((c, i) => { c.rotation.z = Math.PI * .15 + (i ? -1 : 1) * (u.triste ? .25 : 0); });
    u.parpadeo -= dt;
    const cerrado = u.parpadeo < 0 && u.parpadeo > -.13;
    ojos.forEach(o2 => { o2.scale.y = cerrado ? .1 : 1; });
    if (u.parpadeo < -.13) u.parpadeo = rand(2, 5);
    if (u.burbuja) { u.burbuja.position.y = 2.5 + Math.sin(u.t * 3) * .05; }
  });
  g.userData.decir = (emoji, dur = 2.2) => {
    if (u.burbuja) g.remove(u.burbuja);
    const b = burbuja(emoji); b.position.set(.5, 2.5, 0); g.add(b); u.burbuja = b; b.scale.setScalar(.001);
    anim(.35, k => b.scale.setScalar(Math.max(.001, k * .6)), ease.outBack);
    setTimeout(() => { if (u.burbuja === b) { anim(.3, k => b.scale.setScalar(Math.max(.001, .6 * (1 - k)))).then(() => { g.remove(b); if (u.burbuja === b) u.burbuja = null; }); } }, dur * 1000);
  };
  g.userData.etiqueta = et;
  return g;
}

export async function caminar(p, x, z, vel = 1.3) {
  const d = Math.hypot(x - p.position.x, z - p.position.z);
  if (d < .01) return;
  p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z);
  p.userData.modo = 'caminar';
  const x0 = p.position.x, z0 = p.position.z;
  await anim(d / vel, k => { p.position.x = x0 + (x - x0) * k; p.position.z = z0 + (z - z0) * k; }, k => k);
  p.userData.modo = 'quieto';
}
export async function girar(p, ang, dur = .3) { const r0 = p.rotation.y; await anim(dur, k => { p.rotation.y = r0 + (ang - r0) * k; }); }
export async function saltar(p, alto = .5) {
  const y0 = p.position.y; sonar.pop();
  await anim(.5, k => { p.position.y = y0 + Math.sin(k * Math.PI) * alto; });
}
export async function aparecer(p, x, y, z, rotY = 0) {
  p.position.set(x, y + 1.2, z); p.rotation.y = rotY; p.visible = true;
  const s = p.userData.escalaBase || (p.userData.escalaBase = p.scale.x || 1);
  p.scale.setScalar(.001); sonar.pop();
  await anim(.6, k => { p.position.y = y + 1.2 * (1 - k); p.scale.setScalar(Math.max(.001, k * s)); }, ease.outBack);
}
