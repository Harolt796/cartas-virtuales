// Objetos de la historia (oficina, bus, súper, restaurantes, terminal, auto…)
import * as THREE from 'three';
import { rand } from '../ver/util.js';

export const M = (c, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, extra));
const caja = (w, h, d, c, extra) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, extra));
const cil = (r1, r2, h, c, seg = 20, extra) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), M(c, extra));
const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };

export function canvasTex(w, h, dibujar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function cartel(texto, { w = 1.6, h = .45, fondo = '#ffffff', color = '#2a1a40', fuente = '700 64px Poppins, sans-serif' } = {}) {
  const t = canvasTex(512, Math.round(512 * h / w), (g, W, H) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    let f = fuente; g.font = f; let tam = parseInt(f.match(/(\d+)px/)[1]);
    while (g.measureText(texto).width > W - 30 && tam > 16) { tam -= 4; f = f.replace(/\d+px/, tam + 'px'); g.font = f; }
    g.fillText(texto, W / 2, H / 2 + 3);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }));
}
// base redonda de cada escena (como una isla de papel pop-up)
export function plataforma(radio = 3, color = '#f3e7cf', borde = '#c99a4a') {
  const g = new THREE.Group();
  const p = cil(radio, radio * 1.03, .22, color, 64, { roughness: .9 }); p.position.y = .11; g.add(p);
  const b = new THREE.Mesh(new THREE.TorusGeometry(radio * 1.015, .04, 8, 96), M(borde, { metalness: .6, roughness: .3 })); b.rotation.x = Math.PI / 2; b.position.y = .22; g.add(b);
  return g;
}
export function piso(radio, tex) { const m = new THREE.Mesh(new THREE.CircleGeometry(radio, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 })); m.rotation.x = -Math.PI / 2; m.position.y = .225; return m; }
export const texBaldosa = (a = '#e8e2d8', b = '#d6cfc2', n = 8) => { const t = canvasTex(256, 256, (g) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 256 / n, j * 256 / n, 256 / n, 256 / n); } }); return t; };
export const texMadera = () => canvasTex(256, 256, (g) => { g.fillStyle = '#9a6a42'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.04)'; g.fillRect(0, i * 16, 256, 16); } for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(60,30,10,.18)'; g.beginPath(); const y = rand(0, 256); g.moveTo(0, y); g.bezierCurveTo(80, y + rand(-6, 6), 170, y + rand(-6, 6), 256, y); g.stroke(); } });
export const texAsfalto = () => canvasTex(256, 256, (g) => { g.fillStyle = '#4a4a55'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(255,255,255,${rand(0, .06)})`; g.fillRect(rand(0, 256), rand(0, 256), 2, 2); } g.fillStyle = '#f3f3f3'; for (let x = 10; x < 256; x += 60) g.fillRect(x, 124, 34, 8); });

// ---------- oficina de la inmobiliaria ----------
export function escritorio() {
  const g = new THREE.Group();
  const tapa = caja(2.2, .08, 1, '#b07a4a', { map: texMadera() }); tapa.position.y = .82; g.add(tapa);
  [[-1, -.42], [1, -.42], [-1, .42], [1, .42]].forEach(([x, z]) => g.add(en(caja(.06, .8, .06, '#3a2a20'), x, .41, z)));
  const cajon = caja(.6, .4, .9, '#8a5a32'); cajon.position.set(.72, .58, 0); g.add(cajon);
  return g;
}
export function computadora() {
  const g = new THREE.Group();
  const pant = caja(.95, .58, .05, '#1a1a22', { roughness: .3 }); pant.position.y = .45; g.add(pant);
  const tex = canvasTex(256, 160, (c, W, H) => { c.fillStyle = '#eef4ff'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a6ad6'; c.fillRect(0, 0, W, 22); for (let i = 0; i < 3; i++) { c.fillStyle = ['#ffcf6b', '#7cd38a', '#ff9e9e'][i]; c.fillRect(14 + i * 80, 34, 66, 48); c.fillStyle = '#c9d6ee'; c.fillRect(14 + i * 80, 90, 66, 8); c.fillRect(14 + i * 80, 104, 46, 8); } c.fillStyle = '#3a6ad6'; c.font = 'bold 14px sans-serif'; c.fillText('IMÓVEIS', 10, 16); c.fillStyle = '#fff'; });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.88, .51), new THREE.MeshBasicMaterial({ map: tex })); p.position.set(0, .45, .03); g.add(p);
  g.add(en(caja(.08, .2, .08, '#2a2a33'), 0, .1, 0));
  g.add(en(caja(.4, .02, .25, '#2a2a33'), 0, .01, 0));
  g.add(en(caja(.7, .03, .22, '#e8e8ee'), 0, .015, .45));
  return g;
}
// casita en venta (maqueta) con cartel "VENDE-SE"
export function casita(color = '#ffd9a8', techo = '#d6455d') {
  const g = new THREE.Group();
  g.add(en(caja(.5, .4, .45, color), 0, .2, 0));
  const t = new THREE.Mesh(new THREE.ConeGeometry(.42, .3, 4), M(techo)); t.rotation.y = Math.PI / 4; t.position.y = .55; g.add(t);
  g.add(en(caja(.12, .2, .02, '#7a4a2a'), 0, .1, .23));
  [-.15, .15].forEach(x => g.add(en(caja(.1, .1, .02, '#9fd8ff', { emissive: '#3a6a8a', emissiveIntensity: .3 }), x, .25, .23)));
  const palo = cil(.01, .01, .45, '#5a3a1a', 6); palo.position.set(.35, .22, .15); g.add(palo);
  const c = cartel('VENDE-SE', { w: .32, h: .14, fondo: '#d62f2f', color: '#ffffff' }); c.position.set(.35, .4, .16); g.add(c);
  return g;
}
export function despertador() {
  const g = new THREE.Group();
  const cuerpo = cil(.32, .32, .16, '#d6455d', 32); cuerpo.rotation.x = Math.PI / 2; g.add(cuerpo);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(.27, 32), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#2a1a1a'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(64 + Math.cos(a) * 50 - 2, 64 + Math.sin(a) * 50 - 2, 4, 4); } }) }));
  cara.position.z = .081; g.add(cara);
  const aguja1 = caja(.02, .18, .01, '#1a1a1a'); aguja1.geometry.translate(0, .09, 0); aguja1.position.z = .09; g.add(aguja1);
  const aguja2 = caja(.02, .12, .01, '#1a1a1a'); aguja2.geometry.translate(0, .06, 0); aguja2.position.z = .095; aguja2.rotation.z = 2; g.add(aguja2);
  [-1, 1].forEach(s => { const c = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#f3d48a', { metalness: .8, roughness: .3 })); c.position.set(s * .22, .3, 0); c.rotation.z = s * -.5; g.add(c); });
  [-1, 1].forEach(s => g.add(en(cil(.03, .03, .14, '#2a1a1a', 6), s * .2, -.32, 0)));
  g.userData.agujas = [aguja1, aguja2];
  return g;
}
export function cama() {
  const g = new THREE.Group();
  g.add(en(caja(1.2, .3, 2, '#7a4a2a'), 0, .2, 0));
  g.add(en(caja(1.15, .15, 1.9, '#ffffff', { roughness: .9 }), 0, .42, 0));
  g.add(en(caja(1.16, .12, 1.2, '#8aa0c8', { roughness: .9 }), 0, .5, .35));
  g.add(en(caja(.6, .12, .35, '#ffffff', { roughness: .9 }), 0, .55, -.72));
  g.add(en(caja(1.2, .6, .08, '#7a4a2a'), 0, .5, -1));
  return g;
}

// ---------- parada de bus y bus ----------
export function parada() {
  const g = new THREE.Group();
  [-.9, .9].forEach(x => g.add(en(cil(.04, .04, 1.9, '#c8ccd4', 8, { metalness: .7, roughness: .3 }), x, .95, -.3)));
  g.add(en(caja(2, .06, .8, '#2f8a5a'), 0, 1.92, -.1));
  const vidrio = caja(1.8, 1.3, .03, '#bfe6ff', { transparent: true, opacity: .25, roughness: .05 }); vidrio.position.set(0, 1.1, -.65); g.add(vidrio);
  g.add(en(caja(1.4, .06, .35, '#8a5a32'), 0, .5, -.45));
  const c = cartel('🚌 ÔNIBUS', { w: .7, h: .3, fondo: '#ffd23a' }); c.position.set(.9, 2.2, -.3); g.add(c);
  return g;
}
export function bus(color = '#2f6ad6') {
  const g = new THREE.Group();
  g.add(en(caja(1.4, 1.1, 4, color, { roughness: .4 }), 0, .8, 0));
  g.add(en(caja(1.42, .4, 3.6, '#1a2a3a', { roughness: .1, metalness: .3 }), 0, 1.05, .1));
  g.add(en(caja(1.2, .5, .02, '#1a2a3a', { roughness: .1 }), 0, 1, 2.01));
  g.add(en(caja(1.42, .08, 4.02, '#ffffff'), 0, .55, 0));
  const letrero = cartel('JARDIM · CENTRO', { w: 1, h: .18, fondo: '#111', color: '#ffb347', fuente: '700 52px monospace' }); letrero.position.set(0, 1.48, 2.02); g.add(letrero);
  [[-.7, 1.3], [.7, 1.3], [-.7, -1.3], [.7, -1.3]].forEach(([x, z]) => { const r = cil(.28, .28, .2, '#1a1a1a', 18); r.rotation.z = Math.PI / 2; r.position.set(x, .28, z); g.add(r); });
  [-.45, .45].forEach(x => { const f = new THREE.Mesh(new THREE.CircleGeometry(.08, 12), new THREE.MeshBasicMaterial({ color: '#fff8d0' })); f.position.set(x, .45, 2.01); g.add(f); });
  return g;
}
// vasito de crema (açaí / sorvete) con cuchara
export function vasoCrema(color = '#ffd23a', fruta = '#ffb000') {
  const g = new THREE.Group();
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .28, 20, 1, true), M('#ffffff', { side: THREE.DoubleSide })); vaso.position.y = .14; g.add(vaso);
  const crema = new THREE.Mesh(new THREE.SphereGeometry(.17, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(color, { roughness: .35 })); crema.position.y = .27; g.add(crema);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), M(fruta, { roughness: .3 })); s.position.set(rand(-.08, .08), .36, rand(-.08, .08)); g.add(s); }
  const cuch = caja(.03, .25, .015, '#ff6b8a'); cuch.position.set(.06, .38, 0); cuch.rotation.z = -.4; g.add(cuch);
  return g;
}
export function tarjetaBus() {
  const t = canvasTex(256, 160, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2f8ae0'); gr.addColorStop(1, '#1a4aa0'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = 'bold 30px sans-serif'; c.fillText('BILHETE', 18, 50); c.font = '20px sans-serif'; c.fillText('ÚNICO', 18, 80); c.fillStyle = '#ffd23a'; c.fillRect(18, 104, 50, 36); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .32, .02), [M('#1a4aa0'), M('#1a4aa0'), M('#1a4aa0'), M('#1a4aa0'), new THREE.MeshStandardMaterial({ map: t, roughness: .3 }), M('#1a4aa0')]);
  return m;
}

// ---------- supermercado ----------
export function estante(colores) {
  const g = new THREE.Group();
  g.add(en(caja(2.2, 1.7, .5, '#e6e6ee'), 0, .85, 0));
  for (let n = 0; n < 4; n++) {
    const y = .15 + n * .42;
    g.add(en(caja(2.1, .03, .5, '#c8c8d4'), 0, y, .02));
    for (let i = 0; i < 9; i++) {
      const tipo = (i + n) % 3, col = colores[(i * 3 + n) % colores.length];
      const p = tipo === 0 ? caja(.16, .28, .16, col) : tipo === 1 ? cil(.08, .08, .26, col, 12) : caja(.2, .2, .12, col);
      p.position.set(-.95 + i * .235, y + .15, .1); g.add(p);
      if (tipo !== 1) { const et = caja(.12, .06, .005, '#ffffff'); et.position.set(-.95 + i * .235, y + .15, .1 + (tipo === 0 ? .081 : .061)); g.add(et); }
    }
  }
  return g;
}
export function carrito() {
  const g = new THREE.Group();
  const malla = M('#c0c4cc', { metalness: .8, roughness: .3, wireframe: false });
  const cesta = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .55, 4, 3, 3), new THREE.MeshStandardMaterial({ color: '#c0c4cc', metalness: .8, roughness: .3, wireframe: true }));
  cesta.position.y = .75; g.add(cesta);
  g.add(en(caja(.78, .02, .53, '#9aa0aa', { metalness: .6 }), 0, .51, 0));
  const asa = cil(.025, .025, .6, '#ff5a5a', 8); asa.rotation.x = Math.PI / 2; asa.rotation.z = Math.PI / 2; asa.position.set(-.48, 1.02, 0); g.add(asa);
  [[-.3, -.22], [.3, -.22], [-.3, .22], [.3, .22]].forEach(([x, z]) => { const r = cil(.06, .06, .04, '#2a2a2a', 10); r.rotation.x = Math.PI / 2; r.position.set(x, .07, z); g.add(r); g.add(en(cil(.012, .012, .45, '#c0c4cc', 4, { metalness: .8 }), x, .3, z)); });
  g.userData.dentro = new THREE.Group(); g.userData.dentro.position.y = .6; g.add(g.userData.dentro);
  return g;
}
export function silla(color = '#ff7a3a') {
  const g = new THREE.Group();
  g.add(en(caja(.5, .05, .5, color), 0, .45, 0));
  g.add(en(caja(.5, .5, .05, color), 0, .72, -.23));
  [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]].forEach(([x, z]) => g.add(en(cil(.02, .02, .45, '#5a5a66', 6, { metalness: .7 }), x, .22, z)));
  return g;
}
export function paneton() {
  const g = new THREE.Group();
  const cuerpo = cil(.26, .24, .32, '#c98a3a', 24); cuerpo.position.y = .16; g.add(cuerpo);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(.27, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#8a4a1a', { roughness: .8 })); cupula.position.y = .32; cupula.scale.y = .55; g.add(cupula);
  for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 4), M(['#d6455d', '#3a8a3a', '#ffb000'][i % 3])); const a = rand(0, 6.28); f.position.set(Math.cos(a) * .255, rand(.06, .28), Math.sin(a) * .255); g.add(f); }
  const papel = new THREE.Mesh(new THREE.CylinderGeometry(.275, .26, .26, 24, 1, true), M('#f3e0b0', { side: THREE.DoubleSide })); papel.position.y = .13; g.add(papel);
  return g;
}
export function jugo(color = '#ffb000') {
  const g = new THREE.Group();
  g.add(en(caja(.14, .26, .1, color), 0, .13, 0));
  g.add(en(caja(.145, .08, .105, '#ffffff'), 0, .16, 0));
  const pajita = cil(.01, .01, .16, '#ffffff', 6); pajita.position.set(.03, .32, 0); pajita.rotation.z = .2; g.add(pajita);
  return g;
}
export function guardia(ctxPersonaje) { return ctxPersonaje; }

// ---------- restaurante japonés ----------
export function mesaJaponesa() {
  const g = new THREE.Group();
  g.add(en(caja(1.8, .08, 1, '#2a1a12', { roughness: .3 }), 0, .55, 0));
  [[-.8, -.4], [.8, -.4], [-.8, .4], [.8, .4]].forEach(([x, z]) => g.add(en(caja(.08, .55, .08, '#1a1010'), x, .27, z)));
  const tabla = caja(.9, .06, .35, '#c9a06a', { map: texMadera() }); tabla.position.set(0, .62, 0); g.add(tabla);
  const sushis = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Group();
    s.add(en(cil(.07, .07, .08, '#1a3a1a', 16), 0, .04, 0));
    s.add(en(cil(.062, .062, .081, '#ffffff', 16), 0, .04, 0));
    s.add(en(cil(.03, .03, .082, i % 2 ? '#ff7a5a' : '#ffb07a', 10), 0, .04, 0));
    s.position.set(-.34 + i * .135, .65, 0); g.add(s); sushis.push(s);
  }
  [-.6, .6].forEach(x => { const tz = cil(.1, .07, .14, '#f3efe6', 16); tz.position.set(x, .66, .25); g.add(tz); const te = new THREE.Mesh(new THREE.CircleGeometry(.09, 16), M('#6a8a3a')); te.rotation.x = -Math.PI / 2; te.position.set(x, .725, .25); g.add(te); });
  const soya = cil(.08, .08, .03, '#ffffff', 16); soya.position.set(.5, .6, -.25); g.add(soya);
  g.userData.sushis = sushis;
  return g;
}
export function linternaRoja() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.SphereGeometry(.25, 16, 12), M('#d6302c', { emissive: '#ff4a2a', emissiveIntensity: .6 })); p.scale.y = 1.3; g.add(p);
  [-.32, .32].forEach(y => g.add(en(cil(.12, .12, .05, '#1a1010', 12), 0, y, 0)));
  return g;
}
export function palillos() {
  const g = new THREE.Group();
  [-.025, .025].forEach(x => { const p = cil(.008, .012, .45, '#c9a06a', 6); p.position.x = x; p.rotation.x = Math.PI / 2; g.add(p); });
  return g;
}

// ---------- buffet de lujo ----------
export function mesaElegante() {
  const g = new THREE.Group();
  const mantel = cil(.95, .95, .5, '#fffaf0', 40, { roughness: .9 }); mantel.position.y = .45; g.add(mantel);
  const tapa = cil(.97, .97, .04, '#ffffff', 40); tapa.position.y = .71; g.add(tapa);
  const plato = cil(.45, .38, .04, '#ffffff', 32, { roughness: .2 }); plato.position.y = .75; g.add(plato);
  const filo = new THREE.Mesh(new THREE.TorusGeometry(.44, .012, 6, 40), M('#e8c060', { metalness: 1, roughness: .2 })); filo.rotation.x = Math.PI / 2; filo.position.y = .77; g.add(filo);
  // mucha comida en un solo plato
  const comida = new THREE.Group(); comida.position.y = .78; g.add(comida);
  for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(rand(.04, .08), 8, 6), M(['#f3d48a', '#d6455d', '#6ab04a', '#ffffff', '#c98a3a'][i % 5], { roughness: .5 })); const a = rand(0, 6.28), r = rand(0, .28); c.position.set(Math.cos(a) * r, rand(.02, .1), Math.sin(a) * r); comida.add(c); }
  const tapa2 = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#d8dce4', { metalness: 1, roughness: .15 })); tapa2.position.y = .77; g.add(tapa2);
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), M('#e8c060', { metalness: 1, roughness: .2 })); pomo.position.y = 1.2; g.add(pomo);
  [-.18, .18].forEach(x => { const c = new THREE.Group(); c.add(en(caja(.03, .02, .32, '#d8dce4', { metalness: 1, roughness: .2 }), 0, 0, 0)); c.add(en(new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), M('#d8dce4', { metalness: 1, roughness: .2 })), 0, 0, -.18)); c.position.set(x, .74, .62); c.rotation.y = x > 0 ? .2 : -.2; g.add(c); });
  [-.55, .55].forEach(x => { const copa = new THREE.Group(); copa.add(en(cil(.015, .015, .2, '#ffffff', 8, { transparent: true, opacity: .5 }), 0, .1, 0)); copa.add(en(new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#ffffff', { transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide })), 0, .28, 0)); copa.add(en(new THREE.Mesh(new THREE.CircleGeometry(.07, 12), M('#8a1a2a')), 0, .25, 0)); copa.children[2].rotation.x = -Math.PI / 2; copa.position.set(x, .73, -.3); g.add(copa); });
  g.userData.cloche = tapa2; g.userData.pomo = pomo; g.userData.comida = comida;
  return g;
}
export function candelabro() {
  const g = new THREE.Group();
  const oro = M('#e8c060', { metalness: 1, roughness: .25 });
  g.add(en(new THREE.Mesh(new THREE.TorusGeometry(.6, .03, 8, 32), oro), 0, 0, 0)); g.children[0].rotation.x = Math.PI / 2;
  g.add(en(cil(.02, .02, 1, '#e8c060', 6, { metalness: 1 }), 0, .5, 0));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const c = new THREE.Mesh(new THREE.OctahedronGeometry(.05), M('#ffffff', { transparent: true, opacity: .7, roughness: .05, emissive: '#fff2c0', emissiveIntensity: .6 })); c.position.set(Math.cos(a) * .6, -.12, Math.sin(a) * .6); g.add(c); const v = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff2c0' })); v.position.set(Math.cos(a) * .6, .06, Math.sin(a) * .6); g.add(v); }
  return g;
}
export function moneda() { const m = cil(.12, .12, .025, '#f3c84a', 20, { metalness: 1, roughness: .25 }); m.rotation.x = Math.PI / 2; return m; }

// ---------- celular ----------
export function celular(textoPantalla = 'LIVE') {
  const g = new THREE.Group();
  g.add(caja(.36, .7, .04, '#1a1a22', { roughness: .2, metalness: .4 }));
  const tex = canvasTex(180, 360, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a1a5a'); gr.addColorStop(1, '#ff4d6d'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#ff2a4a'; c.fillRect(12, 14, 74, 30); c.fillStyle = '#fff'; c.font = 'bold 22px sans-serif'; c.fillText('● ' + textoPantalla, 16, 37); c.font = '80px sans-serif'; c.textAlign = 'center'; c.fillText('🙂', W / 2, H / 2 + 20); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.32, .64), new THREE.MeshBasicMaterial({ map: tex })); p.position.z = .021; g.add(p);
  g.userData.pantalla = p;
  return g;
}
// pantalla de celular con una cara dibujada (videollamada)
export function pantallaLlamada(nombre, emoji = '👩') {
  const g = new THREE.Group();
  g.add(caja(.6, 1.1, .05, '#1a1a22', { roughness: .2, metalness: .4 }));
  const tex = canvasTex(256, 470, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a6a4a'); gr.addColorStop(1, '#1a3a2a'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.fillText(emoji, W / 2, 230); c.fillStyle = '#fff'; c.font = 'bold 26px Poppins, sans-serif'; c.fillText(nombre, W / 2, 300); c.font = '20px Poppins, sans-serif'; c.fillText('videollamada…', W / 2, 330); c.fillStyle = '#ff3a3a'; c.beginPath(); c.arc(W / 2, 410, 26, 0, 7); c.fill(); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.54, 1.02), new THREE.MeshBasicMaterial({ map: tex })); p.position.z = .03; g.add(p);
  return g;
}
export function nubeLluvia() {
  const g = new THREE.Group();
  [[0, 0, .5], [.45, -.05, .38], [-.45, -.05, .38], [.15, .2, .35]].forEach(([x, y, r]) => g.add(en(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), M('#6a7088', { roughness: .9 })), x, y, 0)));
  const gotas = [];
  for (let i = 0; i < 30; i++) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(.012, .1, 2, 4), new THREE.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: .8 })); d.position.set(rand(-.8, .8), rand(-2.2, -.3), rand(-.3, .3)); g.add(d); gotas.push(d); }
  g.userData.gotas = gotas;
  return g;
}
export function arcoiris() {
  const g = new THREE.Group();
  ['#ff4d4d', '#ff9a3d', '#ffe14d', '#6ad46a', '#4da6ff', '#8a5aff'].forEach((c, i) => { const a = new THREE.Mesh(new THREE.TorusGeometry(2 - i * .12, .06, 8, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .85 })); g.add(a); });
  return g;
}

// ---------- autos ----------
// minivan gris (como la Spin)
export function spin(color = '#5a5e66') {
  const g = new THREE.Group();
  const carroc = M(color, { metalness: .6, roughness: .35 });
  const vidrio = M('#1a2230', { metalness: .4, roughness: .08 });
  const negro = M('#1a1a1e', { roughness: .6 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.5, .62, 3.4), carroc); cuerpo.position.y = .55; g.add(cuerpo);
  const capot = new THREE.Mesh(new THREE.BoxGeometry(1.46, .2, .9), carroc); capot.position.set(0, .9, 1.15); capot.rotation.x = .12; g.add(capot);
  const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.42, .62, 2.35), carroc); cabina.position.set(0, 1.15, -.4); g.add(cabina);
  const parab = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .62), vidrio); parab.position.set(0, 1.12, .8); parab.rotation.x = -.62; g.add(parab);
  [-1, 1].forEach(s => {
    for (let k = 0; k < 3; k++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(.62, .42), vidrio); v.position.set(s * .715, 1.2, .45 - k * .72); v.rotation.y = s * Math.PI / 2; g.add(v); }
    const manija = caja(.02, .03, .14, '#c8ccd4', { metalness: 1 }); manija.position.set(s * .76, .85, .1); g.add(manija);
    const espejo = caja(.12, .1, .1, color, { metalness: .6, roughness: .35 }); espejo.position.set(s * .82, 1.02, .72); g.add(espejo);
    const moldura = caja(.02, .1, 3.2, '#2a2a2e'); moldura.position.set(s * .76, .4, 0); g.add(moldura);
  });
  const trasero = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .45), vidrio); trasero.position.set(0, 1.22, -1.58); trasero.rotation.y = Math.PI; g.add(trasero);
  [-1, 1].forEach(s => { const r = caja(.04, .05, 2.1, '#c8ccd4', { metalness: .9, roughness: .2 }); r.position.set(s * .6, 1.5, -.4); g.add(r); });
  // parrilla con franjas, faros, luces traseras
  const parrilla = caja(1.1, .26, .04, '#1a1a1e', { roughness: .4 }); parrilla.position.set(0, .62, 1.71); g.add(parrilla);
  for (let i = 0; i < 4; i++) g.add(en(caja(1.02, .015, .05, '#8a8e96', { metalness: 1, roughness: .2 }), 0, .53 + i * .06, 1.72));
  [-1, 1].forEach(s => {
    const faro = caja(.3, .1, .04, '#ffffff', { emissive: '#fff6d8', emissiveIntensity: .9 }); faro.position.set(s * .52, .82, 1.65); faro.rotation.y = s * -.15; g.add(faro);
    const tras = caja(.08, .3, .04, '#d62f2f', { emissive: '#ff2a2a', emissiveIntensity: .6 }); tras.position.set(s * .7, .95, -1.71); g.add(tras);
  });
  const paragolpes = caja(1.52, .18, .2, '#2a2a2e'); paragolpes.position.set(0, .32, 1.66); g.add(paragolpes);
  const paragolpesT = caja(1.52, .18, .2, '#2a2a2e'); paragolpesT.position.set(0, .32, -1.66); g.add(paragolpesT);
  const ruedas = [];
  [[-.72, 1.05], [.72, 1.05], [-.72, -1.1], [.72, -1.1]].forEach(([x, z]) => {
    const r = new THREE.Group();
    const llanta = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .22, 24), negro); llanta.rotation.z = Math.PI / 2; r.add(llanta);
    const rin = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .23, 10), M('#b8bcc4', { metalness: 1, roughness: .25 })); rin.rotation.z = Math.PI / 2; r.add(rin);
    const arco = new THREE.Mesh(new THREE.TorusGeometry(.36, .05, 6, 16, Math.PI), negro); arco.position.x = x > 0 ? .03 : -.03; arco.rotation.y = Math.PI / 2; r.add(arco);
    r.position.set(x, .3, z); g.add(r); ruedas.push(rin);
  });
  const luzF = new THREE.SpotLight('#fff3d0', 0, 12, .5, .5, 1.2); luzF.position.set(0, .8, 1.8); luzF.target.position.set(0, 0, 8); g.add(luzF, luzF.target);
  g.userData = { ruedas, luzF };
  return g;
}
export function autoSimple(color = '#ffffff', texto = 'UBER') {
  const g = new THREE.Group();
  g.add(en(caja(1.3, .45, 2.8, color, { metalness: .5, roughness: .35 }), 0, .45, 0));
  g.add(en(caja(1.2, .45, 1.5, color, { metalness: .5, roughness: .35 }), 0, .9, -.2));
  g.add(en(caja(1.22, .32, 1.3, '#1a2230', { roughness: .1 }), 0, .92, -.2));
  const c = cartel(texto, { w: .5, h: .16, fondo: '#111', color: '#fff' }); c.position.set(0, 1.18, -.2); g.add(c);
  [[-.62, .9], [.62, .9], [-.62, -.9], [.62, -.9]].forEach(([x, z]) => { const r = cil(.25, .25, .18, '#1a1a1a', 18); r.rotation.z = Math.PI / 2; r.position.set(x, .25, z); g.add(r); });
  [-.42, .42].forEach(x => { const t = caja(.22, .08, .03, '#d62f2f', { emissive: '#ff2a2a', emissiveIntensity: .8 }); t.position.set(x, .55, -1.41); g.add(t); });
  return g;
}

// ---------- terminal ----------
export function terminal() {
  const g = new THREE.Group();
  g.add(en(caja(4.2, 1.8, 1, '#d8d4cc'), 0, .9, -.8));
  g.add(en(caja(4.6, .15, 1.6, '#8a8e96', { metalness: .5 }), 0, 1.9, -.5));
  const letrero = cartel('TERMINAL RODOVIÁRIO', { w: 2.6, h: .35, fondo: '#1a4aa0', color: '#ffffff' }); letrero.position.set(0, 2.2, -.3); g.add(letrero);
  const puertas = [];
  [-1.3, 0, 1.3].forEach((x, i) => {
    const p = new THREE.Group();
    p.add(en(caja(.8, 1.2, .05, '#bfe6ff', { transparent: true, opacity: .45, roughness: .05, metalness: .3 }), 0, .6, 0));
    p.add(en(caja(.84, .06, .07, '#5a5e66', { metalness: .7 }), 0, 1.22, 0));
    const icono = cartel(i === 0 ? '🚫' : i === 1 ? '🚫' : '➡️ ENTRADA', { w: .6, h: .2, fondo: i === 2 ? '#2f8a5a' : '#d62f2f', color: '#fff', fuente: '700 60px Poppins, sans-serif' }); icono.position.set(0, 1.4, .03); p.add(icono);
    p.position.set(x, 0, -.27); g.add(p); puertas.push(p);
  });
  g.userData.puertas = puertas;
  return g;
}

// ---------- casa ----------
export function casaFamilia() {
  const g = new THREE.Group();
  g.add(en(caja(2.4, 1.5, 1.6, '#f3e2c4'), 0, .75, 0));
  const techo = new THREE.Mesh(new THREE.ConeGeometry(1.9, .9, 4), M('#b8483a')); techo.rotation.y = Math.PI / 4; techo.position.y = 1.95; techo.scale.set(1, 1, .75); g.add(techo);
  g.add(en(caja(.5, .9, .05, '#7a4a2a'), 0, .45, .81));
  g.add(en(new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 4), M('#f3d48a', { metalness: 1 })), .15, .45, .85));
  [[-.75, .95], [.75, .95]].forEach(([x, y]) => { g.add(en(caja(.45, .4, .05, '#ffe9a8', { emissive: '#ffcf6b', emissiveIntensity: .5 }), x, y, .81)); g.add(en(caja(.5, .05, .08, '#ffffff'), x, y - .23, .83)); });
  // portón de garaje
  g.add(en(caja(1.3, .9, .05, '#a8acb4', { metalness: .4 }), 1.9, .45, .3));
  g.add(en(caja(1.4, 1.1, 1.4, '#e6d4b4'), 1.9, .55, -.2));
  for (let i = 0; i < 5; i++) g.add(en(caja(1.3, .02, .06, '#8a8e96'), 1.9, .12 + i * .17, .33));
  // plantas
  [-1.3, 1.2].forEach(x => { const m = cil(.18, .14, .3, '#c96a3a', 12); m.position.set(x, .15, 1); g.add(m); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.25, 0), M('#3a8a3a', { flatShading: true })); p.position.set(x, .45, 1); g.add(p); });
  return g;
}

// ---------- carretera y "casi playa" ----------
export function carretera(largo = 8) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, largo), new THREE.MeshStandardMaterial({ map: texAsfalto(), roughness: .9 }));
  m.material.map.wrapS = m.material.map.wrapT = THREE.RepeatWrapping; m.material.map.repeat.set(1, largo / 2);
  m.rotation.x = -Math.PI / 2; return m;
}
export function poste() {
  const g = new THREE.Group();
  g.add(en(cil(.04, .05, 2.4, '#5a5e66', 8, { metalness: .7 }), 0, 1.2, 0));
  g.add(en(caja(.6, .04, .08, '#5a5e66', { metalness: .7 }), .28, 2.38, 0));
  const foco = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd88a' })); foco.position.set(.55, 2.33, 0); g.add(foco);
  return g;
}
export function notaMusical(color = '#ffd36b') {
  const g = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), new THREE.MeshBasicMaterial({ color })); cab.scale.set(1.3, 1, .6); g.add(cab);
  const palo = new THREE.Mesh(new THREE.BoxGeometry(.025, .42, .025), new THREE.MeshBasicMaterial({ color })); palo.position.set(.11, .2, 0); g.add(palo);
  const bandera = new THREE.Mesh(new THREE.BoxGeometry(.16, .05, .025), new THREE.MeshBasicMaterial({ color })); bandera.position.set(.18, .38, 0); bandera.rotation.z = -.5; g.add(bandera);
  return g;
}
