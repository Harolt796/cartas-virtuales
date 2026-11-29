// 🎈 Globos al Atardecer: globos sobre una ciudad; revienta los que tienen tarjeta y al final todos forman un corazón
import { THREE, anim, ease, esperar, rand, sonar, base, tocarTodos, finalNombre, volar, confeti, cielo } from '../kit.js';
import { puntosCorazon } from '../util.js';

const PT = l => l === 'pt';

export default async function globos(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, { estrellas: 0, brillo: [.35, .5, .7], niebla: new THREE.Fog('#ff9a7a', 60, 260) });
  const { escena, cam } = ctx;
  cielo(ctx, { arriba: '#3b1c6e', medio: '#c0508a', horizonte: '#ffb36b', sol: '#ffe2a8', solDir: [.15, .06, -1], solTam: .07 });
  escena.add(new THREE.HemisphereLight('#ffd9c0', '#5a2a6a', 1.1));
  const sol = new THREE.DirectionalLight('#ffc48a', 2);
  sol.position.set(20, 8, -60); escena.add(sol);

  // ---------- ciudad (siluetas con ventanas encendidas) ----------
  const ventanas = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = '#1d1030'; g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 124; y += 10) for (let x = 6; x < 60; x += 12) {
      if (Math.random() < .45) { g.fillStyle = Math.random() < .5 ? '#ffd27a' : '#ffb15a'; g.fillRect(x, y, 6, 5); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
  const matEdif = new THREE.MeshStandardMaterial({ map: ventanas, emissiveMap: ventanas, emissive: '#ffffff', emissiveIntensity: .6, roughness: .9 });
  const nE = 90;
  const edif = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matEdif, nE);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < nE; i++) {
    const fila = i % 3, x = rand(-90, 90), z = -40 - fila * 25 + rand(-5, 5);
    const h = rand(6, 26) * (1 - Math.abs(x) / 160);
    v.set(x, -6 + h / 2, z); s.set(rand(4, 9), h, rand(4, 8));
    m4.compose(v, q.identity(), s); edif.setMatrixAt(i, m4);
  }
  escena.add(edif);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshStandardMaterial({ color: '#2a1438' }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -6; escena.add(suelo);

  // ---------- globos decorativos (instanciados) ----------
  const geoGlobo = new THREE.SphereGeometry(.6, 20, 14);
  geoGlobo.scale(1, 1.2, 1);
  const cols = [tema.a, tema.b, tema.c, '#ff7ab6', '#7ce0ff', '#ffe066', '#9b7bff'];
  const nD = Math.round(140 * Math.max(.6, motor.q.mult));
  const deco = new THREE.InstancedMesh(geoGlobo, new THREE.MeshStandardMaterial({ roughness: .25, metalness: .1 }), nD);
  const dD = [];
  const c = new THREE.Color();
  for (let i = 0; i < nD; i++) {
    dD.push({ p: new THREE.Vector3(rand(-40, 40), rand(-20, 30), rand(-35, -6)), v: rand(.6, 1.6), f: rand(0, 6), objetivo: null });
    deco.setColorAt(i, c.set(cols[i % cols.length]));
  }
  escena.add(deco);
  let modoCorazon = 0;
  ctx.agregar((dt, t) => {
    for (let i = 0; i < nD; i++) {
      const d = dD[i];
      if (d.objetivo && modoCorazon) {
        d.p.lerp(d.objetivo, Math.min(1, dt * 1.6 * modoCorazon));
      } else {
        d.p.y += d.v * dt; d.p.x += Math.sin(t * .5 + d.f) * dt * .4;
        if (d.p.y > 34) d.p.y = -16;
      }
      m4.compose(d.p, q.setFromEuler(new THREE.Euler(0, 0, Math.sin(t + d.f) * .15)), s.set(1, 1, 1));
      deco.setMatrixAt(i, m4);
    }
    deco.instanceMatrix.needsUpdate = true;
  });

  // ---------- globos con tarjeta (mensajes) ----------
  const vis = () => ctx.visible(14);
  const tarjetaTex = (i) => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
    const g = cv.getContext('2d');
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 128, 160);
    g.strokeStyle = tema.a; g.lineWidth = 6; g.strokeRect(6, 6, 116, 148);
    g.fillStyle = tema.a; g.font = '700 64px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(i + 1), 64, 70);
    g.font = '30px sans-serif'; g.fillText('💌', 64, 125);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const especiales = carta.h.map((msg, i) => {
    const g = new THREE.Group();
    const col = [tema.a, tema.b, tema.c][i % 3];
    const glob = new THREE.Mesh(geoGlobo, new THREE.MeshStandardMaterial({ color: col, roughness: .18, metalness: .15, emissive: col, emissiveIntensity: .25 }));
    glob.scale.setScalar(1.35);
    const brillo = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7 }));
    brillo.position.set(-.3, .45, .62);
    const hilo = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, 1.6, 4), new THREE.MeshBasicMaterial({ color: '#f5f0ff' }));
    hilo.position.y = -1.75;
    const tarjeta = new THREE.Mesh(new THREE.PlaneGeometry(.6, .75), new THREE.MeshBasicMaterial({ map: tarjetaTex(i), side: THREE.DoubleSide }));
    tarjeta.position.y = -2.8;
    g.add(glob, brillo, hilo, tarjeta, ctx.zona(1.4));
    g.userData = { msg, i, col, x: 0, base: 0, f: rand(0, 6), glob, tarjeta };
    escena.add(g);
    return g;
  });
  function colocar() {
    const { hw } = vis();
    const n = especiales.length;
    especiales.forEach((g, i) => {
      const fila = ctx.vertical() ? i % 2 : 0;
      const cols2 = ctx.vertical() ? Math.ceil(n / 2) : n;
      const col = ctx.vertical() ? Math.floor(i / 2) : i;
      g.userData.x = ((col - (cols2 - 1) / 2) / Math.max(1, cols2 - 1)) * hw * 1.35 + (fila ? hw * .25 : 0);
      g.userData.base = ctx.vertical() ? (fila ? -1 : 3) : (i % 2 ? .4 : 2.2);
    });
  }
  colocar();
  ctx.agregar((dt, t) => especiales.forEach(g => {
    if (g.userData.roto || !g.userData.listo) return;
    g.position.set(g.userData.x + Math.sin(t * .6 + g.userData.f) * .25, g.userData.base + Math.sin(t * 1.1 + g.userData.f) * .3, 0);
    g.rotation.z = Math.sin(t * .8 + g.userData.f) * .08;
    g.userData.tarjeta.rotation.y = Math.sin(t * 1.3 + g.userData.f) * .5;
  }));

  // ---------- historia ----------
  cam.position.set(0, -2, 26);
  ctx.mirar.set(0, 4, -20);
  await volar(ctx, new THREE.Vector3(0, 1.5, 14), new THREE.Vector3(0, 1.5, 0), 3, ease.outQuint);
  especiales.forEach((g, i) => {
    g.position.set(g.userData.x, -14, 0);
    setTimeout(() => anim(2.2, k => { g.position.y = -14 + (g.userData.base + 14) * k; }, ease.out).then(() => { g.userData.listo = true; }), i * 250);
  });
  await esperar(2200 + especiales.length * 250);
  ui.pista('🎈 ' + (PT(carta.l) ? 'Estoure os balões com cartão' : 'Revienta los globos que tienen tarjeta'));
  ui.puntos(especiales.length);

  await tocarTodos(motor, especiales, async (g) => {
    ui.pista(null);
    g.userData.roto = true;
    sonar.pop();
    ctx.fuegos.explotar(g.position.clone(), g.userData.col, 140, 5);
    confeti(ctx, g.position.clone(), [g.userData.col, '#ffffff', tema.b], 70, 5);
    g.userData.glob.visible = false; g.children[1].visible = false; g.children[2].visible = false;
    // la tarjeta viene hacia ti girando
    const t0 = g.userData.tarjeta;
    const desde = t0.getWorldPosition(new THREE.Vector3());
    g.remove(t0); escena.add(t0); t0.position.copy(desde);
    const hacia = new THREE.Vector3(ctx.vertical() ? 0 : -vis().hw * .45, ctx.vertical() ? 3 : 1.5, 8);
    await anim(.9, k => { t0.position.lerpVectors(desde, hacia, k); t0.rotation.y = k * Math.PI * 2; t0.scale.setScalar(1 + k * 1.8); }, ease.inOut);
    await ui.mensaje({ etiqueta: `🎈 ${g.userData.i + 1} / ${especiales.length}`, titulo: g.userData.msg.t, texto: g.userData.msg.x, estilo: ctx.vertical() ? 'abajo' : 'derecha' });
    ui.marcarPunto(g.userData.i);
    await anim(.5, k => { t0.scale.setScalar(Math.max(.001, 2.8 * (1 - k))); t0.position.y += .05; }, ease.in);
    escena.remove(t0); escena.remove(g);
  }, { prueba: opciones.prueba });

  // ---------- final: los globos forman un corazón ----------
  const cor = puntosCorazon(nD, 9);
  dD.forEach((d, i) => { d.objetivo = new THREE.Vector3(cor[i * 3], cor[i * 3 + 1] + 9, cor[i * 3 + 2] * .3 - 16); });
  await volar(ctx, new THREE.Vector3(0, 6, 18), new THREE.Vector3(0, 8, -16), 2.4);
  sonar.whoosh();
  await anim(3, k => { modoCorazon = k; }, ease.inOut);
  sonar.acierto();
  confeti(ctx, new THREE.Vector3(0, 6, 0), cols, Math.round(260 * Math.max(.6, motor.q.mult)), 16);
  await esperar(1500);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'globos', centro: new THREE.Vector3(0, 8, -2), dist: 20, colores: [tema.a, tema.b, '#ffffff', '#ffe066'] });
}
