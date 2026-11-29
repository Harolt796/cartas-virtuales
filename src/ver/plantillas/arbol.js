// 🌸 Árbol de Recuerdos: riégalo para que crezca, toca sus frutos y al final florece como un cerezo
import { THREE, anim, ease, esperar, rand, sonar, base, tocarTodos, finalNombre, volar, cielo, spriteEmoji } from '../kit.js';
import { pasto, mariposas, bandada } from '../decor.js';

const PT = l => l === 'pt';

export default async function arbol(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, { estrellas: 600, radioEstrellas: 400, brillo: [.32, .5, .7], niebla: new THREE.Fog('#e8a8c8', 40, 160) });
  const { escena, cam } = ctx;
  cielo(ctx, { arriba: '#3b2a7a', medio: '#c27bb8', horizonte: '#ffd2b0', sol: '#fff2d8', solDir: [.6, .1, -1], solTam: .05 });
  ctx.estrellas.position.y = 120;
  escena.add(new THREE.HemisphereLight('#ffe6f2', '#4a3a5a', 1.1));
  const sol = new THREE.DirectionalLight('#fff0dc', 2.2); sol.position.set(20, 20, 10); escena.add(sol);

  // colina con pasto
  const colinaGeo = new THREE.SphereGeometry(30, 64, 32, 0, Math.PI * 2, 0, Math.PI / 5);
  const colina = new THREE.Mesh(colinaGeo, new THREE.MeshStandardMaterial({ color: '#5f9a4a', roughness: 1 }));
  colina.position.y = -30.6; escena.add(colina);
  // pasto que se mece, mariposas y pájaros
  pasto(ctx, { cantidad: 2600, radio: 14, centro: new THREE.Vector3(0, -30.6, 0), alturaEn: (x, z) => Math.sqrt(Math.max(0, 900 - x * x - z * z)), color: '#6cc24f' });
  mariposas(ctx, 6, { centro: new THREE.Vector3(0, 0, 2), radio: 5 });
  bandada(ctx, 5, { centro: new THREE.Vector3(0, 16, -40), radio: 20, color: '#5a3a5a', tam: .7 });
  // cordillera lejana: varias montañas suaves en capas (más claras cuanto más lejos)
  [[-90, '#8a78b0', 1], [-120, '#a898c8', .8]].forEach(([z, col, k]) => {
    for (let i = 0; i < 9; i++) {
      const h = rand(10, 22) * k, r = rand(16, 30);
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7, 3), new THREE.MeshStandardMaterial({ color: col, roughness: 1, flatShading: true }));
      m.position.set(-110 + i * 27 + rand(-8, 8), -4 + h / 2 - 3, z + rand(-10, 10)); m.rotation.y = rand(0, 3); escena.add(m);
    }
  });
  // florecitas en el pasto
  const nF = 260, flor = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 6, 4), new THREE.MeshBasicMaterial(), nF);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  for (let i = 0; i < nF; i++) {
    const r = rand(2, 14), a = rand(0, 6.28), x = Math.cos(a) * r, z = Math.sin(a) * r;
    v.set(x, Math.sqrt(Math.max(0, 900 - x * x - z * z)) - 30.6 + .05, z);
    m4.compose(v, q, s); flor.setMatrixAt(i, m4); flor.setColorAt(i, c.set(['#ffffff', '#ffd6e8', '#fff1a8', tema.a][i % 4]));
  }
  escena.add(flor);

  // ---------- árbol procedural ----------
  const ramas = [];
  function crecer(origen, dir, largo, radio, nivel, inicio) {
    const fin = inicio + .16;
    ramas.push({ origen: origen.clone(), dir: dir.clone(), largo, radio, nivel, inicio, fin });
    if (nivel >= 5) return;
    const punta = origen.clone().addScaledVector(dir, largo);
    const hijos = nivel < 2 ? 3 : 2;
    for (let k = 0; k < hijos; k++) {
      const eje = new THREE.Vector3(rand(-1, 1), 0, rand(-1, 1)).normalize();
      const d = dir.clone().applyAxisAngle(eje, rand(.35, .75)).applyAxisAngle(new THREE.Vector3(0, 1, 0), k * 2.1 + rand(-.3, .3));
      d.y = Math.max(d.y, .15); d.normalize();
      crecer(punta, d, largo * rand(.68, .8), radio * .65, nivel + 1, fin - .03);
    }
  }
  crecer(new THREE.Vector3(0, -.6, 0), new THREE.Vector3(0, 1, 0), 2.4, .32, 0, 0);
  const maxFin = Math.max(...ramas.map(r => r.fin));
  ramas.forEach(r => { r.inicio /= maxFin; r.fin /= maxFin; });
  const corteza = new THREE.MeshStandardMaterial({ color: '#5a3a2a', roughness: .9 });
  const geoRama = new THREE.CylinderGeometry(.7, 1, 1, 8, 1); geoRama.translate(0, .5, 0);
  const tronco = new THREE.InstancedMesh(geoRama, corteza, ramas.length);
  escena.add(tronco);
  const arriba = new THREE.Vector3(0, 1, 0);
  const puntas = ramas.filter(r => r.nivel >= 4);
  // flores de cerezo en las puntas
  const geoPetalo = new THREE.SphereGeometry(.22, 8, 6);
  const nB = puntas.length * 4;
  const flores = new THREE.InstancedMesh(geoPetalo, new THREE.MeshStandardMaterial({ roughness: .6, emissive: '#ff9ec4', emissiveIntensity: .15 }), nB);
  const posFlor = [];
  puntas.forEach((r, i) => { for (let k = 0; k < 4; k++) { posFlor.push(r.origen.clone().addScaledVector(r.dir, r.largo * rand(.5, 1.1)).add(new THREE.Vector3(rand(-.4, .4), rand(-.3, .3), rand(-.4, .4)))); flores.setColorAt(i * 4 + k, c.set(['#ffc2d9', '#ffd9e8', '#ff9ec4', '#ffffff'][k])); } });
  escena.add(flores);
  let g = 0, flor0 = 0;
  function actualizarArbol() {
    ramas.forEach((r, i) => {
      const k = Math.min(1, Math.max(0, (g - r.inicio) / (r.fin - r.inicio)));
      const largo = r.largo * ease.out(k);
      q.setFromUnitVectors(arriba, r.dir);
      const grosor = r.radio * (.3 + .7 * Math.min(1, g * 1.4));
      m4.compose(r.origen, q, s.set(grosor, Math.max(.001, largo), grosor));
      tronco.setMatrixAt(i, m4);
    });
    tronco.instanceMatrix.needsUpdate = true;
    posFlor.forEach((p, i) => { m4.compose(p, q.identity(), s.setScalar(Math.max(.001, flor0 * (.8 + (i % 3) * .2)))); flores.setMatrixAt(i, m4); });
    flores.instanceMatrix.needsUpdate = true;
  }
  g = .04; actualizarArbol();

  // gotas de agua
  const nG = 160, pG = new Float32Array(nG * 3), vG = [];
  for (let i = 0; i < nG; i++) { pG.set([0, -99, 0], i * 3); vG.push(0); }
  const geoG = new THREE.BufferGeometry(); geoG.setAttribute('position', new THREE.BufferAttribute(pG, 3));
  escena.add(new THREE.Points(geoG, new THREE.PointsMaterial({ size: .12, color: '#9fd8ff', transparent: true, opacity: .85, depthWrite: false })));
  let regando = false, ig = 0;
  ctx.agregar(dt => {
    for (let i = 0; i < nG; i++) { if (pG[i * 3 + 1] > -50) { vG[i] -= 14 * dt; pG[i * 3 + 1] += vG[i] * dt; if (pG[i * 3 + 1] < -.6) pG[i * 3 + 1] = -99; } }
    if (regando) for (let k = 0; k < 4; k++) { const i = ig++ % nG; pG.set([rand(-1.2, 1.2), rand(5, 7), rand(-1.2, 1.2)], i * 3); vG[i] = 0; }
    geoG.attributes.position.needsUpdate = true;
  });

  // pétalos que caen al final
  let lluvia = null;

  // ---------- historia ----------
  const lejos = () => ctx.vertical() ? 17 : 12;
  cam.position.set(0, 12, 30);
  ctx.mirar.set(0, 2, 0);
  await volar(ctx, new THREE.Vector3(0, 3.5, lejos()), new THREE.Vector3(0, 3.2, 0), 3, ease.outQuint);

  // 1) regar
  ui.pista('💧 ' + (PT(carta.l) ? 'Segure a tela para regar a árvore' : 'Mantén apretada la pantalla para regar el árbol'));
  const regadera = spriteEmoji('🚿', 1.6); regadera.position.set(1.6, 7.2, 0); regadera.material.opacity = 0; escena.add(regadera);
  await new Promise(resolve => {
    let apretado = !!opciones.prueba, tic = 0;
    const down = () => { apretado = true; }, up = () => { apretado = false; };
    motor.canvas.addEventListener('pointerdown', down); addEventListener('pointerup', up);
    const qq = ctx.agregar((dt) => {
      regando = apretado;
      regadera.material.opacity += ((apretado ? 1 : 0) - regadera.material.opacity) * .2;
      if (apretado) { g = Math.min(1, g + dt / (opciones.prueba ? 2 : 4.5)); actualizarArbol(); tic += dt; if (tic > .25) { tic = 0; sonar.gota(); } }
      ui.barra(g);
      if (g >= 1) { qq(); regando = false; motor.canvas.removeEventListener('pointerdown', down); removeEventListener('pointerup', up); resolve(); }
    });
  });
  ui.barra(null); ui.pista(null);
  anim(.6, k => { regadera.material.opacity = 1 - k; }).then(() => escena.remove(regadera));
  sonar.acierto();

  // 2) frutos con recuerdos
  const emojis = ['🍎', '🍑', '🍐', '🍊', '🍒'];
  const ramasFruto = ramas.filter(r => r.nivel === 3).sort(() => Math.random() - .5);
  const frutos = carta.h.map((msg, i) => {
    const r = ramasFruto[i % ramasFruto.length];
    const gF = new THREE.Group();
    const fr = spriteEmoji(emojis[i % emojis.length], 1.1);
    gF.add(fr, ctx.halo(tema.b, 2.2, .45), ctx.zona(.9));
    gF.position.copy(r.origen.clone().addScaledVector(r.dir, r.largo * .9)).add(new THREE.Vector3(0, -.45, 0));
    gF.scale.setScalar(.001);
    gF.userData = { msg, i, y: gF.position.y, f: rand(0, 6) };
    escena.add(gF);
    setTimeout(() => { sonar.pop(); anim(.8, k => gF.scale.setScalar(Math.max(.001, k)), ease.outBack); }, 300 + i * 300);
    return gF;
  });
  ctx.agregar((dt, t) => frutos.forEach(f => { if (!f.userData.caido) { f.rotation.z = Math.sin(t * 1.6 + f.userData.f) * .12; f.position.y = f.userData.y + Math.sin(t * 1.6 + f.userData.f) * .05; } }));
  await esperar(800 + frutos.length * 300);
  ui.pista('🍎 ' + (PT(carta.l) ? 'Toque nos frutos para ler cada lembrança' : 'Toca los frutos para leer cada recuerdo'));
  ui.puntos(frutos.length);
  await tocarTodos(motor, frutos, async (f) => {
    ui.pista(null);
    f.userData.caido = true;
    sonar.pop();
    const desde = f.position.clone();
    const hacia = cam.position.clone().lerp(ctx.mirar, .55).add(new THREE.Vector3(ctx.vertical() ? 0 : -2.4, ctx.vertical() ? 1.6 : 0, 0));
    await anim(.9, k => { f.position.lerpVectors(desde, hacia, k); f.position.y += Math.sin(k * Math.PI) * 1.2; f.scale.setScalar(1 + k * .8); }, ease.inOut);
    await ui.mensaje({ etiqueta: `🌳 ${PT(carta.l) ? 'Lembrança' : 'Recuerdo'} ${f.userData.i + 1} / ${frutos.length}`, titulo: f.userData.msg.t, texto: f.userData.msg.x, estilo: ctx.vertical() ? 'abajo' : 'derecha' });
    ui.marcarPunto(f.userData.i);
    ctx.fuegos.explotar(f.position, tema.b, 90, 3);
    await anim(.4, k => f.scale.setScalar(Math.max(.001, 1.8 * (1 - k))), ease.in);
    escena.remove(f);
  }, { prueba: opciones.prueba });

  // ---------- final: florece y caen pétalos ----------
  sonar.campana();
  await anim(2.4, k => { flor0 = k; actualizarArbol(); }, ease.outElastic);
  const N = Math.round(300 * Math.max(.5, motor.q.mult));
  lluvia = new THREE.InstancedMesh(new THREE.CircleGeometry(.09, 5), new THREE.MeshBasicMaterial({ color: '#ffc2d9', side: THREE.DoubleSide }), N);
  const dL = []; for (let i = 0; i < N; i++) dL.push({ p: new THREE.Vector3(rand(-8, 8), rand(2, 14), rand(-6, 6)), r: new THREE.Euler(rand(0, 6), rand(0, 6), 0), v: rand(.6, 1.4) });
  escena.add(lluvia);
  ctx.agregar((dt, t) => {
    dL.forEach((d, i) => { d.p.y -= d.v * dt; d.p.x += Math.sin(t + i) * dt * .6 + dt * .3; if (d.p.y < -.5) { d.p.y = rand(8, 14); d.p.x = rand(-8, 6); } d.r.x += dt * 2; d.r.y += dt * 1.4; m4.compose(d.p, q.setFromEuler(d.r), s.set(1, 1, 1)); lluvia.setMatrixAt(i, m4); });
    lluvia.instanceMatrix.needsUpdate = true;
  });
  await volar(ctx, new THREE.Vector3(0, 6, lejos() + 6), new THREE.Vector3(0, 7, 0), 2);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'flor', centro: new THREE.Vector3(0, 7.5, 0), dist: lejos() + 6, colores: ['#ffc2d9', '#ffffff', tema.a, '#ff9ec4'] });
}
