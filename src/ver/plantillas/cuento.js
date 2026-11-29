// 📚 Cuento Animado: un libro de cuentos donde, al pasar cada página, la escena
// se levanta en 3D y los dos protagonistas (quien envía y quien recibe) la viven.
import { THREE, anim, ease, esperar, rand, sonar, base, finalNombre, volar, spriteEmoji, tocarTodos, confeti } from '../kit.js';
import { partirTexto, ajustarFuente } from '../util.js';

const PT = l => l === 'pt';
const W = 3.4, H = 4.4;     // una página
const SUELO = .36;          // altura de la superficie del libro abierto

// ambiente de cada capítulo: fondo, luz de cielo, luz de suelo, emoji y título
const CAPITULOS = [
  { fondo: '#2d5c8f', cielo: '#cfe8ff', suelo: '#5a3a1a', e: '🌳', es: 'El encuentro', pt: 'O encontro' },
  { fondo: '#155a7e', cielo: '#bff3ff', suelo: '#2a3a5a', e: '⛵', es: 'La aventura', pt: 'A aventura' },
  { fondo: '#0a0a2a', cielo: '#8e9cff', suelo: '#1a1030', e: '🌙', es: 'Noche de estrellas', pt: 'Noite de estrelas' },
  { fondo: '#5a2747', cielo: '#ffc7a0', suelo: '#3a1a20', e: '🏡', es: 'Nuestro hogar', pt: 'Nosso lar' },
  { fondo: '#3a1747', cielo: '#ffd0f0', suelo: '#2a1030', e: '💞', es: 'Para siempre', pt: 'Para sempre' }
];

export default async function cuento(motor, ui, carta, opciones) {
  const tema = carta.tema, pt = PT(carta.l), prueba = opciones.prueba;
  const ctx = base(motor, { fondo: CAPITULOS[0].fondo, estrellas: 0, brillo: [.25, .45, .85], fov: 45, reflejos: .06 });
  const { escena, cam } = ctx;
  const hemi = new THREE.HemisphereLight(CAPITULOS[0].cielo, CAPITULOS[0].suelo, .8); escena.add(hemi);
  const sol = new THREE.DirectionalLight('#fff1dc', 1.1); sol.position.set(-4, 9, 6); escena.add(sol);
  const relleno = new THREE.PointLight(tema.a, 6, 16, 1.5); relleno.position.set(4, 4, 4); escena.add(relleno);

  // cambia el ambiente con suavidad
  function ambiente(i, dur = 1.6) {
    const c = CAPITULOS[i % CAPITULOS.length];
    const f0 = escena.background.clone(), c0 = hemi.color.clone(), s0 = hemi.groundColor.clone();
    const f1 = new THREE.Color(c.fondo), c1 = new THREE.Color(c.cielo), s1 = new THREE.Color(c.suelo);
    const noche = i === 2;
    const i0 = sol.intensity, i1 = noche ? .4 : 1.1;
    return anim(dur, k => { escena.background.lerpColors(f0, f1, k); hemi.color.lerpColors(c0, c1, k); hemi.groundColor.lerpColors(s0, s1, k); sol.intensity = i0 + (i1 - i0) * k; });
  }

  // ---------- mesa y brillitos mágicos ----------
  const mesa = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: '#3a2316', roughness: .8 }));
  mesa.rotation.x = -Math.PI / 2; mesa.position.y = -.2; escena.add(mesa);
  const nB = 160, pB = new Float32Array(nB * 3), vB = [];
  for (let i = 0; i < nB; i++) { pB.set([rand(-7, 7), rand(0, 7), rand(-5, 4)], i * 3); vB.push(rand(.1, .4)); }
  const gB = new THREE.BufferGeometry(); gB.setAttribute('position', new THREE.BufferAttribute(pB, 3));
  const brillos = new THREE.Points(gB, new THREE.PointsMaterial({ size: .07, color: '#fff0b8', transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending }));
  escena.add(brillos);
  ctx.agregar((dt) => { for (let i = 0; i < nB; i++) { pB[i * 3 + 1] += vB[i] * dt; if (pB[i * 3 + 1] > 7) pB[i * 3 + 1] = 0; } gB.attributes.position.needsUpdate = true; });

  // ---------- páginas ilustradas ----------
  function hoja(dibujar, tono = '#efe3c8') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 662;
    const g = c.getContext('2d');
    g.fillStyle = tono; g.fillRect(0, 0, 512, 662);
    for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(150,110,60,${rand(.02, .05)})`; g.fillRect(rand(0, 512), rand(0, 662), 2, 1); }
    // borde de cuento con puntitos
    g.strokeStyle = tema.a; g.globalAlpha = .55; g.lineWidth = 4; g.setLineDash([2, 12]); g.lineCap = 'round';
    g.strokeRect(26, 26, 460, 610); g.setLineDash([]); g.globalAlpha = 1;
    if (dibujar) dibujar(g);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const paginaTitulo = (i, titulo) => hoja(g => {
    const cap = CAPITULOS[i % CAPITULOS.length];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = tema.a; g.font = '600 24px Poppins, sans-serif';
    g.fillText((pt ? 'CAPÍTULO ' : 'CAPÍTULO ') + (i + 1), 256, 80);
    g.font = '120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(cap.e, 256, 520);
    g.fillStyle = '#4a2a14';
    const tt = titulo || cap[pt ? 'pt' : 'es'];
    ajustarFuente(g, tt, 420, 60, '"Great Vibes", Georgia, serif');
    partirTexto(g, tt, 420).slice(0, 2).forEach((l, k) => g.fillText(l, 256, 150 + k * 64));
  });
  const paginaTexto = (texto, i) => hoja(g => {
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    const s = String(texto || '');
    // letra capital
    g.fillStyle = tema.a; g.font = 'bold 92px Georgia, serif'; g.fillText(s.charAt(0).toUpperCase(), 52, 150);
    g.fillStyle = '#5a3a1e'; g.font = '25px Georgia, serif';
    partirTexto(g, s.slice(1), 340).slice(0, 2).forEach((l, k) => g.fillText(l, 128, 96 + k * 34));
    partirTexto(g, partirTexto(g, s.slice(1), 340).slice(2).join(' '), 410).slice(0, 11).forEach((l, k) => g.fillText(l, 52, 190 + k * 34));
    g.textAlign = 'center'; g.fillStyle = tema.a; g.font = '22px Poppins, sans-serif'; g.fillText(`· ${i * 2 + 2} ·`, 256, 610);
  });

  // ---------- el libro ----------
  const libro = new THREE.Group(); escena.add(libro);
  const colTapa = new THREE.Color(tema.a).multiplyScalar(.5);
  const tapaMat = new THREE.MeshStandardMaterial({ color: colTapa, roughness: .5 });
  const trasera = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + .34, .1, H + .34), tapaMat); libro.add(trasera);
  const bloque = new THREE.MeshStandardMaterial({ color: '#f1e6cc', roughness: .9 });
  [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.BoxGeometry(W, .26, H), bloque); b.position.set(s * W / 2, .18, 0); libro.add(b); });
  const izq = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: hoja(), roughness: .9 }));
  izq.rotation.x = -Math.PI / 2; izq.position.set(-W / 2, .32, 0); libro.add(izq);
  const der = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: hoja(), roughness: .9 }));
  der.rotation.x = -Math.PI / 2; der.position.set(W / 2, .32, 0); libro.add(der);
  const lomo = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, H + .34, 12, 1, false, 0, Math.PI), tapaMat);
  lomo.rotation.x = Math.PI / 2; lomo.rotation.y = Math.PI / 2; lomo.position.y = -.05; libro.add(lomo);

  function hojaGiratoria(frente, dorso, grosor = .012, mat = null) {
    const piv = new THREE.Group(); piv.position.set(0, .34, 0);
    const geo = new THREE.PlaneGeometry(W, H, 18, 1); geo.translate(W / 2, 0, 0);
    const b = geo.attributes.position.array.slice();
    const m1 = new THREE.Mesh(geo, mat || new THREE.MeshStandardMaterial({ map: frente, roughness: .85, side: THREE.FrontSide }));
    const m2 = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: dorso, roughness: .85, side: THREE.BackSide }));
    m1.rotation.x = m2.rotation.x = -Math.PI / 2;
    piv.add(m1, m2);
    piv.userData.curvar = k => {
      const p = geo.attributes.position, c = Math.sin(k * Math.PI);
      for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.setZ(i, Math.sin(x / W * Math.PI) * c * .45 + grosor); }
      p.needsUpdate = true; geo.computeVertexNormals();
    };
    piv.userData.curvar(0);
    libro.add(piv); return piv;
  }
  // portada
  const portada = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 662;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 662); gr.addColorStop(0, colTapa.clone().multiplyScalar(1.4).getStyle()); gr.addColorStop(1, colTapa.getStyle());
    g.fillStyle = gr; g.fillRect(0, 0, 512, 662);
    g.strokeStyle = '#f3d27a'; g.lineWidth = 7; g.strokeRect(28, 28, 456, 606);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,235,170,${rand(.3, .9)})`; g.font = `${rand(12, 26) | 0}px serif`; g.fillText('✦', rand(40, 470), rand(50, 620)); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3cf';
    g.font = '600 26px Poppins, sans-serif'; g.fillText(pt ? 'UM CONTO PARA' : 'UN CUENTO PARA', 256, 150);
    const nom = carta.para || (pt ? 'você' : 'ti');
    ajustarFuente(g, nom, 420, 92, '"Great Vibes", Georgia, serif'); g.fillText(nom, 256, 240);
    g.font = '130px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText('📚', 256, 420);
    if (carta.de) { g.font = '28px Georgia, serif'; g.fillStyle = '#ffe6b0'; const d = (pt ? 'escrito por ' : 'escrito por ') + carta.de; ajustarFuente(g, d, 420, 28, 'Georgia, serif'); g.fillText(d, 256, 560); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();

  // ---------- personajes 3D ----------
  function etiqueta(texto, color) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    g.font = '600 56px Poppins, sans-serif';
    const tam = ajustarFuente(g, texto, 440, 56, 'Poppins, sans-serif', '600');
    const w = Math.min(500, g.measureText(texto).width + 60);
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); if (g.roundRect) g.roundRect((512 - w) / 2, 20, w, 88, 44); else g.rect((512 - w) / 2, 20, w, 88); g.fill();
    g.strokeStyle = color; g.lineWidth = 6; g.stroke(); g.fillStyle = '#3a1a40'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${tam}px Poppins, sans-serif`; g.fillText(texto, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    s.scale.set(1.3, .325, 1); return s;
  }
  function personaje(nombre, ropa, pelo, piel, largo) {
    const g = new THREE.Group();
    const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .55 });
    const cuerpo = new THREE.Group(); g.add(cuerpo);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.27, .32, 6, 14), mat(ropa)); torso.position.y = .62; cuerpo.add(torso);
    if (largo) { const falda = new THREE.Mesh(new THREE.ConeGeometry(.36, .42, 16, 1, true), mat(ropa)); falda.position.y = .48; cuerpo.add(falda); }
    const cabeza = new THREE.Group(); cabeza.position.y = 1.17; cuerpo.add(cabeza);
    cabeza.add(new THREE.Mesh(new THREE.SphereGeometry(.34, 22, 16), mat(piel)));
    const cab = new THREE.Mesh(new THREE.SphereGeometry(.365, 22, 12, 0, Math.PI * 2, 0, Math.PI * .5), mat(pelo)); cab.rotation.x = -.35; cab.position.y = .03; cabeza.add(cab);
    if (largo) { const cola = new THREE.Mesh(new THREE.CapsuleGeometry(.16, .34, 4, 10), mat(pelo)); cola.position.set(0, -.18, -.24); cola.rotation.x = .3; cabeza.add(cola); }
    const ojos = [-1, 1].map(s => { const o = new THREE.Mesh(new THREE.SphereGeometry(.048, 10, 8), mat('#1d1226')); o.position.set(s * .12, .02, .31); cabeza.add(o); return o; });
    [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#ff8fa6', roughness: .8, transparent: true, opacity: .7 })); m.scale.set(1, .6, .4); m.position.set(s * .2, -.08, .28); cabeza.add(m); });
    const boca = new THREE.Mesh(new THREE.TorusGeometry(.065, .016, 6, 14, Math.PI), mat('#7a2533')); boca.rotation.z = Math.PI; boca.position.set(0, -.1, .325); cabeza.add(boca);
    const brazo = s => { const p = new THREE.Group(); p.position.set(s * .32, .86, 0); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .3, 4, 8), mat(ropa)); b.position.y = -.2; p.add(b); const mano = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), mat(piel)); mano.position.y = -.4; p.add(mano); cuerpo.add(p); return p; };
    const pierna = s => { const p = new THREE.Group(); p.position.set(s * .13, .36, 0); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .18, 4, 8), mat('#3a2a4a')); b.position.y = -.17; p.add(b); const zap = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), mat('#2a1a20')); zap.scale.set(1, .6, 1.4); zap.position.set(0, -.33, .04); p.add(zap); g.add(p); return p; };
    const bI = brazo(-1), bD = brazo(1), pI = pierna(-1), pD = pierna(1);
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(.42, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .25, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = .005; g.add(sombra);
    const et = etiqueta(nombre, ropa); et.position.y = 1.95; g.add(et);
    const zona = ctx.zona(.6); zona.position.y = .8; g.add(zona);
    const u = g.userData = { modo: 'quieto', t: rand(0, 5), saludo: 0, abrazo: 0, parpadeo: rand(1, 4), alto: 0 };
    ctx.agregar(dt => {
      u.t += dt;
      const camina = u.modo === 'caminar';
      const ph = u.t * 9;
      const sw = camina ? Math.sin(ph) : 0;
      pI.rotation.x += (sw * .7 - pI.rotation.x) * .3; pD.rotation.x += (-sw * .7 - pD.rotation.x) * .3;
      cuerpo.position.y = camina ? Math.abs(Math.sin(ph)) * .06 : Math.sin(u.t * 2.2) * .015;
      cabeza.rotation.z = camina ? 0 : Math.sin(u.t * 1.3) * .06;
      // brazos: caminar, saludar o abrazar
      const abr = u.abrazo;
      const lx = -sw * .6 * (1 - abr) - 1.4 * abr, rx = sw * .6 * (1 - abr) - 1.4 * abr;
      let rz = -.35 * abr; const lz = .35 * abr;
      if (u.saludo > 0) { u.saludo -= dt; rz = 2.5 + Math.sin(u.t * 14) * .35; }
      bI.rotation.x += (lx - bI.rotation.x) * .2; bD.rotation.x += (rx - bD.rotation.x) * .2;
      bI.rotation.z += (lz - bI.rotation.z) * .2; bD.rotation.z += (rz - bD.rotation.z) * .2;
      // parpadeo
      u.parpadeo -= dt;
      const cerrado = u.parpadeo < 0 && u.parpadeo > -.13;
      ojos.forEach(o => { o.scale.y = cerrado ? .15 : 1; });
      if (u.parpadeo < -.13) u.parpadeo = rand(2, 5);
    });
    return g;
  }
  async function caminar(p, x, z, vel = 1.3) {
    const d = Math.hypot(x - p.position.x, z - p.position.z);
    if (d < .01) return;
    p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z);
    p.userData.modo = 'caminar';
    const x0 = p.position.x, z0 = p.position.z;
    await anim(d / vel, k => { p.position.x = x0 + (x - x0) * k; p.position.z = z0 + (z - z0) * k; }, ease.linear || (k => k));
    p.userData.modo = 'quieto';
    const r0 = p.rotation.y;
    await anim(.3, k => { p.rotation.y = r0 * (1 - k); });
  }
  async function saltar(p, alto = .55) {
    const y0 = p.position.y; sonar.pop();
    await anim(.55, k => { p.position.y = y0 + Math.sin(k * Math.PI) * alto; });
  }
  function corazonSube(pos) {
    const s = spriteEmoji(rand() > .5 ? '💖' : '💕', .55); s.position.copy(pos); escena.add(s);
    const y0 = pos.y;
    anim(1.6, k => { s.position.y = y0 + k * 1.6; s.material.opacity = 1 - k; s.scale.setScalar(.55 + k * .3); }).then(() => escena.remove(s));
  }

  const nomPara = carta.para || (pt ? 'Você' : 'Tú');
  const nomDe = carta.de || (pt ? 'Eu' : 'Yo');
  // mujer u hombre (si no lo eligieron: quien recibe con cabello largo, quien envía con corto)
  const ella = personaje(nomPara, tema.a, '#5a2e1a', '#ffd9bd', carta.gp !== 'm');
  const el = personaje(nomDe, tema.b, '#2a1a12', '#f3c7a0', carta.gd === 'f');
  el.scale.setScalar(1.06);
  [ella, el].forEach(p => { p.position.y = SUELO; p.visible = false; libro.add(p); });

  // ---------- piezas del escenario (se levantan como un libro pop-up) ----------
  const M = (c, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .7, flatShading: true }, extra));
  function pop(obj, x, z) { const p = new THREE.Group(); p.position.set(x, SUELO, z); p.add(obj); p.rotation.x = -Math.PI / 2; p.scale.setScalar(.001); libro.add(p); return p; }
  function arbol(tono = '#4fbf6a') {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, .8, 7), M('#7a4a28')); t.position.y = .4; g.add(t);
    [[0, 1.05, 0, .55], [.28, .85, .1, .38], [-.3, .9, -.05, .4]].forEach(([x, y, z, r]) => { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), M(tono)); f.position.set(x, y, z); g.add(f); });
    return g;
  }
  function flor(c) {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .3, 5), M('#3e9a4a')); t.position.y = .15; g.add(t);
    for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), M(c)); p.position.set(Math.cos(k * 1.26) * .06, .31, Math.sin(k * 1.26) * .06); g.add(p); }
    const cen = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 5), M('#ffd23a')); cen.position.y = .32; g.add(cen);
    return g;
  }
  function cesped(r, c = '#7bd46a') { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, .06, 28), M(c, { flatShading: false })); m.position.y = .03; return m; }
  function nube() { const g = new THREE.Group(); [[0, 0, .32], [.3, -.05, .24], [-.3, -.05, .24], [.12, .14, .22]].forEach(([x, y, r]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), M('#ffffff', { flatShading: false })); b.position.set(x, y, 0); g.add(b); }); return g; }
  function casa() {
    const g = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.1), M('#ffe2b8')); cuerpo.position.y = .55; g.add(cuerpo);
    const techo = new THREE.Mesh(new THREE.ConeGeometry(1.2, .8, 4), M('#d6455d')); techo.rotation.y = Math.PI / 4; techo.position.y = 1.5; techo.scale.set(1, 1, .8); g.add(techo);
    const chim = new THREE.Mesh(new THREE.BoxGeometry(.2, .45, .2), M('#a8384a')); chim.position.set(.4, 1.7, -.1); g.add(chim);
    const puerta = new THREE.Mesh(new THREE.BoxGeometry(.32, .55, .04), M('#8a4a2a')); puerta.position.set(0, .28, .56); g.add(puerta);
    const ventanas = [[-.48, .72], [.48, .72], [0, 1.6]].map(([x, y], k) => {
      const v = new THREE.Mesh(new THREE.BoxGeometry(k === 2 ? .26 : .32, k === 2 ? .26 : .3, .04), new THREE.MeshStandardMaterial({ color: '#3a3050', emissive: '#ffcf6b', emissiveIntensity: 0, roughness: .4 }));
      v.position.set(x, y, k === 2 ? .45 : .56); if (k === 2) v.rotation.x = -.6; g.add(v);
      const zona = ctx.zona(.28); zona.position.copy(v.position); g.add(zona); v.userData.zonaRef = zona;
      return v;
    });
    g.userData = { ventanas, chim };
    return g;
  }
  function barco() {
    const g = new THREE.Group();
    const casco = new THREE.Mesh(new THREE.CylinderGeometry(.55, .38, .3, 4, 1), M('#a4623a')); casco.rotation.y = Math.PI / 4; casco.scale.set(1.5, 1, .7); casco.position.y = .15; g.add(casco);
    const mastil = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.1, 6), M('#6b3d22')); mastil.position.y = .8; g.add(mastil);
    const vela = new THREE.Shape(); vela.moveTo(0, 0); vela.lineTo(.6, 0); vela.lineTo(0, .85); vela.lineTo(0, 0);
    const v = new THREE.Mesh(new THREE.ShapeGeometry(vela), M('#fff7e6', { side: THREE.DoubleSide })); v.position.set(.03, .38, 0); g.add(v);
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(.22, .12), M(tema.a, { side: THREE.DoubleSide })); ban.position.set(.12, 1.3, 0); g.add(ban);
    return g;
  }
  function mar() {
    const geo = new THREE.CircleGeometry(2.3, 48, 0, Math.PI * 2); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#3fb6e6', roughness: .25, metalness: .1, transparent: true, opacity: .92 }));
    const p = geo.attributes.position, b = p.array.slice();
    m.userData.tick = t => { for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = b[i * 3 + 2]; p.setY(i, .05 + Math.sin(x * 3 + t * 2) * .03 + Math.cos(z * 4 + t * 1.6) * .025); } p.needsUpdate = true; };
    return m;
  }
  function colina() { const m = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#2f6a4a', { flatShading: false })); m.scale.set(1.4, .45, 1); return m; }
  function luna() { const g = new THREE.Group(); const l = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 16), new THREE.MeshStandardMaterial({ color: '#fff6d6', emissive: '#ffefb0', emissiveIntensity: .9 })); g.add(l); const h = ctx.halo('#fff2c0', 3, .5); g.add(h); return g; }
  function globoCorazon() {
    const g = new THREE.Group();
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(-.1, .15, -.9, .55, -.9, 1.15); sh.bezierCurveTo(-.9, 1.6, -.3, 1.75, 0, 1.3); sh.bezierCurveTo(.3, 1.75, .9, 1.6, .9, 1.15); sh.bezierCurveTo(.9, .55, .1, .15, 0, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .25, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3 }); geo.center();
    const c = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: tema.a, roughness: .3, emissive: tema.a, emissiveIntensity: .25 })); c.scale.setScalar(.55); c.position.y = 2.3; g.add(c);
    const hilo = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1.5, 4), M('#ffffff')); hilo.position.y = 1.35; g.add(hilo);
    const zona = ctx.zona(.6); zona.position.y = 2.3; g.add(zona);
    g.userData.corazon = c;
    return g;
  }
  function tocable(emoji, tam = .55) { const g = new THREE.Group(); const s = spriteEmoji(emoji, tam); g.add(s); const z = ctx.zona(tam * .6); g.add(z); g.userData.sprite = s; return g; }

  async function levantar(piezas) {
    sonar.whoosh();
    await Promise.all(piezas.map((p, i) => esperar(i * 110).then(() => anim(.85, k => { p.rotation.x = -Math.PI / 2 * (1 - k); p.scale.setScalar(Math.max(.001, k)); }, ease.outBack))));
  }
  async function guardar(piezas) {
    await Promise.all(piezas.map((p, i) => esperar(i * 50).then(() => anim(.5, k => { p.rotation.x = -Math.PI / 2 * k; p.scale.setScalar(Math.max(.001, 1 - k)); }, ease.in))));
    piezas.forEach(p => libro.remove(p));
  }
  async function aparecer(p, x, z) {
    p.position.set(x, SUELO + 1.2, z); p.rotation.y = 0; p.scale.setScalar(.001); p.visible = true;
    sonar.pop();
    await anim(.7, k => { p.position.y = SUELO + 1.2 * (1 - k); p.scale.setScalar(Math.max(.001, k)); }, ease.outBack);
  }
  const ocultar = (...ps) => Promise.all(ps.map(p => anim(.35, k => p.scale.setScalar(Math.max(.001, 1 - k)), ease.in).then(() => { p.visible = false; })));

  // espera tocar la pantalla o deslizar hacia la izquierda
  function esperarPasar() {
    if (prueba) return esperar(300);
    return new Promise(r => {
      let acum = 0;
      const fin = () => { motor.alTocar = null; motor.alArrastrar = null; r(); };
      motor.alTocar = fin;
      motor.alArrastrar = dx => { acum += dx; if (acum < -60) fin(); };
    });
  }
  async function pasarPagina(textoAnterior, iAnterior) {
    const hojaG = hojaGiratoria(paginaTexto(textoAnterior, iAnterior), hoja());
    sonar.whoosh();
    await anim(1.2, k => { hojaG.rotation.z = k * Math.PI; hojaG.userData.curvar(k); }, ease.inOut);
    libro.remove(hojaG);
  }

  // ---------- las 5 escenas ----------
  const tick = [];
  ctx.agregar((dt, t) => tick.forEach(f => f(dt, t)));
  const quitarTicks = () => { tick.length = 0; };

  const ESCENAS = [
    // 0 · el encuentro en el parque
    async () => {
      const piezas = [pop(cesped(2.6), 0, -.2), pop(arbol(), -2.1, -1.3), pop(arbol('#69c86a'), 2.2, -1.1), pop(arbol('#3daa5c'), -.6, -1.7)];
      ['#ff6b8a', '#ffd23a', '#b48cff', '#ff9a3d', '#6cc4ff', '#ff6b8a', '#ffffff'].forEach((c, k) => piezas.push(pop(flor(c), rand(-2.4, 2.4), rand(.3, 1.6) * (k % 2 ? 1 : -.6))));
      const n1 = pop(nube(), -1.2, -1.8); n1.children[0].position.y = 2.4; const n2 = pop(nube(), 1.4, -1.9); n2.children[0].position.y = 2.7; piezas.push(n1, n2);
      tick.push((dt, t) => { n1.children[0].position.x = Math.sin(t * .3) * .4; n2.children[0].position.x = Math.cos(t * .25) * .4; });
      await levantar(piezas);
      // cada uno llega desde un lado y se encuentran
      await Promise.all([aparecer(ella, -2.6, .9), aparecer(el, 2.6, .9)]);
      await Promise.all([caminar(ella, -.55, .7), caminar(el, .55, .7)]);
      ella.rotation.y = .5; el.rotation.y = -.5;
      ui.pista('👋 ' + (pt ? `Toque em ${nomPara} e em ${nomDe} para cumprimentar` : `Toca a ${nomPara} y a ${nomDe} para saludar`));
      await tocarTodos(motor, [ella, el], async p => {
        p.userData.saludo = 1.4; corazonSube(p.localToWorld(new THREE.Vector3(0, 2.2, 0))); await saltar(p);
      }, { prueba });
      ui.pista(null);
      return piezas;
    },
    // 1 · la aventura en barco
    async () => {
      const agua = mar(); const piezas = [pop(agua, 0, -.2)];
      const bote = barco(); const pb = pop(bote, 0, -.2); piezas.push(pb);
      const isla = new THREE.Group(); const arena = new THREE.Mesh(new THREE.SphereGeometry(.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffe0a0', { flatShading: false })); arena.scale.y = .4; isla.add(arena);
      const palma = arbol('#3fbf7a'); palma.scale.setScalar(.7); isla.add(palma); piezas.push(pop(isla, 2.0, -1.4));
      await levantar(piezas);
      // los dos suben al barco
      [ella, el].forEach(p => { p.visible = false; });
      bote.add(ella, el); ella.position.set(-.28, .25, .05); el.position.set(.3, .25, -.05); ella.rotation.y = el.rotation.y = 0;
      ella.scale.setScalar(.001); el.scale.setScalar(.001); ella.visible = el.visible = true;
      sonar.pop();
      await anim(.6, k => { ella.scale.setScalar(Math.max(.001, k * .7)); el.scale.setScalar(Math.max(.001, k * .74)); }, ease.outBack);
      tick.push((dt, t) => { agua.userData.tick(t); bote.position.set(Math.sin(t * .4) * 1.1, Math.sin(t * 2) * .04 + .05, Math.cos(t * .4) * .5); bote.rotation.y = Math.cos(t * .4) * .8 + Math.PI / 2 * 0; bote.rotation.z = Math.sin(t * 1.7) * .06; });
      // peces para tocar
      const peces = [-1.5, .2, 1.6].map((x, k) => { const f = tocable(['🐟', '🐠', '🐡'][k], .6); f.position.set(x, SUELO + .35, .9 + (k % 2) * .4); libro.add(f); return f; });
      peces.forEach((f, k) => tick.push((dt, t) => { if (!f.userData.salto) f.position.y = SUELO + .3 + Math.sin(t * 2.4 + k) * .08; }));
      ui.pista('🐟 ' + (pt ? 'Toque nos peixinhos' : 'Toca los pececitos'));
      await tocarTodos(motor, peces, async f => {
        f.userData.salto = true; sonar.gota ? sonar.gota() : sonar.pop();
        const x0 = f.position.x, y0 = f.position.y;
        await anim(.9, k => { f.position.y = y0 + Math.sin(k * Math.PI) * 1.4; f.position.x = x0 + k * .6; f.userData.sprite.material.rotation = k * Math.PI * 2; });
        ctx.fuegos.explotar(f.getWorldPosition(new THREE.Vector3()), '#9be8ff', 60, 2.2);
        libro.remove(f);
      }, { prueba });
      ui.pista(null);
      return piezas;
    },
    // 2 · noche de estrellas en la colina
    async () => {
      const piezas = [pop(colina(), 0, -.4), pop(luna(), 2.3, -1.9)];
      piezas[1].children[0].position.y = 3;
      await levantar(piezas);
      [ella, el].forEach(p => libro.add(p));
      ella.scale.setScalar(1); el.scale.setScalar(1.06);
      await Promise.all([aparecer(ella, -.4, .1), aparecer(el, .4, .1)]);
      ella.position.y = el.position.y = SUELO + .66; ella.rotation.y = .25; el.rotation.y = -.25;
      // estrellas fugaces
      const estrellas = [[-2.2, 3.2], [0, 3.8], [2, 3.3]].map(([x, y], k) => {
        const s = tocable('⭐', .6); s.add(ctx.halo('#ffe9a0', 1.4, .6)); s.position.set(x, y, -1 + k * .3); libro.add(s); return s;
      });
      estrellas.forEach((s, k) => { const x0 = s.position.x; tick.push((dt, t) => { s.position.x = x0 + Math.sin(t * .7 + k * 2) * .35; s.position.y += Math.sin(t * 1.4 + k) * .002; }); });
      ui.pista('🌠 ' + (pt ? 'Toque nas estrelas e faça um pedido' : 'Toca las estrellas y pide un deseo'));
      await tocarTodos(motor, estrellas, async (s, k) => {
        sonar.brillo(); const pos = s.getWorldPosition(new THREE.Vector3());
        ctx.fuegos.explotar(pos, [tema.a, '#ffe9a0', tema.b][k % 3], 180, 4);
        [ella, el][k % 2].userData.saludo = 1;
        await anim(.4, kk => s.scale.setScalar(Math.max(.001, 1 - kk)));
        libro.remove(s);
      }, { prueba });
      ui.pista(null);
      return piezas;
    },
    // 3 · nuestro hogar
    async () => {
      const ca = casa();
      const piezas = [pop(cesped(2.5, '#8bd47a'), 0, -.2), pop(ca, 0, -1), pop(arbol('#59b86a'), -2.2, -1.2), pop(flor('#ff6b8a'), 1.2, .2), pop(flor('#ffd23a'), 1.5, .5), pop(flor('#b48cff'), -1.4, .4)];
      await levantar(piezas);
      [ella, el].forEach(p => libro.add(p));
      ella.scale.setScalar(1); el.scale.setScalar(1.06);
      await Promise.all([aparecer(ella, -1.6, 1.2), aparecer(el, 1.6, 1.2)]);
      await Promise.all([caminar(ella, -.5, .4), caminar(el, .5, .4)]);
      // humo de la chimenea
      const humo = [];
      tick.push((dt, t) => {
        if (Math.random() < dt * 3) { const h = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshStandardMaterial({ color: '#e8e2f0', transparent: true, opacity: .7 })); h.position.set(.4, 2.05, -.1); h.userData.v = 0; ca.add(h); humo.push(h); }
        for (let i = humo.length - 1; i >= 0; i--) { const h = humo[i]; h.userData.v += dt; h.position.y += dt * .5; h.position.x += Math.sin(t + i) * dt * .2; h.scale.setScalar(1 + h.userData.v); h.material.opacity = .7 * (1 - h.userData.v / 2.5); if (h.userData.v > 2.5) { ca.remove(h); humo.splice(i, 1); } }
      });
      const { ventanas } = ca.userData;
      ui.pista('💡 ' + (pt ? 'Toque nas janelas para acender as luzes' : 'Toca las ventanas para encender las luces'));
      const zonas = ventanas.map(v => { const g = new THREE.Group(); g.add(v.userData.zonaRef); ca.add(g); g.userData.v = v; return g; });
      await tocarTodos(motor, zonas, async g => {
        sonar.campana ? sonar.campana() : sonar.brillo();
        await anim(.5, k => { g.userData.v.material.emissiveIntensity = k * 1.6; });
        ctx.fuegos.explotar(g.userData.v.getWorldPosition(new THREE.Vector3()), '#ffcf6b', 50, 1.5);
      }, { prueba });
      ella.userData.saludo = el.userData.saludo = 1.2;
      ui.pista(null);
      return piezas;
    },
    // 4 · para siempre: un abrazo y un globo de corazón
    async () => {
      const piezas = [pop(cesped(2.6, '#ff9fc4'), 0, -.2)];
      for (let k = 0; k < 10; k++) piezas.push(pop(flor(['#ffffff', '#ffd23a', tema.a][k % 3]), Math.cos(k * .63) * 2.1, Math.sin(k * .63) * 1.3 - .3));
      const gl = globoCorazon(); piezas.push(pop(gl, 0, -.4));
      await levantar(piezas);
      [ella, el].forEach(p => libro.add(p));
      ella.scale.setScalar(1); el.scale.setScalar(1.06);
      await Promise.all([aparecer(ella, -1.5, .7), aparecer(el, 1.5, .7)]);
      await Promise.all([caminar(ella, -.33, .55, 1), caminar(el, .33, .55, 1)]);
      ella.rotation.y = 1.1; el.rotation.y = -1.1;
      await anim(.6, k => { ella.userData.abrazo = el.userData.abrazo = k; });
      corazonSube(new THREE.Vector3(0, 2.4, .9)); corazonSube(new THREE.Vector3(.2, 2.2, .9));
      tick.push((dt, t) => { gl.userData.corazon.rotation.y = Math.sin(t * 1.2) * .5; gl.userData.corazon.position.y = 2.3 + Math.sin(t * 1.8) * .08; });
      ui.pista('💗 ' + (pt ? 'Toque no coração' : 'Toca el corazón'));
      await tocarTodos(motor, [gl], async () => {
        const pos = gl.userData.corazon.getWorldPosition(new THREE.Vector3());
        sonar.acierto ? sonar.acierto() : sonar.pop();
        await anim(.5, k => gl.userData.corazon.scale.setScalar(.55 + Math.sin(k * Math.PI) * .25));
        confeti(ctx, pos, [tema.a, tema.b, '#ffffff', '#ffd23a'], 260, 10);
        ctx.fuegos.explotar(pos, tema.a, 260, 5);
      }, { prueba });
      ui.pista(null);
      return piezas;
    }
  ];

  // ---------- la historia ----------
  const lejos = () => ctx.vertical() ? 15.5 : 9.5;
  const vistaEscena = () => new THREE.Vector3(0, lejos() * .55, lejos());
  cam.position.set(0, 16, 12); ctx.mirar.set(0, 0, 0);
  const tapa = hojaGiratoria(portada, hoja(g => { g.textAlign = 'center'; g.fillStyle = tema.a; g.font = 'italic 34px Georgia, serif'; g.fillText(pt ? 'Era uma vez…' : 'Había una vez…', 256, 250);
    const quien = (gn, nom) => pt ? (gn === 'f' ? `uma garota chamada ${nom}` : gn === 'm' ? `um garoto chamado ${nom}` : nom) : (gn === 'f' ? `una chica llamada ${nom}` : gn === 'm' ? `un chico llamado ${nom}` : nom);
    g.fillStyle = '#5a3a1e'; g.font = '26px Georgia, serif';
    const frase = carta.para ? (pt ? `${quien(carta.gp, carta.para)} e ${quien(carta.gd, carta.de || 'alguém especial')}…` : `${quien(carta.gp, carta.para)} y ${quien(carta.gd, carta.de || 'alguien especial')}…`) : '';
    partirTexto(g, frase, 400).slice(0, 4).forEach((l, k) => g.fillText(l, 256, 320 + k * 36)); }), .07, new THREE.MeshStandardMaterial({ map: portada, roughness: .5 }));
  await volar(ctx, new THREE.Vector3(0, lejos() * .8, lejos() * .75), new THREE.Vector3(0, .4, 0), 3, ease.outQuint);
  ui.pista('📚 ' + (pt ? 'Toque no livro para começar o conto' : 'Toca el libro para empezar el cuento'));
  if (!prueba) await new Promise(r => { motor.alTocar = () => { motor.alTocar = null; r(); }; });
  ui.pista(null);
  sonar.whoosh();
  await anim(1.5, k => { tapa.rotation.z = k * Math.PI; tapa.userData.curvar(k * .5); }, ease.inOut);
  ui.puntos(carta.h.length);

  const n = carta.h.length;
  let piezas = [];
  for (let i = 0; i < n; i++) {
    const msg = carta.h[i];
    izq.material.map = paginaTitulo(i, msg.t); izq.material.needsUpdate = true;
    der.material.map = paginaTexto(msg.x, i); der.material.needsUpdate = true;
    if (i > 0) {
      ui.pista('👉 ' + (pt ? 'Toque ou deslize para virar a página' : 'Toca o desliza para pasar la página'));
      await esperarPasar();
      ui.pista(null);
      quitarTicks();
      await Promise.all([guardar(piezas), ocultar(ella, el)]);
      ella.userData.abrazo = el.userData.abrazo = 0;
      if (ella.parent !== libro) { libro.add(ella); libro.add(el); }
      // la página anterior gira con su texto
      izq.material.map = paginaTitulo(i, msg.t); izq.material.needsUpdate = true;
      await pasarPagina(carta.h[i - 1].x, i - 1);
    }
    ambiente(i);
    volar(ctx, vistaEscena(), new THREE.Vector3(0, 1.1, 0), 1.6);
    piezas = await ESCENAS[i % ESCENAS.length]();
    await ui.mensaje({ etiqueta: `📚 ${pt ? 'Capítulo' : 'Capítulo'} ${i + 1} / ${n}`, titulo: msg.t, texto: msg.x, estilo: 'abajo' });
    ui.marcarPunto(i);
  }

  // ---------- fin ----------
  quitarTicks();
  await Promise.all([guardar(piezas), ocultar(ella, el)]);
  izq.material.map = hoja(g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tema.a; g.font = '110px "Great Vibes", Georgia, serif'; g.fillText(pt ? 'Fim' : 'Fin', 256, 280); g.font = '70px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(tema.emoji, 256, 420); });
  izq.material.needsUpdate = true;
  der.material.map = hoja(g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a3a1e'; g.font = 'italic 34px Georgia, serif'; g.fillText(pt ? '…e viveram' : '…y vivieron', 256, 280); g.fillText(pt ? 'felizes para sempre' : 'felices para siempre', 256, 330); g.font = '60px sans-serif'; g.fillText('💞', 256, 440); });
  der.material.needsUpdate = true;
  ambiente(4);
  ella.userData.abrazo = el.userData.abrazo = 0;
  [ella, el].forEach(p => { if (p.parent !== libro) libro.add(p); });
  await Promise.all([aparecer(ella, -.5, 1), aparecer(el, .5, 1)]);
  ella.userData.saludo = el.userData.saludo = 2;
  sonar.campana();
  ctx.fuegos.explotar(new THREE.Vector3(0, 2.5, 0), tema.a, 260, 5);
  await volar(ctx, new THREE.Vector3(0, 4.5, lejos() + 4), new THREE.Vector3(0, 3.5, 0), 2);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'infinito', centro: new THREE.Vector3(0, 3.5, 0), dist: lejos() + 4, colores: [tema.a, '#ffd9a0', '#ffffff', tema.b] });
}
