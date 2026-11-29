// ✨ Constelaciones: une estrellas con el dedo para dibujar figuras; cada figura revela un mensaje
import { THREE, anim, ease, esperar, rand, sonar, base, finalNombre, volar, spriteEmoji } from '../kit.js';

const PT = l => l === 'pt';

// figuras (coordenadas -1..1) que se dibujan en orden
const FIGURAS = [
  { e: '❤️', p: [[0, -.85], [-.7, -.1], [-.75, .45], [-.4, .75], [0, .45], [.4, .75], [.75, .45], [.7, -.1], [0, -.85]] },
  { e: '⭐', p: [[0, .9], [.25, .25], [.9, .25], [.4, -.15], [.6, -.85], [0, -.42], [-.6, -.85], [-.4, -.15], [-.9, .25], [-.25, .25], [0, .9]] },
  { e: '🌙', p: [[.2, .9], [-.35, .7], [-.7, .25], [-.75, -.25], [-.45, -.7], [.1, -.9], [-.15, -.45], [-.25, 0], [-.1, .45], [.2, .9]] },
  { e: '🦋', p: [[0, .5], [-.6, .9], [-.85, .3], [-.3, 0], [-.7, -.6], [0, -.3], [.7, -.6], [.3, 0], [.85, .3], [.6, .9], [0, .5]] },
  { e: '🎁', p: [[-.7, -.8], [.7, -.8], [.7, .3], [-.7, .3], [-.7, -.8], [0, -.8], [0, .3], [-.4, .75], [0, .3], [.4, .75]] }
];

export default async function estrellas(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, {
    fondo: '#03040f', estrellas: 3200, radioEstrellas: 260, brillo: [.55, .5, .45],
    nebulosas: [['#2340a0', -60, 30, -160, 300], [tema.c, 70, -20, -180, 260], ['#5a1f8a', 0, 60, -200, 280]]
  });
  const { escena, cam } = ctx;
  ctx.parallax = .4;
  cam.position.set(0, 0, 40);
  ctx.mirar.set(0, 0, 0);
  const D = 16; // distancia de las figuras
  const tb = ctx.halo('#fff', 1).material.map;

  // Vía Láctea: una banda de polvo de estrellas que cruza el cielo
  {
    const nV = Math.round(9000 * Math.max(.5, motor.q.mult)), pV = new Float32Array(nV * 3), cV = new Float32Array(nV * 3);
    const cA = new THREE.Color('#cfd8ff'), cB = new THREE.Color('#ffd9b8'), cC = new THREE.Color(tema.c), tmp = new THREE.Color();
    for (let i = 0; i < nV; i++) {
      const x = rand(-180, 180), ancho = 14 * Math.exp(-Math.pow(x / 160, 2)) + 4;
      const off = (Math.random() + Math.random() + Math.random() - 1.5) * ancho;
      pV.set([x, x * .38 + off, -140 + rand(-20, 20)], i * 3);
      tmp.copy(Math.random() < .5 ? cA : cB).lerp(cC, Math.random() * .3); cV.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    const gV = new THREE.BufferGeometry(); gV.setAttribute('position', new THREE.BufferAttribute(pV, 3)); gV.setAttribute('color', new THREE.BufferAttribute(cV, 3));
    const via = new THREE.Points(gV, new THREE.PointsMaterial({ size: .5, vertexColors: true, map: tb, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    escena.add(via);
    // nubes de polvo oscuro y brillante sobre la banda
    for (let i = 0; i < 7; i++) { const h = ctx.halo(i % 2 ? '#8fa8ff' : '#ffb38a', rand(30, 60), .12); const x = rand(-140, 140); h.position.set(x, x * .38 + rand(-6, 6), -150); escena.add(h); }
    // un planeta con anillo a lo lejos
    const planeta = new THREE.Group();
    const esfera = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 24), new THREE.MeshStandardMaterial({ color: '#c99a6a', roughness: .8, emissive: '#3a2010', emissiveIntensity: .4 }));
    const anillo = new THREE.Mesh(new THREE.RingGeometry(4, 6.2, 64), new THREE.MeshBasicMaterial({ color: '#e8d0a8', transparent: true, opacity: .45, side: THREE.DoubleSide }));
    anillo.rotation.x = 1.2; planeta.add(esfera, anillo);
    const luzP = new THREE.DirectionalLight('#ffe6c8', 1.2); luzP.position.set(-30, 20, 10); escena.add(luzP);
    planeta.position.set(-42, 22, -90); escena.add(planeta);
    ctx.agregar((dt) => { planeta.rotation.y += dt * .05; });
  }

  // estrellas fugaces de fondo
  ctx.agregar((dt, t) => {
    if (Math.random() < dt * .25) {
      const p = new THREE.Vector3(rand(-40, 40), rand(10, 30), -60);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tb, color: '#cfe0ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.scale.set(6, .25, 1); s.material.rotation = -.5; s.position.copy(p); escena.add(s);
      anim(1.2, k => { s.position.set(p.x + k * 30, p.y - k * 16, p.z); s.material.opacity = 1 - k; }, ease.out).then(() => escena.remove(s));
    }
  });

  const figuras = carta.h.map((msg, i) => FIGURAS[i % FIGURAS.length]);
  await volar(ctx, new THREE.Vector3(0, 0, D), new THREE.Vector3(0, 0, 0), 3, ease.outQuint);

  const proyectar = new THREE.Vector3();
  const aPantalla = (p) => { proyectar.copy(p).project(cam); return { x: (proyectar.x + 1) / 2 * innerWidth, y: (1 - proyectar.y) / 2 * innerHeight }; };
  const aMundo = (x, y) => {
    const v = new THREE.Vector3(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1, .5).unproject(cam);
    const dir = v.sub(cam.position).normalize();
    return cam.position.clone().add(dir.multiplyScalar(-cam.position.z / dir.z));
  };

  ui.puntos(carta.h.length);
  for (let fi = 0; fi < carta.h.length; fi++) {
    const fig = figuras[fi];
    const msg = carta.h[fi];
    const vis = ctx.visible(D);
    const esc = Math.min(vis.hw * .72, vis.hh * .55, 6);
    const grupo = new THREE.Group();
    escena.add(grupo);
    // nodos
    const nodos = fig.p.map(([x, y], k) => {
      if (k > 0 && x === fig.p[0][0] && y === fig.p[0][1] && k === fig.p.length - 1) return null; // cierre
      const g = new THREE.Group();
      g.position.set(x * esc, y * esc + (ctx.vertical() ? 1.2 : 0), 0);
      const nucleo = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: tb, color: '#bcd4ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 }));
      h.scale.setScalar(1.4);
      g.add(nucleo, h);
      g.userData = { h, k };
      g.scale.setScalar(.001);
      grupo.add(g);
      setTimeout(() => anim(.6, q => g.scale.setScalar(Math.max(.001, q)), ease.outBack), k * 90);
      return g;
    });
    const orden = fig.p.map((_, k) => nodos[k] || nodos[0]);
    // líneas hechas y la que sigue al dedo
    const lineaMat = new THREE.LineBasicMaterial({ color: tema.b, transparent: true, opacity: .95 });
    const hechas = new THREE.BufferGeometry().setFromPoints(orden.map(n => n.position));
    hechas.setDrawRange(0, 1);
    const linea = new THREE.Line(hechas, lineaMat); grupo.add(linea);
    const guiaGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const guia = new THREE.Line(guiaGeo, new THREE.LineDashedMaterial({ color: '#ffffff', dashSize: .2, gapSize: .15, transparent: true, opacity: .6 }));
    guia.visible = false; grupo.add(guia);
    await esperar(fig.p.length * 90 + 500);

    ui.hud(`✨ ${fi + 1} / ${carta.h.length}`, (PT(carta.l) ? 'Ligue as estrelas: comece na que pisca' : 'Une las estrellas: empieza en la que parpadea'), `0 / ${orden.length - 1}`);
    let actual = 0;
    let latido = 0;
    const qL = ctx.agregar((dt, t) => {
      latido += dt;
      orden.forEach((n, k) => { n.userData.h.material.opacity = k === actual + (actual < orden.length - 1 ? 1 : 0) || k === actual ? .5 + Math.sin(t * 8) * .5 : .7; });
      const sig = orden[Math.min(actual + 1, orden.length - 1)];
      sig.userData.h.scale.setScalar(1.4 + Math.sin(t * 8) * .4);
    });
    await new Promise(resolve => {
      let limpiar = () => {};
      const unir = () => {
        actual++;
        hechas.setDrawRange(0, actual + 1);
        sonar.gota();
        ctx.fuegos.explotar(orden[actual].getWorldPosition(new THREE.Vector3()), tema.b, 30, 1.5);
        ui.hudContador(`${actual} / ${orden.length - 1}`);
        try { navigator.vibrate && navigator.vibrate(10); } catch (e) { /* nada */ }
        if (actual >= orden.length - 1) { limpiar(); resolve(); }
      };
      if (opciones.prueba) { const iv = setInterval(() => { unir(); if (actual >= orden.length - 1) clearInterval(iv); }, 200); return; }
      let dibujando = false;
      const radio = 38;
      const cerca = (n, e) => { const p = aPantalla(n.getWorldPosition(new THREE.Vector3())); return Math.hypot(p.x - e.clientX, p.y - e.clientY) < radio; };
      const down = e => {
        if (cerca(orden[actual], e)) dibujando = true;
        else if (cerca(orden[actual + 1], e)) unir(); // también se puede tocar estrella por estrella
      };
      const move = e => {
        if (!dibujando) return;
        const w = aMundo(e.clientX, e.clientY);
        guia.visible = true;
        const a = orden[actual].getWorldPosition(new THREE.Vector3());
        guiaGeo.setFromPoints([a, w]); guia.computeLineDistances();
        if (cerca(orden[actual + 1], e)) unir();
      };
      const up = () => { dibujando = false; guia.visible = false; };
      motor.canvas.addEventListener('pointerdown', down);
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      limpiar = () => { motor.canvas.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); guia.visible = false; };
    });
    qL();
    ui.hud(null);
    // la figura brilla y aparece su dibujo
    sonar.acierto();
    lineaMat.color.set(tema.a);
    const figura = spriteEmoji(fig.e, esc * 1.6);
    figura.position.set(0, ctx.vertical() ? 1.2 : 0, -.5);
    figura.material.opacity = 0;
    grupo.add(figura);
    await anim(1, k => { figura.material.opacity = k * .35; grupo.scale.setScalar(1 + k * .06); });
    ctx.fuegos.explotar(new THREE.Vector3(0, 0, 0), tema.a, 200, 6);
    await ui.mensaje({ etiqueta: `${fig.e} ${PT(carta.l) ? 'Constelação' : 'Constelación'} ${fi + 1} / ${carta.h.length}`, titulo: msg.t, texto: msg.x, estilo: 'abajo' });
    ui.marcarPunto(fi);
    // sube al cielo y deja lugar a la siguiente
    sonar.whoosh();
    await anim(1.2, k => { grupo.position.set((fi - 1) * 10 * k, 12 * k, -30 * k); grupo.scale.setScalar(1.06 - k * .5); }, ease.inOut);
  }

  // ---------- final: estrella fugaz y su nombre ----------
  const fugaz = new THREE.Sprite(new THREE.SpriteMaterial({ map: tb, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  fugaz.scale.set(10, .6, 1); fugaz.material.rotation = -.35; escena.add(fugaz);
  sonar.brillo();
  await anim(1.4, k => { fugaz.position.set(-30 + k * 60, 14 - k * 18, -10); ctx.fuegos.explotar(fugaz.position, '#ffffff', 6, .6); }, ease.inOut);
  escena.remove(fugaz);
  await volar(ctx, new THREE.Vector3(0, 2, 22), new THREE.Vector3(0, 2, 0), 1.6);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'estrella', centro: new THREE.Vector3(0, 2, 0), dist: 22, colores: [tema.a, '#cfe0ff', tema.b, '#ffe9a0', tema.a] });
}
