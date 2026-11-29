// 📖 Libro Pop-up: abre el libro, pasa las páginas y las figuras de papel se levantan con cada recuerdo
import { THREE, anim, ease, esperar, rand, sonar, base, finalNombre, volar } from '../kit.js';
import { taza, velaEncendida, ramito } from '../decor.js';
import { partirTexto } from '../util.js';

const PT = l => l === 'pt';
const W = 3.2, H = 4.2; // tamaño de una página

export default async function libro(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, { fondo: '#1a0f0a', estrellas: 0, brillo: [.22, .45, .85], niebla: new THREE.Fog('#1a0f0a', 20, 60) });
  const { escena, cam } = ctx;
  escena.add(new THREE.HemisphereLight('#ffe9cc', '#2a1408', .55));
  const lampara = new THREE.SpotLight('#ffdcaa', 45, 30, .6, .6, 1.3);
  lampara.position.set(-3, 10, 4); escena.add(lampara); escena.add(lampara.target);
  const calida = new THREE.PointLight(tema.a, 8, 14, 1.6); calida.position.set(4, 4, 3); escena.add(calida);

  // mesa
  const vetas = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d'); g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${rand(20, 60) | 0},${rand(10, 30) | 0},0,${rand(.1, .35)})`; g.lineWidth = rand(1, 4); g.beginPath(); g.moveTo(0, rand(0, 512)); g.bezierCurveTo(170, rand(0, 512), 340, rand(0, 512), 512, rand(0, 512)); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
  })();
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: vetas, roughness: .7 }));
  mesa.rotation.x = -Math.PI / 2; mesa.position.y = -.2; escena.add(mesa);
  // detalles sobre la mesa: té, vela y flores secas
  const tz = taza(); tz.position.set(5.2, -.2, 1.6); tz.rotation.y = -.6; escena.add(tz);
  const vl = velaEncendida(ctx, { alto: .9 }); vl.position.set(-5.4, -.2, -1.2); escena.add(vl);
  const vl2 = velaEncendida(ctx, { alto: .55 }); vl2.position.set(-4.7, -.2, -.4); escena.add(vl2);
  const rm = ramito(); rm.position.set(5.6, -.2, -2.4); rm.rotation.z = 1.35; rm.rotation.y = .4; escena.add(rm);
  [tz, vl, rm].forEach(o => { const s = ctx.sombra(1.1, .45); s.position.set(o.position.x, -.19, o.position.z); escena.add(s); });
  // polvo dorado en el aire
  const nP = 200, pP = new Float32Array(nP * 3);
  for (let i = 0; i < nP; i++) pP.set([rand(-8, 8), rand(0, 8), rand(-6, 6)], i * 3);
  const gP = new THREE.BufferGeometry(); gP.setAttribute('position', new THREE.BufferAttribute(pP, 3));
  escena.add(new THREE.Points(gP, new THREE.PointsMaterial({ size: .05, color: '#ffd9a0', transparent: true, opacity: .6, depthWrite: false })));
  ctx.agregar((dt, t) => { for (let i = 0; i < nP; i++) { pP[i * 3 + 1] += Math.sin(t + i) * dt * .05; } gP.attributes.position.needsUpdate = true; });

  // ---------- texturas de papel ----------
  function hoja(dibujar) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 672;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, '#f7eedb'); gr.addColorStop(1, '#efe2c6');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 672);
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(140,110,60,${rand(.02, .06)})`; g.fillRect(rand(0, 512), rand(0, 672), 2, 1); }
    g.strokeStyle = 'rgba(160,120,60,.35)'; g.lineWidth = 3; g.strokeRect(24, 24, 464, 624);
    if (dibujar) dibujar(g);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const textoPagina = (titulo, texto, num) => hoja(g => {
    g.textAlign = 'center'; g.fillStyle = tema.a; g.font = '28px Poppins, sans-serif'; g.fillText(`— ${num} —`, 256, 600);
    g.fillStyle = '#5a3418'; g.font = 'italic 44px Georgia, serif';
    partirTexto(g, titulo, 400).slice(0, 3).forEach((l, i) => g.fillText(l, 256, 110 + i * 52));
    g.fillStyle = '#6b4a2a'; g.font = '26px Georgia, serif';
    partirTexto(g, texto, 400).slice(0, 9).forEach((l, i) => g.fillText(l, 256, 300 + i * 34));
  });

  // ---------- el libro ----------
  const libroG = new THREE.Group();
  escena.add(libroG);
  const tapaMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(tema.a).multiplyScalar(.55), roughness: .55 });
  const portada = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 672;
    const g = c.getContext('2d');
    g.fillStyle = new THREE.Color(tema.a).multiplyScalar(.55).getStyle(); g.fillRect(0, 0, 512, 672);
    g.strokeStyle = '#e6c068'; g.lineWidth = 8; g.strokeRect(30, 30, 452, 612); g.lineWidth = 2; g.strokeRect(46, 46, 420, 580);
    g.fillStyle = '#f1d28a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '110px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(tema.emoji, 256, 230);
    g.font = '64px "Great Vibes", Georgia, serif';
    partirTexto(g, carta.para ? `${PT(carta.l) ? 'Para' : 'Para'} ${carta.para}` : (PT(carta.l) ? 'Nossa história' : 'Nuestra historia'), 400).slice(0, 2).forEach((l, i) => g.fillText(l, 256, 400 + i * 70));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  // bloque de hojas (derecha) y tapa trasera
  const trasera = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + .3, .08, H + .3), tapaMat);
  trasera.position.y = 0; libroG.add(trasera);
  const bloqueIzq = new THREE.Mesh(new THREE.BoxGeometry(W, .3, H), new THREE.MeshStandardMaterial({ color: '#efe2c6' }));
  bloqueIzq.position.set(-W / 2, .18, 0); libroG.add(bloqueIzq);
  const bloqueDer = bloqueIzq.clone(); bloqueDer.position.x = W / 2; libroG.add(bloqueDer);
  // páginas fijas (izquierda y derecha) donde se pinta cada doble página
  const izq = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: hoja(), roughness: .9 }));
  izq.rotation.x = -Math.PI / 2; izq.position.set(-W / 2, .34, 0); libroG.add(izq);
  const der = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: hoja(), roughness: .9 }));
  der.rotation.x = -Math.PI / 2; der.position.set(W / 2, .34, 0); libroG.add(der);

  // página que gira (bisagra en el lomo, se curva al pasar)
  function crearHojaGiratoria(frente, dorso, grosor = .01) {
    const piv = new THREE.Group(); piv.position.set(0, .36, 0);
    const geo = new THREE.PlaneGeometry(W, H, 16, 1); geo.translate(W / 2, 0, 0);
    const base = geo.attributes.position.array.slice();
    const m1 = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: frente, roughness: .85, side: THREE.FrontSide }));
    const m2 = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: dorso, roughness: .85, side: THREE.BackSide }));
    m1.rotation.x = m2.rotation.x = -Math.PI / 2;
    piv.add(m1, m2);
    piv.userData.curvar = (k) => { // k 0..1 de la vuelta
      const p = geo.attributes.position;
      const c = Math.sin(k * Math.PI) * .9;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x / W * Math.PI) * c * .35 + grosor); }
      p.needsUpdate = true; geo.computeVertexNormals();
    };
    libroG.add(piv);
    return piv;
  }
  async function pasar(piv, dur = 1.3) {
    sonar.whoosh();
    await anim(dur, k => { piv.rotation.z = k * Math.PI; piv.userData.curvar(k); }, ease.inOut);
  }

  // ---------- figuras pop-up ----------
  const papelCol = [tema.a, '#ff8fb8', '#ffc94d', '#6cc4ff', '#9b7bff'];
  function figuraPop(tipo, col) {
    const sh = new THREE.Shape();
    if (tipo === 0) { // corazón
      sh.moveTo(0, 0); sh.bezierCurveTo(-.1, .15, -.9, .55, -.9, 1.15); sh.bezierCurveTo(-.9, 1.6, -.3, 1.75, 0, 1.3); sh.bezierCurveTo(.3, 1.75, .9, 1.6, .9, 1.15); sh.bezierCurveTo(.9, .55, .1, .15, 0, 0);
    } else if (tipo === 1) { // casita
      sh.moveTo(-.9, 0); sh.lineTo(.9, 0); sh.lineTo(.9, 1); sh.lineTo(0, 1.8); sh.lineTo(-.9, 1); sh.lineTo(-.9, 0);
      const v = new THREE.Path(); v.moveTo(-.25, .2); v.lineTo(.25, .2); v.lineTo(.25, .75); v.lineTo(-.25, .75); v.lineTo(-.25, .2); sh.holes.push(v);
    } else if (tipo === 2) { // árbol
      sh.moveTo(-.15, 0); sh.lineTo(.15, 0); sh.lineTo(.15, .5); sh.lineTo(.8, .5); sh.lineTo(.2, 1.1); sh.lineTo(.6, 1.1); sh.lineTo(0, 1.9); sh.lineTo(-.6, 1.1); sh.lineTo(-.2, 1.1); sh.lineTo(-.8, .5); sh.lineTo(-.15, .5);
    } else { // castillo
      sh.moveTo(-1.1, 0); sh.lineTo(1.1, 0); sh.lineTo(1.1, 1.6); sh.lineTo(.9, 1.6); sh.lineTo(.9, 1.4); sh.lineTo(.7, 1.4); sh.lineTo(.7, 1.6); sh.lineTo(.5, 1.6); sh.lineTo(.5, 1.1); sh.lineTo(.3, 1.1); sh.lineTo(.3, 2.1); sh.lineTo(0, 2.5); sh.lineTo(-.3, 2.1); sh.lineTo(-.3, 1.1); sh.lineTo(-.5, 1.1); sh.lineTo(-.5, 1.6); sh.lineTo(-.7, 1.6); sh.lineTo(-.7, 1.4); sh.lineTo(-.9, 1.4); sh.lineTo(-.9, 1.6); sh.lineTo(-1.1, 1.6);
      const p = new THREE.Path(); p.moveTo(-.2, 0); p.lineTo(.2, 0); p.lineTo(.2, .5); p.absarc(0, .5, .2, 0, Math.PI, false); p.lineTo(-.2, 0); sh.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false });
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: .8, side: THREE.DoubleSide }));
    const piv = new THREE.Group(); piv.add(m);
    piv.rotation.x = -Math.PI / 2; // acostada
    return piv;
  }
  async function levantar(figs) {
    sonar.pop();
    await Promise.all(figs.map((f, i) => esperar(i * 120).then(() => anim(.9, k => { f.rotation.x = -Math.PI / 2 * (1 - k); }, ease.outBack))));
  }
  async function acostar(figs) { await Promise.all(figs.map(f => anim(.5, k => { f.rotation.x = -Math.PI / 2 * k; }, ease.in))); figs.forEach(f => libroG.remove(f)); }

  // ---------- historia ----------
  const lejos = () => ctx.vertical() ? 14 : 8.5;
  cam.position.set(0, 14, 10);
  ctx.mirar.set(0, 0, 0);
  // tapa (cerrada sobre la página derecha)
  const tapa = crearHojaGiratoria(portada, hoja(g => { g.fillStyle = tema.a; g.font = '30px Georgia, serif'; g.textAlign = 'center'; g.fillText(PT(carta.l) ? 'Era uma vez…' : 'Había una vez…', 256, 336); }), .06);
  tapa.userData.curvar(0);
  await volar(ctx, new THREE.Vector3(0, lejos() * .72, lejos() * .9), new THREE.Vector3(0, .6, .2), 3, ease.outQuint);

  ui.pista('📖 ' + (PT(carta.l) ? 'Toque no livro para abrir' : 'Toca el libro para abrirlo'));
  if (!opciones.prueba) await new Promise(r => { motor.alTocar = () => { motor.alTocar = null; r(); }; });
  ui.pista(null);
  // abrir la tapa
  sonar.whoosh();
  await anim(1.4, k => { tapa.rotation.z = k * Math.PI; tapa.userData.curvar(k * .5); }, ease.inOut);
  ui.puntos(carta.h.length);

  const n = carta.h.length;
  let figsActuales = [];
  for (let i = 0; i < n; i++) {
    const msg = carta.h[i];
    // la página derecha muestra el texto; la izquierda guarda la figura pop-up
    der.material.map = textoPagina(msg.t, msg.x, i + 1); der.material.needsUpdate = true;
    izq.material.map = hoja(); izq.material.needsUpdate = true;
    if (i > 0) {
      ui.pista('👉 ' + (PT(carta.l) ? 'Toque para virar a página' : 'Toca para pasar la página'));
      if (!opciones.prueba) await new Promise(r => { motor.alTocar = () => { motor.alTocar = null; r(); }; });
      ui.pista(null);
      await acostar(figsActuales);
      const hojaG = crearHojaGiratoria(textoPagina(carta.h[i - 1].t, carta.h[i - 1].x, i), hoja());
      await pasar(hojaG);
      libroG.remove(hojaG);
    }
    // figuras de esta página
    const tipo = i % 4;
    const principal = figuraPop(tipo, papelCol[i % papelCol.length]);
    principal.position.set(-W / 2, .34, .6);
    principal.scale.setScalar(.95);
    const chicas = [0, 1].map(k => { const f = figuraPop((tipo + 2 + k) % 4, papelCol[(i + k + 1) % papelCol.length]); f.scale.setScalar(.38); f.position.set(-W / 2 + (k ? 1 : -1) * 1.05, .34, 1.4); return f; });
    figsActuales = [principal, ...chicas];
    figsActuales.forEach(f => libroG.add(f));
    await levantar(figsActuales);
    ctx.fuegos.explotar(libroG.localToWorld(new THREE.Vector3(-W / 2, 1.2, .5)), tema.b, 80, 2.5);
    await ui.mensaje({ etiqueta: `📖 ${PT(carta.l) ? 'Página' : 'Página'} ${i + 1} / ${n}`, titulo: msg.t, texto: msg.x, estilo: 'abajo' });
    ui.marcarPunto(i);
  }

  // ---------- final: castillo grande + nombre ----------
  await acostar(figsActuales);
  der.material.map = hoja(g => { g.textAlign = 'center'; g.fillStyle = tema.a; g.font = '90px "Great Vibes", Georgia, serif'; g.fillText(PT(carta.l) ? 'Fim' : 'Fin', 256, 300); g.font = '60px sans-serif'; g.fillText(tema.emoji, 256, 420); });
  der.material.needsUpdate = true;
  const castillo = figuraPop(3, '#ffd36b'); castillo.scale.setScalar(1.4); castillo.position.set(-W / 2, .34, .9); libroG.add(castillo);
  await levantar([castillo]);
  sonar.campana();
  ctx.fuegos.explotar(libroG.localToWorld(new THREE.Vector3(-W / 2, 2, .5)), tema.a, 260, 5);
  await volar(ctx, new THREE.Vector3(0, 4.5, lejos() + 4), new THREE.Vector3(0, 3.5, 0), 2);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'libro', centro: new THREE.Vector3(0, 3.5, 0), dist: lejos() + 4, colores: [tema.a, '#ffd9a0', '#ffffff', tema.b] });
}
