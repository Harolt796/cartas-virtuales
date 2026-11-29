// 🏮 Linternas Flotantes: suelta linternas sobre un lago de noche; al final cientos escriben su nombre
import { THREE, anim, ease, esperar, rand, sonar, base, tocarTodos, volar, cielo } from '../kit.js';
import { puntosTexto, puntosCorazon, texturaBrillo } from '../util.js';

const PT = l => l === 'pt';

export default async function linternas(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, { estrellas: 2200, radioEstrellas: 500, brillo: [.5, .55, .55], niebla: new THREE.Fog('#0b1430', 40, 220) });
  const { escena, cam } = ctx;
  cielo(ctx, { arriba: '#03051a', medio: '#0e1a44', horizonte: '#2c2350', sol: '#fff4d6', solDir: [-.5, .35, -1], solTam: .025 });
  ctx.estrellas.position.y = 80;
  escena.add(new THREE.HemisphereLight('#6c7bd6', '#0a0a1a', .5));
  const luna = new THREE.DirectionalLight('#c9d4ff', .8); luna.position.set(-30, 30, -40); escena.add(luna);

  // ---------- montañas ----------
  const forma = new THREE.Shape();
  forma.moveTo(-300, -2);
  for (let x = -300; x <= 300; x += 10) forma.lineTo(x, 8 + Math.sin(x * .03) * 10 + Math.sin(x * .011 + 2) * 14 + Math.abs(Math.sin(x * .07)) * 4);
  forma.lineTo(300, -2);
  const montes = new THREE.Mesh(new THREE.ShapeGeometry(forma), new THREE.MeshBasicMaterial({ color: '#0a0f26' }));
  montes.position.set(0, -2, -180); escena.add(montes);

  // ---------- agua con ondas y reflejos ----------
  const aguaMat = new THREE.ShaderMaterial({
    transparent: true, fog: false,
    uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color('#0b1838') }, uL: { value: new THREE.Color('#ffb35a') } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float uT; uniform vec3 uC; uniform vec3 uL; varying vec3 vW;
      void main(){ float o = sin(vW.x*0.35+uT*0.8)*0.5 + sin(vW.z*0.5-uT*1.1)*0.5 + sin((vW.x+vW.z)*0.9+uT*1.7)*0.25;
        float brillo = smoothstep(0.85, 1.2, o) * 0.35;
        float lejos = smoothstep(10.0, -120.0, vW.z);
        vec3 c = uC + uL * brillo * (0.4 + lejos) + vec3(0.05, 0.07, 0.15) * lejos;
        gl_FragColor = vec4(c, 0.92); }`
  });
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(600, 400, 1, 1), aguaMat);
  agua.rotation.x = -Math.PI / 2; agua.position.y = -2; escena.add(agua);
  ctx.agregar((dt, t) => { aguaMat.uniforms.uT.value = t; });

  // muelle de madera
  const madera = new THREE.MeshStandardMaterial({ color: '#3a2618', roughness: .9 });
  const muelle = new THREE.Mesh(new THREE.BoxGeometry(6, .25, 4), madera);
  muelle.position.set(0, -1.6, 6); escena.add(muelle);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 2, 8), madera); p.position.set(i < 2 ? -2.8 : 2.8, -2.4, i % 2 ? 4.2 : 7.8); escena.add(p); }

  // ---------- linterna ----------
  const texLin = (() => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#ff8a2a'); gr.addColorStop(.6, '#ffc35a'); gr.addColorStop(1, '#fff1b8');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(120,40,0,.25)'; g.lineWidth = 2;
    for (let x = 0; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const geoLin = new THREE.CylinderGeometry(.42, .3, .9, 16, 1, true);
  const matLin = new THREE.MeshBasicMaterial({ map: texLin, side: THREE.DoubleSide, transparent: true, opacity: .95, fog: false });
  // papel de arroz pintado a mano (linterna apagada)
  const texPapel = (() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#efe0c6'; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,110,60,${Math.random() * .08})`; g.fillRect(Math.random() * 256, Math.random() * 128, 2, 1); }
    g.strokeStyle = 'rgba(120,70,30,.35)'; g.lineWidth = 2; for (let x = 0; x < 256; x += 21) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
    g.fillStyle = '#c9302c'; g.fillRect(0, 8, 256, 6); g.fillRect(0, 114, 256, 6);
    [64, 192].forEach(x => { g.beginPath(); g.arc(x, 64, 24, 0, Math.PI * 2); g.fillStyle = 'rgba(201,48,44,.85)'; g.fill(); g.strokeStyle = '#e8b04a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#ffe6a8'; g.font = 'bold 26px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♥', x, 66); });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const matApagada = new THREE.MeshStandardMaterial({ map: texPapel, side: THREE.DoubleSide, roughness: .9 });
  const tb = texturaBrillo();

  // linternas de fondo (instanciadas) + su reflejo
  const nF = Math.round(260 * Math.max(.6, motor.q.mult));
  const fondo = new THREE.InstancedMesh(geoLin, matLin, nF);
  const reflejo = new THREE.InstancedMesh(geoLin, new THREE.MeshBasicMaterial({ map: texLin, transparent: true, opacity: .25, fog: false }), nF);
  const dF = [];
  for (let i = 0; i < nF; i++) dF.push({ p: new THREE.Vector3(rand(-90, 90), rand(2, 50), rand(-170, -25)), v: rand(.3, .8), f: rand(0, 6), s: rand(.6, 1.4), obj: null });
  escena.add(fondo, reflejo);
  const halos = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: tb, color: '#ffae4a', size: 4, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
  const pH = new Float32Array(nF * 3);
  halos.geometry.setAttribute('position', new THREE.BufferAttribute(pH, 3));
  escena.add(halos);
  let formar = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  ctx.agregar((dt, t) => {
    for (let i = 0; i < nF; i++) {
      const d = dF[i];
      if (d.obj && formar) d.p.lerp(d.obj, Math.min(1, dt * 1.2 * formar));
      else { d.p.y += d.v * dt; d.p.x += Math.sin(t * .2 + d.f) * dt * .3; if (d.p.y > 60) d.p.y = 2; }
      const vel = 1 + Math.sin(t * 6 + d.f) * .04;
      s.setScalar(d.s * vel);
      m4.compose(d.p, q.identity(), s); fondo.setMatrixAt(i, m4);
      m4.compose(new THREE.Vector3(d.p.x, -4 - (d.p.y + 2), d.p.z), q.identity(), s.set(d.s, -d.s * .9, d.s)); reflejo.setMatrixAt(i, m4);
      pH[i * 3] = d.p.x; pH[i * 3 + 1] = d.p.y; pH[i * 3 + 2] = d.p.z;
    }
    fondo.instanceMatrix.needsUpdate = true; reflejo.instanceMatrix.needsUpdate = true;
    halos.geometry.attributes.position.needsUpdate = true;
  });

  // ---------- linternas con mensajes (sobre el muelle) ----------
  const n = carta.h.length;
  const propias = carta.h.map((msg, i) => {
    const g = new THREE.Group();
    const cuerpo = new THREE.Mesh(geoLin, matApagada);
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .05, 16), new THREE.MeshStandardMaterial({ color: '#5a3a20' }));
    tapa.position.y = -.46;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tb, color: '#ffae4a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.scale.setScalar(3.5);
    const luz = new THREE.PointLight('#ffae4a', 0, 8, 1.6);
    g.add(cuerpo, tapa, halo, luz, ctx.zona(.8));
    g.position.set((i - (n - 1) / 2) * 1.3, -.9, 6 + (i % 2) * .6);
    g.userData = { msg, i, cuerpo, halo, luz, f: rand(0, 6) };
    escena.add(g);
    return g;
  });
  ctx.agregar((dt, t) => propias.forEach(g => {
    if (!g.userData.encendida) return;
    const f = 1 + Math.sin(t * 9 + g.userData.f) * .08;
    g.userData.halo.material.opacity = .6 * f; g.userData.luz.intensity = 4 * f;
  }));

  // ---------- historia ----------
  cam.position.set(0, 14, 40);
  ctx.mirar.set(0, 8, -60);
  await volar(ctx, new THREE.Vector3(0, 1.4, ctx.vertical() ? 17 : 13), new THREE.Vector3(0, 3, -10), 3.6, ease.outQuint);
  ui.pista('🏮 ' + (PT(carta.l) ? 'Toque numa lanterna para acendê-la e soltá-la' : 'Toca una linterna para encenderla y soltarla'));
  ui.puntos(n);

  await tocarTodos(motor, propias, async (g) => {
    ui.pista(null);
    const u = g.userData;
    u.encendida = true;
    u.cuerpo.material = matLin;
    sonar.fuego();
    ctx.fuegos.explotar(g.position.clone(), '#ffcc66', 40, 1.5);
    await anim(.6, k => { u.halo.material.opacity = .6 * k; }, ease.out);
    sonar.whoosh();
    const desde = g.position.clone();
    const hasta = new THREE.Vector3(desde.x * .6 + rand(-1, 1), desde.y + 7, desde.z - 6);
    const vuelo = anim(5, k => { g.position.lerpVectors(desde, hasta, k); g.position.x += Math.sin(k * 6) * .2; }, ease.inOut);
    await esperar(1400);
    await ui.mensaje({ etiqueta: `🏮 ${u.i + 1} / ${n}`, titulo: u.msg.t, texto: u.msg.x, estilo: 'abajo' });
    ui.marcarPunto(u.i);
    await vuelo;
    // se une a las demás linternas
    const d0 = g.position.clone();
    anim(6, k => { g.position.set(d0.x, d0.y + k * 25, d0.z - k * 40); }, ease.in).then(() => escena.remove(g));
    if (u.i < n - 1) ui.pista('🏮 ' + (PT(carta.l) ? 'Solte a próxima lanterna' : 'Suelta la siguiente linterna'));
  }, { prueba: opciones.prueba });

  // ---------- final: las linternas escriben su nombre ----------
  ui.pista(null);
  await volar(ctx, new THREE.Vector3(0, 6, 22), new THREE.Vector3(0, 18, -50), 2.6);
  const ancho = Math.min(ctx.visible(72).hw * 1.7, 70);
  const pts = puntosTexto(carta.para || carta.t, nF, ancho, '400 180px "Great Vibes", Georgia, serif');
  const cor = puntosCorazon(nF, 12);
  dF.forEach((d, i) => { d.obj = new THREE.Vector3(cor[i * 3], cor[i * 3 + 1] + 22, -50 + cor[i * 3 + 2]); });
  sonar.campana();
  await anim(3.5, k => { formar = k; }, ease.inOut);
  await esperar(1200);
  dF.forEach((d, i) => { d.obj.set(pts[i * 3], pts[i * 3 + 1] + 22, -50 + pts[i * 3 + 2] * 4); });
  formar = .4;
  sonar.brillo();
  await anim(3, k => { formar = .4 + k * .8; }, ease.inOut);
  await esperar(2500);
  ui.final({ titulo: carta.t, texto: carta.m, firma: carta.de ? `${carta.o} — ${carta.de}` : carta.o, emoji: '🏮', variante: 'linternas', crearUrl: opciones.crearUrl, alRepetir: opciones.repetir });
  motor.alTocar = () => sonar.campana();
}
