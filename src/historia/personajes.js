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
 * opciones: { piel, pelo, ropa, ropa2, pantalon, zapato, largo (cabello largo), lentes, ancha (ropa ancha), vestido, canas, alto }
 */
export function personaje(ctx, nombre, o = {}) {
  const op = Object.assign({ piel: '#f1c7a5', pelo: '#2a1a12', ropa: '#5a7aa8', ropa2: '#ffffff', pantalon: '#3a3a52', zapato: '#2a1a20', alto: 1 }, o);
  const g = new THREE.Group();
  const cuerpo = new THREE.Group(); g.add(cuerpo);
  const ancho = op.ancha ? 1.18 : 1;
  // torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.27 * ancho, .32, 6, 16), mat(op.ropa)); torso.position.y = .64; cuerpo.add(torso);
  if (op.ancha) { // sudadera ancha con capucha y bolsillo
    const capucha = new THREE.Mesh(new THREE.TorusGeometry(.22, .07, 8, 16), mat(op.ropa)); capucha.rotation.x = Math.PI / 2; capucha.position.y = .98; cuerpo.add(capucha);
    const bolsillo = new THREE.Mesh(new THREE.BoxGeometry(.3, .12, .04), mat(new THREE.Color(op.ropa).multiplyScalar(.85))); bolsillo.position.set(0, .52, .29); cuerpo.add(bolsillo);
    [-.06, .06].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .16, 4), mat('#ffffff')); c.position.set(x, .86, .28); cuerpo.add(c); });
  } else {
    const cuello = new THREE.Mesh(new THREE.TorusGeometry(.14, .035, 6, 16), mat(op.ropa2)); cuello.rotation.x = Math.PI / 2; cuello.position.y = .97; cuerpo.add(cuello);
  }
  if (op.vestido) {
    const falda = new THREE.Mesh(new THREE.ConeGeometry(.42, .5, 20, 1, true), mat(op.ropa, { side: THREE.DoubleSide })); falda.position.y = .44; cuerpo.add(falda);
    const cinta = new THREE.Mesh(new THREE.TorusGeometry(.26, .03, 6, 20), mat(op.ropa2)); cinta.rotation.x = Math.PI / 2; cinta.position.y = .66; cuerpo.add(cinta);
  }
  // cabeza
  const cabeza = new THREE.Group(); cabeza.position.y = 1.2; cuerpo.add(cabeza);
  cabeza.add(new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 18), mat(op.piel, { roughness: .7 })));
  [-1, 1].forEach(s => { const o2 = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), mat(op.piel)); o2.position.set(s * .33, -.02, 0); cabeza.add(o2); });
  const colorPelo = op.canas ? '#b8b0a8' : op.pelo;
  const pelo = new THREE.Mesh(new THREE.SphereGeometry(.37, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), mat(colorPelo, { roughness: .5 }));
  pelo.rotation.x = -.32; pelo.position.y = .03; cabeza.add(pelo);
  if (op.largo) {
    // cabello largo cayendo por la espalda y a los lados, con flequillo
    const atras = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .5, 6, 14), mat(colorPelo, { roughness: .5 })); atras.position.set(0, -.3, -.14); atras.scale.z = .6; cabeza.add(atras);
    [-1, 1].forEach(s => { const lado = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .45, 4, 10), mat(colorPelo, { roughness: .5 })); lado.position.set(s * .29, -.3, .04); lado.rotation.z = s * .12; cabeza.add(lado); });
    const flequillo = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 8, -1.2, 2.4, 0, .9), mat(colorPelo, { roughness: .5 })); flequillo.position.set(0, .08, .06); flequillo.rotation.x = -.2; cabeza.add(flequillo);
    const bincha = new THREE.Mesh(new THREE.TorusGeometry(.36, .025, 6, 24, Math.PI), mat(op.ropa2)); bincha.rotation.set(-.4, Math.PI / 2, Math.PI / 2); bincha.position.y = .12; cabeza.add(bincha);
  } else {
    // corte corto de oficina con raya al costado
    const tupe = new THREE.Mesh(new THREE.BoxGeometry(.42, .1, .3), mat(colorPelo, { roughness: .5 })); tupe.position.set(.03, .3, .06); tupe.rotation.set(-.2, 0, -.12); cabeza.add(tupe);
  }
  // cara
  const ojos = [-1, 1].map(s => {
    const blanco = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), mat('#ffffff', { roughness: .3 })); blanco.position.set(s * .12, .03, .29); blanco.scale.z = .5; cabeza.add(blanco);
    const o2 = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), mat('#2a1a12', { roughness: .2 })); o2.position.set(s * .12, .03, .315); cabeza.add(o2);
    const brillo = new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); brillo.position.set(s * .12 + .015, .05, .345); cabeza.add(brillo);
    return [blanco, o2, brillo];
  });
  if (op.largo) [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.008, .035, .008), mat('#1a1010')); p.position.set(s * (.1 + k * .025), .1, .3); p.rotation.z = s * (.4 + k * .3); cabeza.add(p); } });
  const cejas = [-1, 1].map(s => { const c = new THREE.Mesh(new THREE.BoxGeometry(.09, .018, .02), mat(colorPelo)); c.position.set(s * .12, .12, .31); c.rotation.z = s * -.1; cabeza.add(c); return c; });
  [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#ff8fa6', transparent: true, opacity: op.largo ? .75 : .4 })); m.scale.set(1, .55, .3); m.position.set(s * .2, -.07, .28); cabeza.add(m); });
  const boca = new THREE.Mesh(new THREE.TorusGeometry(.06, .016, 6, 14, Math.PI), mat('#8a2a3a')); boca.rotation.z = Math.PI; boca.position.set(0, -.1, .32); cabeza.add(boca);
  if (op.largo) { const labios = new THREE.Mesh(new THREE.TorusGeometry(.06, .022, 6, 14, Math.PI), mat('#d6455d')); labios.rotation.z = Math.PI; labios.position.set(0, -.1, .318); cabeza.add(labios); }
  if (op.lentes) {
    const montura = mat('#1a1a22', { metalness: .5, roughness: .3 });
    [-1, 1].forEach(s => {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(.085, .014, 8, 20), montura); aro.position.set(s * .12, .03, .34); cabeza.add(aro);
      const vidrio = new THREE.Mesh(new THREE.CircleGeometry(.08, 20), new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: .22, roughness: .05, metalness: .2 })); vidrio.position.set(s * .12, .03, .338); cabeza.add(vidrio);
      const pata = new THREE.Mesh(new THREE.BoxGeometry(.015, .015, .3), montura); pata.position.set(s * .2, .04, .2); cabeza.add(pata);
    });
    const puente = new THREE.Mesh(new THREE.BoxGeometry(.07, .014, .014), montura); puente.position.set(0, .05, .345); cabeza.add(puente);
  }
  if (op.largo) { [-1, 1].forEach(s => { const ar = new THREE.Mesh(new THREE.TorusGeometry(.03, .008, 6, 12), mat('#f3d48a', { metalness: 1, roughness: .2 })); ar.position.set(s * .34, -.1, .02); ar.rotation.y = Math.PI / 2; cabeza.add(ar); }); }
  // brazos y piernas
  const brazo = s => {
    const p = new THREE.Group(); p.position.set(s * .31 * ancho, .87, 0);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(op.ancha ? .1 : .075, .3, 4, 8), mat(op.ropa)); b.position.y = -.2; p.add(b);
    const mano = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), mat(op.piel)); mano.position.y = -.42; p.add(mano);
    cuerpo.add(p); return p;
  };
  const pierna = s => {
    const p = new THREE.Group(); p.position.set(s * .13, .36, 0);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(op.ancha ? .11 : .085, .18, 4, 8), mat(op.vestido ? op.piel : op.pantalon)); b.position.y = -.17; p.add(b);
    const zap = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), mat(op.zapato, { roughness: .4 })); zap.scale.set(1, .6, 1.45); zap.position.set(0, -.33, .05); p.add(zap);
    g.add(p); return p;
  };
  const bI = brazo(-1), bD = brazo(1), pI = pierna(-1), pD = pierna(1);
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(.42, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .22, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = .006; g.add(sombra);
  let et = null;
  if (nombre) { et = etiqueta(nombre, op.ropa); et.position.y = 1.98; g.add(et); }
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
    cuerpo.position.y = (camina ? Math.abs(Math.sin(ph)) * .06 : Math.sin(u.t * 2.2) * .015) - sent * .28;
    cabeza.rotation.z = camina ? 0 : Math.sin(u.t * (u.cantar ? 6 : 1.3)) * (u.cantar ? .12 : .05);
    cabeza.rotation.x = u.triste * .35;
    const abr = u.abrazo;
    let rz = -.35 * abr, lz = .35 * abr, lx = -sw * .6 * (1 - abr) - 1.4 * abr, rx = sw * .6 * (1 - abr) - 1.4 * abr;
    if (u.saludo > 0) { u.saludo -= dt; rz = 2.5 + Math.sin(u.t * 14) * .35; }
    if (u.cantar) { lz = .8 + Math.sin(u.t * 5) * .4; rz = -(.8 + Math.cos(u.t * 5) * .4); }
    if (u.comer) { rx = -1.9 + Math.sin(u.t * 6) * .25; }
    bI.rotation.x += (lx - bI.rotation.x) * .2; bD.rotation.x += (rx - bD.rotation.x) * .2;
    bI.rotation.z += (lz - bI.rotation.z) * .2; bD.rotation.z += (rz - bD.rotation.z) * .2;
    boca.scale.y = u.cantar ? 1 + Math.abs(Math.sin(u.t * 9)) * 1.6 : 1;
    cejas.forEach((c, i) => { c.rotation.z = (i ? 1 : -1) * (u.triste ? -.35 : -.1); });
    u.parpadeo -= dt;
    const cerrado = u.parpadeo < 0 && u.parpadeo > -.13;
    ojos.forEach(([b, o2, br]) => { const k = cerrado ? .12 : 1; b.scale.y = k; o2.scale.y = k; br.visible = !cerrado; });
    if (u.parpadeo < -.13) u.parpadeo = rand(2, 5);
    if (u.burbuja) { u.burbuja.position.y = 2.35 + Math.sin(u.t * 3) * .05; }
  });
  g.userData.decir = (emoji, dur = 2.2) => {
    if (u.burbuja) g.remove(u.burbuja);
    const b = burbuja(emoji); b.position.set(.45, 2.35, 0); g.add(b); u.burbuja = b; b.scale.setScalar(.001);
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
