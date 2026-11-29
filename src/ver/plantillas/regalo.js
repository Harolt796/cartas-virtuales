// 🎁 Caja de Regalo: jala el lazo hacia arriba, la caja se abre y salen sorpresas con mensajes
import { THREE, anim, ease, esperar, rand, sonar, base, tocarTodos, finalNombre, volar, confeti, spriteEmoji } from '../kit.js';
import { confetiSuelo } from '../decor.js';

const PT = l => l === 'pt';

export default async function regalo(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, {
    fondo: '#0a0f24', estrellas: 900, brillo: [.42, .5, .6],
    nebulosas: [[tema.c, -50, 20, -140, 240], ['#1b4dff', 60, -20, -160, 260]]
  });
  const { escena, cam } = ctx;
  escena.add(new THREE.HemisphereLight('#dfe8ff', '#1a1030', .7));
  const foco = new THREE.SpotLight('#ffffff', 90, 34, .5, .5, 1.2);
  foco.position.set(3, 12, 6); escena.add(foco); escena.add(foco.target);

  // piso brillante
  const piso = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: '#141a3a', roughness: .3, metalness: .4 }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -1.6; escena.add(piso);
  confetiSuelo(ctx, { cantidad: 360, radio: 8.5, centro: new THREE.Vector3(0, -1.6, 0), colores: [tema.a, tema.b, '#ffd36b', '#7ce0ff', '#ffffff'] });
  // aro de luces sobre el piso
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd36b' : tema.a })); b.position.set(Math.cos(a) * 8.6, -1.5, Math.sin(a) * 8.6); escena.add(b); }
  const brilloPiso = ctx.halo(tema.a, 10, .25); brilloPiso.position.set(0, -1.5, 0); escena.add(brilloPiso);

  // copos / brillitos que caen
  const nB = 300, pB = new Float32Array(nB * 3);
  for (let i = 0; i < nB; i++) pB.set([rand(-14, 14), rand(-2, 14), rand(-12, 6)], i * 3);
  const geoB = new THREE.BufferGeometry(); geoB.setAttribute('position', new THREE.BufferAttribute(pB, 3));
  escena.add(new THREE.Points(geoB, new THREE.PointsMaterial({ size: .07, color: '#ffffff', transparent: true, opacity: .7, depthWrite: false })));

  // ---------- papel de regalo ----------
  const papel = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = tema.a; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,255,255,.18)';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 64 + (y % 2) * 32 + 16, y * 64 + 32, 10, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.font = '34px sans-serif'; g.textAlign = 'center';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.fillText('✦', x * 128 + 64 + (y % 2) * 64, y * 128 + 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
  const matPapel = new THREE.MeshStandardMaterial({ map: papel, roughness: .45, metalness: .05 });
  const matCinta = new THREE.MeshStandardMaterial({ color: tema.b, roughness: .3, metalness: .5, emissive: tema.b, emissiveIntensity: .1 });

  const caja = new THREE.Group();
  escena.add(caja);
  const L = 2.6;
  // interior oscuro con brillo
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(L, L, L), [matPapel, matPapel, new THREE.MeshStandardMaterial({ color: '#1a0a14' }), matPapel, matPapel, matPapel]);
  cuerpo.position.y = -1.6 + L / 2;
  caja.add(cuerpo);
  [0, Math.PI / 2].forEach(r => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(.36, L + .01, L + .02), matCinta);
    c.position.y = cuerpo.position.y; c.rotation.y = r; caja.add(c);
  });
  // tapa
  const tapa = new THREE.Group();
  tapa.position.y = -1.6 + L + .3;
  const tapaM = new THREE.Mesh(new THREE.BoxGeometry(L + .22, .6, L + .22), matPapel);
  tapa.add(tapaM);
  [0, Math.PI / 2].forEach(r => { const c = new THREE.Mesh(new THREE.BoxGeometry(.38, .62, L + .24), matCinta); c.rotation.y = r; tapa.add(c); });
  // moño
  const mono = new THREE.Group();
  mono.position.y = .3;
  const lazoGeo = new THREE.TorusGeometry(.48, .14, 14, 40);
  [-1, 1].forEach(sx => {
    const l = new THREE.Mesh(lazoGeo, matCinta);
    l.scale.set(1, .7, .6); l.position.set(sx * .45, .28, 0); l.rotation.set(0, sx * .5, sx * .35);
    mono.add(l);
  });
  const nudo = new THREE.Mesh(new THREE.SphereGeometry(.22, 20, 14), matCinta); nudo.position.y = .2; mono.add(nudo);
  [-1, 1].forEach(sx => {
    const cola = new THREE.Mesh(new THREE.BoxGeometry(.2, .9, .05), matCinta);
    cola.position.set(sx * .25, -.15, .3); cola.rotation.z = sx * .5; mono.add(cola);
  });
  const haloMono = ctx.halo(tema.b, 2.4, .0); haloMono.position.y = .3; mono.add(haloMono);
  tapa.add(mono);
  caja.add(tapa);
  const tapaY0 = tapa.position.y;

  ctx.agregar((dt, t) => {
    for (let i = 0; i < nB; i++) { pB[i * 3 + 1] -= dt * .6; if (pB[i * 3 + 1] < -2) pB[i * 3 + 1] = 14; }
    geoB.attributes.position.needsUpdate = true;
    if (!abierta) caja.rotation.y = Math.sin(t * .5) * .35 + .5;
  });
  let abierta = false;

  // ---------- historia ----------
  const lejos = () => ctx.vertical() ? 14 : 10;
  cam.position.set(0, 8, lejos() + 12);
  ctx.mirar.set(0, 0, 0);
  await volar(ctx, new THREE.Vector3(0, 2.4, lejos()), new THREE.Vector3(0, .2, 0), 3, ease.outQuint);

  // 1) jalar el lazo
  ui.pista('🎀 ' + (PT(carta.l) ? 'Arraste para cima para puxar o laço' : 'Arrastra hacia arriba para jalar el lazo'));
  anim(1, k => { haloMono.material.opacity = .5 * k; });
  let p = 0;
  await new Promise(resolve => {
    let y0 = null;
    const down = e => { y0 = e.clientY; };
    const move = e => {
      if (y0 == null) return;
      const d = (y0 - e.clientY) / (innerHeight * .35);
      p = Math.max(p, Math.min(1, d));
    };
    const up = () => { y0 = null; };
    motor.canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);
    let tic = 0;
    const q = ctx.agregar((dt, t) => {
      if (opciones.prueba) p = Math.min(1, p + dt * .8);
      if (y0 == null && !opciones.prueba && p < 1) p = Math.max(0, p - dt * .5);
      mono.position.y = .3 + p * 1.4;
      mono.scale.set(1 - p * .25, 1 + p * .5, 1);
      caja.position.x = Math.sin(t * 50) * p * .03;
      haloMono.material.opacity = .5 + p * .5;
      ui.barra(p);
      tic += dt; if (p > .1 && tic > .12) { tic = 0; sonar.click(); }
      if (p >= 1) {
        q(); motor.canvas.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up);
        resolve();
      }
    });
  });
  ui.barra(null); ui.pista(null);

  // 2) se abre
  abierta = true;
  sonar.romper();
  const pm = mono.getWorldPosition(new THREE.Vector3());
  ctx.fuegos.explotar(pm, tema.b, 200, 6);
  tapa.remove(mono);
  mono.position.copy(pm); escena.add(mono);
  anim(1.4, k => { mono.position.set(pm.x + k * 4, pm.y + k * 5 - k * k * 6, pm.z + k * 2); mono.rotation.set(k * 6, k * 4, k * 3); mono.scale.setScalar(Math.max(.001, 1 - k)); }, ease.lineal).then(() => escena.remove(mono));
  sonar.whoosh();
  await anim(1.1, k => {
    tapa.position.set(k * -3.2, tapaY0 + Math.sin(k * Math.PI) * 3 - k * 2.4, k * 1);
    tapa.rotation.set(k * 1.2, 0, k * 2.6);
  }, ease.inOut);
  // rayo de luz desde adentro
  const rayoMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uC: { value: new THREE.Color(tema.b) }, uT: { value: 0 }, uOp: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uC; uniform float uT; uniform float uOp; varying vec2 vUv; void main(){ float a = (1.0-vUv.y)*(0.6+0.4*sin(vUv.x*40.0+uT*3.0)); gl_FragColor = vec4(uC, a*0.5*uOp); }'
  });
  const rayo = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 1.2, 9, 40, 1, true), rayoMat);
  rayo.position.y = -1.6 + L + 4.5;
  escena.add(rayo);
  ctx.agregar((dt, t) => { rayoMat.uniforms.uT.value = t; });
  anim(1, k => { rayoMat.uniforms.uOp.value = k; });
  sonar.campana();
  confeti(ctx, new THREE.Vector3(0, L - 1, 0), [tema.a, tema.b, tema.c, '#ffffff'], Math.round(260 * Math.max(.6, motor.q.mult)));
  await volar(ctx, new THREE.Vector3(0, 4, lejos() + 2), new THREE.Vector3(0, 3.2, 0), 1.6);

  // 3) salen las sorpresas
  const vis = ctx.visible(lejos() + 2);
  const emojis = ['💖', '⭐', '💌', '🌸', '🎵'];
  const sorpresas = carta.h.map((msg, i) => {
    const g = new THREE.Group();
    const col = [tema.a, tema.b, tema.c][i % 3];
    const orbe = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 3), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .6, roughness: .2, metalness: .3, transparent: true, opacity: .85 }));
    const em = spriteEmoji(emojis[i % emojis.length], 1); em.position.z = .4;
    g.add(orbe, ctx.halo(col, 3, .55), em, ctx.zona(1.1));
    g.position.set(0, -.2, 0);
    g.userData = { msg, i, x: (i - (carta.h.length - 1) / 2) * Math.min(2.6, vis.hw * .6), y: 4 + (i % 2) * 1.1, fase: rand(0, 6), orbe };
    escena.add(g);
    setTimeout(() => {
      sonar.pop();
      anim(1.3, k => g.position.set(g.userData.x * k, -.2 + (g.userData.y + .2) * k, 0), ease.outBack).then(() => { g.userData.listo = true; });
    }, i * 380);
    return g;
  });
  ctx.agregar((dt, t) => sorpresas.forEach(g => {
    if (!g.userData.listo || g.userData.abierta) return;
    g.position.y = g.userData.y + Math.sin(t * 1.5 + g.userData.fase) * .2;
    g.userData.orbe.rotation.y += dt * .8;
  }));
  await esperar(1600 + sorpresas.length * 380);
  ui.pista('✨ ' + (PT(carta.l) ? 'Toque em cada surpresa' : 'Toca cada sorpresa'));
  ui.puntos(sorpresas.length);
  await tocarTodos(motor, sorpresas, async (g) => {
    ui.pista(null);
    g.userData.abierta = true;
    sonar.brillo();
    ctx.fuegos.explotar(g.position, g.userData.orbe.material.color.getStyle(), 160, 4);
    await anim(.4, k => g.scale.setScalar(1 + k * .5), ease.out);
    await ui.mensaje({ etiqueta: `${emojis[g.userData.i % emojis.length]} ${PT(carta.l) ? 'Surpresa' : 'Sorpresa'} ${g.userData.i + 1} / ${sorpresas.length}`, titulo: g.userData.msg.t, texto: g.userData.msg.x, estilo: 'abajo' });
    ui.marcarPunto(g.userData.i);
    await anim(.4, k => g.scale.setScalar(Math.max(.001, 1.5 * (1 - k))), ease.in);
    escena.remove(g);
  }, { prueba: opciones.prueba });

  // ---------- final ----------
  await volar(ctx, new THREE.Vector3(0, 4.5, lejos() + 7), new THREE.Vector3(0, 4.5, 0), 1.8);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'regalo', centro: new THREE.Vector3(0, 4.5, 0), dist: lejos() + 7 });
}
