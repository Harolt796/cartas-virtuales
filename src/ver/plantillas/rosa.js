// 🌹 Rosa Eterna: una rosa bajo una cúpula de cristal; los pétalos que flotan guardan mensajes
import { THREE, anim, ease, esperar, rand, sonar, base, tocarTodos, finalNombre, girarConArrastre, volar } from '../kit.js';
import { texturaMadera, texturaVenas, texturaEncaje } from '../util.js';

export default async function rosa(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, {
    fondo: '#0b0308', estrellas: 1400, brillo: [.32, .45, .72], reflejos: .45, polvo: '#ffc2cf',
    niebla: new THREE.FogExp2('#0b0308', .018),
    nebulosas: [['#8a0a2a', -40, 10, -120, 220], ['#3a0a5a', 50, -10, -140, 240]]
  });
  const { escena, cam } = ctx;
  escena.add(new THREE.HemisphereLight('#ffd9e0', '#1a0510', .7));
  const foco = new THREE.SpotLight('#ffe6cc', 60, 30, .5, .6, 1.4);
  foco.position.set(2, 10, 6); escena.add(foco); escena.add(foco.target);
  const relleno = new THREE.PointLight(tema.a, 12, 12, 1.6);
  relleno.position.set(-3, 1, 3); escena.add(relleno);

  const mundo = new THREE.Group();
  escena.add(mundo);

  // ---------- mesa ----------
  const madera = new THREE.MeshStandardMaterial({ map: texturaMadera('#5a2a18', '#2a120a'), roughness: .38, metalness: .05 });
  // pedestal tallado: perfil torneado con molduras
  const perfil = [[0, -3.35], [3.25, -3.35], [3.3, -3.25], [3.05, -3.12], [3.0, -2.95], [3.12, -2.86], [2.85, -2.8], [2.8, -2.62], [2.95, -2.5], [2.72, -2.4], [0, -2.4]].map(([x, y]) => new THREE.Vector2(x, y));
  const base1 = new THREE.Mesh(new THREE.LatheGeometry(perfil, 96), madera);
  mundo.add(base1);
  const sombraBase = ctx.sombra(5.5, .7); sombraBase.position.y = -3.37; mundo.add(sombraBase);
  // mantel de encaje bajo la cúpula
  const encaje = new THREE.Mesh(new THREE.CircleGeometry(2.45, 64), new THREE.MeshStandardMaterial({ map: texturaEncaje(), color: '#e8c8c8', transparent: true, opacity: .6, roughness: .9, depthWrite: false }));
  encaje.rotation.x = -Math.PI / 2; encaje.position.y = -2.385; mundo.add(encaje);
  // perlas doradas alrededor del pedestal
  const perla = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshStandardMaterial({ color: '#f3d48a', metalness: 1, roughness: .2 }), 72);
  const m4p = new THREE.Matrix4();
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; m4p.makeTranslation(Math.cos(a) * 2.93, -2.52, Math.sin(a) * 2.93); perla.setMatrixAt(i, m4p); }
  mundo.add(perla);
  const oro = new THREE.MeshStandardMaterial({ color: '#d4a64a', metalness: 1, roughness: .25 });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(2.62, .06, 12, 80), oro);
  aro.rotation.x = Math.PI / 2; aro.position.y = -2.36; mundo.add(aro);

  // ---------- rosa ----------
  const rosaG = new THREE.Group();
  rosaG.position.y = -.2;
  mundo.add(rosaG);
  const tallo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -2.35, 0), new THREE.Vector3(.15, -1.4, .05), new THREE.Vector3(-.1, -.5, 0), new THREE.Vector3(0, .1, 0)
  ]), 24, .055, 8), new THREE.MeshStandardMaterial({ color: '#2f5a1e', roughness: .7 }));
  rosaG.add(tallo);
  const hojaF = new THREE.Shape();
  hojaF.moveTo(0, 0); hojaF.bezierCurveTo(.25, .1, .3, .45, 0, .7); hojaF.bezierCurveTo(-.3, .45, -.25, .1, 0, 0);
  const geoHoja = new THREE.ShapeGeometry(hojaF, 8);
  const matHoja = new THREE.MeshStandardMaterial({ color: '#3d7a26', map: texturaVenas(true), side: THREE.DoubleSide, roughness: .5 });
  const espina = new THREE.ConeGeometry(.03, .14, 6), matEsp = new THREE.MeshStandardMaterial({ color: '#5a3a1a', roughness: .6 });
  [[-2.0, 0], [-1.6, 2], [-1.15, 4], [-.7, 1], [-.35, 3.5]].forEach(([y, r]) => { const e = new THREE.Mesh(espina, matEsp); e.position.set(Math.sin(r) * .06, y, Math.cos(r) * .06); e.rotation.set(Math.cos(r) * 1.3, 0, -Math.sin(r) * 1.3); rosaG.add(e); });
  // sépalos verdes bajo la flor
  const matSepalo = new THREE.MeshStandardMaterial({ color: '#2f6a22', roughness: .6 });
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(.05, .38, 6), matSepalo); sp.geometry.translate(0, .19, 0);
    const a = i / 5 * Math.PI * 2 + .3;
    sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), -.25, Math.sin(a)).normalize());
    sp.position.set(0, .12, 0); rosaG.add(sp);
  }
  [[-1.3, .9], [-.8, -1.1]].forEach(([y, r]) => {
    const h = new THREE.Mesh(geoHoja, matHoja); h.position.set(0, y, 0); h.rotation.set(.4, 0, r); rosaG.add(h);
  });

  // pétalo curvo con color más oscuro en la base
  function geoPetalo(ancho, alto) {
    const g = new THREE.PlaneGeometry(ancho, alto, 12, 14);
    g.translate(0, alto / 2, 0);
    const p = g.attributes.position, col = [];
    const cBase = new THREE.Color('#8a0f2a'), cBorde = new THREE.Color(tema.a).lerp(new THREE.Color('#c8102e'), .55), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), v = y / alto, u = x / (ancho / 2);
      // contorno redondo: angosto en la base, ancho y redondeado arriba
      const perfil = Math.sqrt(Math.max(0.03, 1 - Math.pow((v - .6) / .62, 2))) * (v > .85 ? Math.sqrt(Math.max(.15, 1 - Math.pow((v - .85) / .2, 2))) : 1);
      // cuchara + punta que se enrolla hacia afuera en los bordes de arriba
      p.setZ(i, -u * u * .35 * ancho * perfil + v * v * .22 * alto + Math.pow(Math.abs(u), 3) * Math.pow(v, 2) * .22 * ancho);
      p.setX(i, x * perfil);
      c.copy(cBase).lerp(cBorde, Math.pow(v, .6)); col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }
  const matPetalo = new THREE.MeshPhysicalMaterial({ vertexColors: true, map: texturaVenas(false), side: THREE.DoubleSide, roughness: .62, sheen: .6, sheenRoughness: .5, sheenColor: new THREE.Color(tema.a).multiplyScalar(.6), envMapIntensity: .35, emissive: '#2a0008', emissiveIntensity: .3 });
  const cabeza = new THREE.Group();
  cabeza.position.y = .15; cabeza.scale.setScalar(1.2);
  rosaG.add(cabeza);
  const petalos = [];
  const N = 46;
  for (let i = 0; i < N; i++) {
    const k = i / N;
    const piv = new THREE.Group();
    piv.rotation.y = i * 2.39996;
    const m = new THREE.Mesh(geoPetalo(.35 + k * .55, .45 + k * .55), matPetalo);
    m.position.z = .03 + k * .22;
    piv.add(m);
    piv.userData = { k, m };
    cabeza.add(piv);
    petalos.push(piv);
  }
  // gotas de rocío en los pétalos de afuera
  const matGota = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .02, metalness: 0, transparent: true, opacity: .55, clearcoat: 1, envMapIntensity: 2.5 });
  const geoGota = new THREE.SphereGeometry(.035, 12, 10);
  petalos.slice(-12).forEach((pv, i) => { if (i % 2) return; const g = new THREE.Mesh(geoGota, matGota); g.scale.y = .7; g.position.set(rand(-.1, .1), rand(.25, .55), .08); pv.userData.m.add(g); });
  let apertura = .55; // 0 cerrada, 1 abierta
  function abrirRosa(a) {
    petalos.forEach(({ userData: { k, m } }) => {
      m.rotation.x = -(.12 + k * k * 1.25 * a);
      m.position.y = -k * .18 * a;
    });
  }
  abrirRosa(apertura);
  // brillo que respira dentro de la rosa
  const corazon = ctx.halo(tema.a, 2.6, .35);
  corazon.position.y = .5; cabeza.add(corazon);

  // ---------- cúpula de cristal (borde brillante tipo fresnel) ----------
  const vidrio = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color('#ffd6e6') }, uOp: { value: 1 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOp; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.4); float r1 = smoothstep(0.035, 0.0, abs(vN.x + 0.55)) * 0.55 + smoothstep(0.02, 0.0, abs(vN.x + 0.38)) * 0.3 + smoothstep(0.05, 0.0, abs(vN.x - 0.62)) * 0.18; gl_FragColor = vec4(uColor*(f*0.75+0.03) + vec3(1.0,0.95,0.97)*r1, (f*0.6+0.04+r1*0.6)*uOp); }'
  });
  const cupula = new THREE.Group();
  const cil = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 3.4, 64, 1, true), vidrio);
  cil.position.y = -.65;
  const tapa = new THREE.Mesh(new THREE.SphereGeometry(2.05, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), vidrio);
  tapa.position.y = 1.05;
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(.18, 20, 14), oro);
  pomo.position.y = 3.15;
  cupula.add(cil, tapa, pomo);
  mundo.add(cupula);

  // chispas que suben dentro de la cúpula
  const nCh = 140, pCh = new Float32Array(nCh * 3), bCh = [];
  for (let i = 0; i < nCh; i++) bCh.push([rand(0, 6.28), rand(.2, 1.8), rand(-2.3, 2.5), rand(.2, .7)]);
  const geoCh = new THREE.BufferGeometry(); geoCh.setAttribute('position', new THREE.BufferAttribute(pCh, 3));
  const chispas = new THREE.Points(geoCh, new THREE.PointsMaterial({ size: .08, color: '#ffd6a0', transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  mundo.add(chispas);

  // ---------- pétalos con mensajes, flotando alrededor ----------
  const geoMsj = geoPetalo(.7, .9);
  const flotantes = carta.h.map((msg, i) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(geoMsj, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: tema.a, emissiveIntensity: .5, roughness: .4 }));
    m.position.y = -.45;
    g.add(m, ctx.halo(tema.a, 2, .55), ctx.zona(.9));
    g.userData = { i, msg, fase: i / carta.h.length * Math.PI * 2, alto: [-0.6, 1.2, .2, 1.9, -1.4][i % 5], m };
    escena.add(g);
    g.scale.setScalar(.001);
    return g;
  });

  // ---------- movimiento ----------
  let giro = 0, giroObj = 0;
  girarConArrastre(ctx, dx => { giroObj += dx * .008; });
  const R = () => ctx.vertical() ? 2.6 : 3.4;
  ctx.agregar((dt, t) => {
    giroObj += dt * .06;
    giro += (giroObj - giro) * .06;
    mundo.rotation.y = giro;
    corazon.material.opacity = .25 + Math.sin(t * 2) * .1;
    for (let i = 0; i < nCh; i++) {
      const b = bCh[i]; b[2] += dt * b[3]; if (b[2] > 2.6) b[2] = -2.3;
      pCh[i * 3] = Math.cos(b[0] + t * .2) * b[1]; pCh[i * 3 + 1] = b[2]; pCh[i * 3 + 2] = Math.sin(b[0] + t * .2) * b[1];
    }
    geoCh.attributes.position.needsUpdate = true;
    flotantes.forEach(f => {
      if (f.userData.libre) return;
      const a = f.userData.fase + giro * .6 + t * .15;
      f.position.set(Math.cos(a) * R(), f.userData.alto + Math.sin(t * 1.2 + f.userData.i) * .25, Math.sin(a) * R());
      f.userData.m.rotation.set(Math.sin(t + f.userData.i) * .4, t * .8 + f.userData.i, .3);
    });
  });

  // ---------- historia ----------
  const distCam = () => ctx.vertical() ? 15 : 11;
  cam.position.set(0, 6, distCam() + 10);
  ctx.mirar.set(0, -.3, 0);
  await volar(ctx, new THREE.Vector3(0, .8, distCam()), new THREE.Vector3(0, -.2, 0), 3.2, ease.outQuint);
  anim(2, k => { apertura = .55 + k * .15; abrirRosa(apertura); });
  flotantes.forEach((f, i) => setTimeout(() => { anim(.9, k => f.scale.setScalar(Math.max(.001, k)), ease.outBack); sonar.brillo(); }, i * 300));
  await esperar(1600);
  ui.pista('🌹 ' + (carta.l === 'pt' ? 'Toque nas pétalas que flutuam · arraste para girar' : 'Toca los pétalos que flotan · arrastra para girar'));
  ui.puntos(flotantes.length);

  await tocarTodos(motor, flotantes, async (f) => {
    ui.pista(null);
    sonar.pop();
    f.userData.libre = true;
    const desde = f.position.clone();
    const hacia = cam.position.clone().add(new THREE.Vector3(0, ctx.vertical() ? 1.8 : 0, 0)).lerp(new THREE.Vector3(0, 0, 0), .55);
    if (!ctx.vertical()) hacia.x -= 2.2;
    await anim(1, k => {
      f.position.lerpVectors(desde, hacia, k);
      f.userData.m.rotation.y += .25;
      f.scale.setScalar(1 + k * .6);
    }, ease.inOut);
    await ui.mensaje({ etiqueta: `🌹 ${f.userData.i + 1} / ${flotantes.length}`, titulo: f.userData.msg.t, texto: f.userData.msg.x, estilo: ctx.vertical() ? 'abajo' : 'derecha' });
    ui.marcarPunto(f.userData.i);
    // el pétalo se deshace en chispas que entran a la rosa
    ctx.fuegos.explotar(f.position, tema.a, 120, 3);
    sonar.brillo();
    await anim(.6, k => f.scale.setScalar(Math.max(.001, 1.6 * (1 - k))), ease.in);
    escena.remove(f);
    apertura = Math.min(1, apertura + .06); abrirRosa(apertura);
    if (f.userData.i < flotantes.length - 1) ui.pista('🌹 ' + (carta.l === 'pt' ? 'Toque nas pétalas que flutuam' : 'Toca los pétalos que flotan'));
  }, { prueba: opciones.prueba });
  ui.pista(null);

  // ---------- final: se levanta la cúpula y la rosa florece ----------
  sonar.whoosh();
  await anim(2.2, k => { cupula.position.y = k * 9; vidrio.uniforms.uOp.value = 1 - k; }, ease.inOut);
  mundo.remove(cupula);
  sonar.campana();
  const a0 = apertura;
  anim(2.4, k => { abrirRosa(a0 + (1.15 - a0) * k); corazon.scale.setScalar(2.6 + k * 4); }, ease.outElastic);
  ctx.fuegos.explotar(new THREE.Vector3(0, .5, 0), tema.a, 400, 7);
  ctx.fuegos.explotar(new THREE.Vector3(0, .5, 0), '#ffd6a0', 200, 5);
  lluviaPetalos(ctx, geoMsj, matPetalo);
  await volar(ctx, new THREE.Vector3(0, 2.4, distCam() + 6), new THREE.Vector3(0, 2.4, 0), 2.4);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'corazon', centro: new THREE.Vector3(0, 2.4, 0), dist: distCam() + 6, colores: [tema.a, '#ff8fa3', '#ffffff', '#ffd6a0'] });
}

function lluviaPetalos(ctx, geo, mat) {
  const N = Math.round(260 * Math.max(.5, ctx.motor.q.mult));
  const im = new THREE.InstancedMesh(geo, mat, N);
  const d = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(.5, .5, .5);
  for (let i = 0; i < N; i++) d.push({ p: new THREE.Vector3(rand(-12, 12), rand(6, 22), rand(-8, 6)), v: rand(.8, 2), r: new THREE.Euler(rand(0, 6), rand(0, 6), 0), w: rand(.5, 2) });
  ctx.escena.add(im);
  ctx.agregar((dt, t) => {
    for (let i = 0; i < N; i++) {
      const p = d[i]; p.p.y -= p.v * dt; p.p.x += Math.sin(t + i) * dt * .5;
      if (p.p.y < -4) p.p.y = rand(12, 20);
      p.r.x += dt * p.w; p.r.y += dt * p.w * .7;
      q.setFromEuler(p.r); m4.compose(p.p, q, s); im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  });
}
