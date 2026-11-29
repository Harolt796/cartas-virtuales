// Decoración reutilizable: pequeños objetos con detalle que dan vida a las escenas
import * as THREE from 'three';
import { rand } from './util.js';

const M = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .7 }, extra));

// palmera con tronco segmentado y hojas curvas
export function palmera(alto = 6, inclina = .25) {
  const g = new THREE.Group();
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(inclina * alto * .2, alto * .55, 0), new THREE.Vector3(inclina * alto, alto, 0));
  const tronco = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, .22, 8), M('#8a5a32', { roughness: .95 }));
  g.add(tronco);
  // anillos del tronco
  for (let i = 1; i < 14; i++) {
    const p = curva.getPoint(i / 14);
    const r = new THREE.Mesh(new THREE.TorusGeometry(.23, .035, 5, 10), M('#6a4022'));
    r.position.copy(p); r.rotation.x = Math.PI / 2; g.add(r);
  }
  const copa = curva.getPoint(1);
  const matHoja = M('#2e8a3a', { side: THREE.DoubleSide, roughness: .6 });
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2;
    const largo = rand(2.4, 3.2);
    const forma = new THREE.Shape(); forma.moveTo(0, 0); forma.quadraticCurveTo(largo * .5, .45, largo, 0); forma.quadraticCurveTo(largo * .5, -.1, 0, 0);
    const geo = new THREE.ShapeGeometry(forma, 10);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, -Math.pow(x / largo, 2) * 1.4); }
    geo.computeVertexNormals();
    const h = new THREE.Mesh(geo, matHoja);
    h.position.copy(copa); h.rotation.set(0, a, 0); h.rotateZ(.25);
    h.rotateX(Math.PI / 2);
    g.add(h);
  }
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), M('#5a3a1a')); c.position.copy(copa).add(new THREE.Vector3(Math.cos(k * 1.6) * .25, -.25, Math.sin(k * 1.6) * .25)); g.add(c); }
  g.userData.hojas = g.children.filter(o => o.geometry && o.geometry.type === 'ShapeGeometry');
  return g;
}

// concha en abanico
export function concha(color = '#ffd9c2') {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(.3, 14, 8, 0, Math.PI, 0, Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x); p.setY(i, p.getY(i) * .45 + Math.abs(Math.sin(a * 7)) * .03); }
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, M(color, { roughness: .45, side: THREE.DoubleSide })));
  return g;
}

// estrella de mar
export function estrellaMar(color = '#ff7a4a') {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? .13 : .38; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 });
  const m = new THREE.Mesh(geo, M(color, { roughness: .8 }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

// bandada de pájaros / gaviotas que aletean (siluetas)
export function bandada(ctx, n = 6, { centro = new THREE.Vector3(0, 10, -30), radio = 14, color = '#2a2030', tam = .5 } = {}) {
  const g = new THREE.Group();
  const aves = [];
  for (let i = 0; i < n; i++) {
    const ave = new THREE.Group();
    const ala = new THREE.Shape(); ala.moveTo(0, 0); ala.quadraticCurveTo(.5, .25, 1, 0); ala.quadraticCurveTo(.5, .08, 0, 0);
    const gA = new THREE.ShapeGeometry(ala);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: true });
    const izq = new THREE.Mesh(gA, mat), der = new THREE.Mesh(gA, mat);
    der.scale.x = -1;
    ave.add(izq, der); ave.scale.setScalar(tam * rand(.7, 1.2));
    ave.userData = { a: rand(0, 6.28), v: rand(.08, .16) * (Math.random() < .5 ? -1 : 1), y: rand(-2, 2), f: rand(6, 9), izq, der };
    g.add(ave); aves.push(ave);
  }
  g.position.copy(centro);
  ctx.escena.add(g);
  ctx.agregar((dt, t) => aves.forEach(a => {
    const u = a.userData; u.a += u.v * dt;
    a.position.set(Math.cos(u.a) * radio, u.y + Math.sin(t * .5 + u.a) * .6, Math.sin(u.a) * radio * .4);
    a.rotation.y = -u.a + (u.v > 0 ? 0 : Math.PI);
    const al = Math.sin(t * u.f) * .7; u.izq.rotation.x = al; u.der.rotation.x = al;
  }));
  return g;
}

// mariposas que revolotean alrededor de un punto
export function mariposas(ctx, n = 5, { centro = new THREE.Vector3(), radio = 3, colores = ['#ffb3d9', '#ffd36b', '#9be8ff', '#c9a7ff'] } = {}) {
  const lista = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Group();
    const ala = new THREE.Shape(); ala.moveTo(0, 0); ala.bezierCurveTo(.15, .35, .45, .35, .4, .05); ala.bezierCurveTo(.4, -.2, .15, -.25, 0, 0);
    const mat = new THREE.MeshStandardMaterial({ color: colores[i % colores.length], side: THREE.DoubleSide, emissive: colores[i % colores.length], emissiveIntensity: .25, roughness: .5 });
    const geo = new THREE.ShapeGeometry(ala);
    const izq = new THREE.Mesh(geo, mat), der = new THREE.Mesh(geo, mat); der.scale.x = -1;
    const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(.025, .2, 2, 6), M('#2a1a10'));
    m.add(izq, der, cuerpo); m.scale.setScalar(.6);
    m.userData = { a: rand(0, 6.28), r: radio * rand(.6, 1.1), h: rand(.5, 2.5), v: rand(.3, .6), izq, der };
    m.position.copy(centro);
    ctx.escena.add(m); lista.push(m);
  }
  ctx.agregar((dt, t) => lista.forEach((m, i) => {
    const u = m.userData; u.a += u.v * dt;
    m.position.set(centro.x + Math.cos(u.a) * u.r, centro.y + u.h + Math.sin(t * 1.7 + i) * .4, centro.z + Math.sin(u.a * 1.3) * u.r * .6);
    m.rotation.y = -u.a;
    const al = Math.sin(t * 14 + i) * 1.1; u.izq.rotation.y = al; u.der.rotation.y = -al;
  }));
  return lista;
}

// pasto: muchas hojitas instanciadas que se mecen
export function pasto(ctx, { cantidad = 1500, radio = 10, centro = new THREE.Vector3(), alturaEn = () => 0, color = '#5fbf4a' } = {}) {
  const geo = new THREE.PlaneGeometry(.06, .45, 1, 3); geo.translate(0, .22, 0);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / .5)); }
  const mat = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: .8 });
  const n = Math.round(cantidad * Math.max(.4, ctx.motor.q.mult));
  const im = new THREE.InstancedMesh(geo, mat, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), base = new THREE.Color(color);
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(Math.random()) * radio, a = rand(0, 6.28);
    const x = centro.x + Math.cos(a) * r, z = centro.z + Math.sin(a) * r;
    q.setFromEuler(new THREE.Euler(rand(-.25, .25), rand(0, 6.28), rand(-.25, .25)));
    m4.compose(new THREE.Vector3(x, centro.y + alturaEn(x, z), z), q, new THREE.Vector3(1, rand(.6, 1.4), 1));
    im.setMatrixAt(i, m4); im.setColorAt(i, c.copy(base).offsetHSL(rand(-.03, .03), 0, rand(-.12, .08)));
  }
  ctx.escena.add(im);
  return im;
}

// confeti tirado en el suelo
export function confetiSuelo(ctx, { cantidad = 400, radio = 8, centro = new THREE.Vector3(), colores = ['#ff4d6d', '#ffd36b', '#7ce0ff', '#b48cff', '#7cff6b'] } = {}) {
  const geo = new THREE.PlaneGeometry(.12, .07);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5, metalness: .3 }), cantidad);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < cantidad; i++) {
    const r = Math.sqrt(Math.random()) * radio, a = rand(0, 6.28);
    q.setFromEuler(new THREE.Euler(-Math.PI / 2 + rand(-.3, .3), 0, rand(0, 6.28)));
    m4.compose(new THREE.Vector3(centro.x + Math.cos(a) * r, centro.y + .01, centro.z + Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1));
    im.setMatrixAt(i, m4); im.setColorAt(i, c.set(colores[i % colores.length]));
  }
  ctx.escena.add(im);
  return im;
}

// vela encendida con llama que tiembla
export function velaEncendida(ctx, { alto = .6, color = '#fff3e0' } = {}) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(.12, .13, alto, 18), M(color, { roughness: .5 }));
  cuerpo.position.y = alto / 2; g.add(cuerpo);
  const cera = new THREE.Mesh(new THREE.TorusGeometry(.11, .03, 6, 16), M(color)); cera.rotation.x = Math.PI / 2; cera.position.y = alto; g.add(cera);
  const llama = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd38a' }));
  llama.scale.y = 2.2; llama.position.y = alto + .14; g.add(llama);
  const halo = ctx.halo('#ffb347', 1.1, .5); halo.position.y = alto + .14; g.add(halo);
  const luz = new THREE.PointLight('#ffae42', 2.5, 5, 1.8); luz.position.y = alto + .3; g.add(luz);
  ctx.agregar((dt, t) => { const f = 1 + Math.sin(t * 17) * .08 + Math.sin(t * 7.3) * .06; llama.scale.set(1, 2.2 * f, 1); luz.intensity = 2.5 * f; halo.material.opacity = .45 * f; });
  return g;
}

// taza de té con platito
export function taza(color = '#f4e6d4', detalle = '#c9455a') {
  const g = new THREE.Group();
  const perfil = [[0, 0], [.32, 0], [.36, .05], [.4, .4], [.42, .45], [.38, .45], [.35, .1], [0, .1]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 32), M(color, { roughness: .25 })));
  const asa = new THREE.Mesh(new THREE.TorusGeometry(.13, .03, 8, 16, Math.PI * 1.3), M(color, { roughness: .25 })); asa.position.set(.45, .25, 0); asa.rotation.z = -Math.PI * .65; g.add(asa);
  const te = new THREE.Mesh(new THREE.CircleGeometry(.36, 24), M('#7a3a14', { roughness: .1 })); te.rotation.x = -Math.PI / 2; te.position.y = .36; g.add(te);
  const linea = new THREE.Mesh(new THREE.TorusGeometry(.405, .012, 6, 32), M(detalle)); linea.rotation.x = Math.PI / 2; linea.position.y = .38; g.add(linea);
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(.62, .5, .05, 32), M(color, { roughness: .25 })); plato.position.y = -.02; g.add(plato);
  return g;
}

// ramito de flores secas / lavanda
export function ramito(colores = ['#b48cff', '#ffd36b', '#ff9ec4']) {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = rand(-.4, .4), b = rand(-.4, .4), largo = rand(.9, 1.4);
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, largo, 5), M('#5a7a3a'));
    tallo.position.set(Math.sin(a) * largo / 2, largo / 2, Math.sin(b) * largo / 2); tallo.rotation.set(b, 0, -a); g.add(tallo);
    const tip = new THREE.Vector3(Math.sin(a) * largo, Math.cos(a) * largo, Math.sin(b) * largo);
    for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 5), M(colores[i % colores.length])); f.position.copy(tip).multiplyScalar(1 - k * .04); g.add(f); }
  }
  const lazo = new THREE.Mesh(new THREE.TorusGeometry(.08, .025, 6, 12), M('#c9455a')); lazo.position.y = .15; lazo.rotation.x = Math.PI / 2; g.add(lazo);
  return g;
}
