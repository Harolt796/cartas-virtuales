// 🎂 Pastel de Cumpleaños: enciende las velas, sopla (micrófono o mantener) y revienta los globos con deseos
import { THREE, anim, ease, esperar, rand, sonar, base, tocarTodos, finalNombre, volar, confeti, spriteEmoji } from '../kit.js';
import { confetiSuelo } from '../decor.js';
import { escucharSoplido } from '../sonido.js';
import { texturaBrillo } from '../util.js';

const PT = l => l === 'pt';

export default async function pastel(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, {
    fondo: '#140a1c', estrellas: 0, brillo: [.26, .45, .85],
    niebla: new THREE.Fog('#140a1c', 18, 50)
  });
  const { escena, cam } = ctx;
  const amb = new THREE.HemisphereLight('#ffe3c4', '#2a1430', .65);
  escena.add(amb);
  const foco = new THREE.SpotLight('#fff0dd', 42, 30, .55, .5, 1.3);
  foco.position.set(-3, 11, 6); escena.add(foco); escena.add(foco.target);

  // ---------- luces de fiesta borrosas (bokeh) ----------
  const tb = texturaBrillo();
  const cols = [tema.a, tema.b, tema.c, '#ffd36b', '#7ce0ff'];
  for (let i = 0; i < 46; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tb, color: cols[i % cols.length], transparent: true, opacity: rand(.15, .45), depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.position.set(rand(-26, 26), rand(-4, 14), rand(-30, -14)); s.scale.setScalar(rand(1.5, 5));
    escena.add(s);
  }
  // guirnalda de focos
  const guirnalda = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const x = -13 + i, y = 7.5 - Math.cos((i - 12.5) / 12.5 * Math.PI / 2) * 1.6;
    const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }));
    b.position.set(x, y, -6);
    const h = ctx.halo(cols[i % cols.length], 1.4, .55); h.position.copy(b.position);
    guirnalda.add(b, h);
  }
  escena.add(guirnalda);

  // ---------- mesa y pastel ----------
  const mesa = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, .3, 64), new THREE.MeshStandardMaterial({ color: '#3a1f2e', roughness: .6 }));
  mesa.position.y = -2.35; escena.add(mesa);
  mesa.material.map = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#3a1f2e'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,158,196,.12)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
  mesa.material.color.set('#ffffff'); mesa.material.needsUpdate = true;
  confetiSuelo(ctx, { cantidad: 260, radio: 6.6, centro: new THREE.Vector3(0, -2.19, 0), colores: [tema.a, tema.b, '#ffd36b', '#7ce0ff', '#ffffff'] });
  // regalitos alrededor del pastel
  [[-4.6, 1.2, tema.b, .9], [4.3, 1.6, '#7ce0ff', .75], [-3.8, 3.4, '#ffd36b', .6]].forEach(([x, z, col, t]) => {
    const r = new THREE.Group();
    const caja = new THREE.Mesh(new THREE.BoxGeometry(t, t, t), new THREE.MeshStandardMaterial({ color: col, roughness: .45 })); caja.position.y = t / 2; r.add(caja);
    [0, Math.PI / 2].forEach(a => { const c = new THREE.Mesh(new THREE.BoxGeometry(t * 1.02, t * 1.02, t * .16), new THREE.MeshStandardMaterial({ color: '#fff3c4', metalness: .4, roughness: .3 })); c.position.y = t / 2; c.rotation.y = a; r.add(c); });
    const m = new THREE.Mesh(new THREE.TorusGeometry(t * .16, t * .05, 8, 16), new THREE.MeshStandardMaterial({ color: '#fff3c4', metalness: .4, roughness: .3 })); m.position.y = t + .05; r.add(m);
    r.position.set(x, -2.2, z); r.rotation.y = rand(0, 3); escena.add(r);
  });
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.6, .15, 64), new THREE.MeshStandardMaterial({ color: '#f4f0ff', roughness: .25, metalness: .2 }));
  plato.position.y = -2.12; escena.add(plato);
  const filo = new THREE.Mesh(new THREE.TorusGeometry(2.86, .05, 8, 96), new THREE.MeshStandardMaterial({ color: '#e8c060', metalness: 1, roughness: .25 })); filo.rotation.x = Math.PI / 2; filo.position.y = -2.05; escena.add(filo);

  const pastelG = new THREE.Group();
  escena.add(pastelG);
  const crema = new THREE.MeshStandardMaterial({ color: '#fff3f7', roughness: .55 });
  const pisos = [[2.2, .95, '#ff9ec4'], [1.6, .85, '#ffd1e3'], [1.08, .75, '#ff9ec4']];
  let y = -2.05;
  const sprinkGeo = new THREE.CapsuleGeometry(.025, .09, 2, 6);
  pisos.forEach(([r, h, col], i) => {
    const piso = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64), new THREE.MeshStandardMaterial({ color: col, roughness: .6 }));
    piso.position.y = y + h / 2; pastelG.add(piso);
    // borde de crema y chorreados
    const borde = new THREE.Mesh(new THREE.TorusGeometry(r, .1, 10, 64), crema);
    borde.rotation.x = Math.PI / 2; borde.position.y = y + h; pastelG.add(borde);
    for (let k = 0; k < 18; k++) {
      const a = k / 18 * Math.PI * 2 + i;
      const gota = new THREE.Mesh(new THREE.CapsuleGeometry(.09, rand(.15, .45), 4, 8), crema);
      gota.position.set(Math.cos(a) * r, y + h - .2, Math.sin(a) * r);
      pastelG.add(gota);
    }
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .05, 64), crema);
    tapa.position.y = y + h; pastelG.add(tapa);
    // granitos de colores
    const n = Math.round(r * 40);
    const im = new THREE.InstancedMesh(sprinkGeo, new THREE.MeshStandardMaterial({ roughness: .4 }), n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let k = 0; k < n; k++) {
      const rr = Math.sqrt(Math.random()) * (r - .15), a = rand(0, 6.28);
      q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, rand(0, 6.28)));
      m4.compose(new THREE.Vector3(Math.cos(a) * rr, y + h + .04, Math.sin(a) * rr), q, new THREE.Vector3(1, 1, 1));
      im.setMatrixAt(k, m4); im.setColorAt(k, c.set(cols[k % cols.length]));
    }
    pastelG.add(im);
    y += h;
  });

  // ---------- velas ----------
  const texRayas = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 256);
    g.fillStyle = tema.a; for (let i = -2; i < 12; i++) { g.save(); g.translate(0, i * 26); g.rotate(-.5); g.fillRect(0, 0, 120, 10); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const texLlama = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 92, 2, 32, 80, 60);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,220,120,1)'); gr.addColorStop(.6, 'rgba(255,120,20,.7)'); gr.addColorStop(1, 'rgba(255,80,0,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(58, 60, 56, 120, 32, 122); g.bezierCurveTo(8, 120, 6, 60, 32, 4); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const velas = [];
  const NV = 5;
  for (let i = 0; i < NV; i++) {
    const a = i / NV * Math.PI * 2 + .3;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * .68, y, Math.sin(a) * .68);
    const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .75, 16), new THREE.MeshStandardMaterial({ map: texRayas, roughness: .5 }));
    cuerpo.position.y = .375;
    const mecha = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .1, 6), new THREE.MeshBasicMaterial({ color: '#222' }));
    mecha.position.y = .8;
    const llama = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLlama, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    llama.scale.set(.22, .42, 1); llama.position.y = .98; llama.visible = false;
    const brillo = ctx.halo('#ffb347', 1.4, .0); brillo.position.y = .98;
    const luz = new THREE.PointLight('#ffae42', 0, 5, 1.8); luz.position.y = 1.1;
    g.add(cuerpo, mecha, llama, brillo, luz, ctx.zona(.5));
    g.userData = { llama, brillo, luz, encendida: false, inclin: 0 };
    pastelG.add(g);
    velas.push(g);
  }
  let viento = 0;
  ctx.agregar((dt, t) => {
    velas.forEach((v, i) => {
      const u = v.userData; if (!u.encendida) return;
      const f = 1 + Math.sin(t * 18 + i * 3) * .08 + Math.sin(t * 31 + i) * .05;
      u.llama.scale.set(.22 * (1 + viento * .4), .42 * f * (1 - viento * .5), 1);
      u.llama.material.rotation = -viento * .9 + Math.sin(t * 7 + i) * .05;
      u.llama.position.x = viento * .08;
      u.luz.intensity = 3.2 * f * (1 - viento * .6);
      u.brillo.material.opacity = .45 * f;
    });
    guirnalda.children.forEach((c, i) => { if (c.isSprite) c.material.opacity = .35 + Math.sin(t * 2 + i) * .2; });
  });

  // humito al apagar
  function humo(p) {
    for (let k = 0; k < 6; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tb, color: '#cfc6d8', transparent: true, opacity: .35, depthWrite: false }));
      s.position.copy(p); s.scale.setScalar(.2); escena.add(s);
      const dx = rand(-.3, .3), dur = rand(1.4, 2.4);
      anim(dur, k2 => { s.position.set(p.x + dx * k2, p.y + k2 * 1.8, p.z); s.scale.setScalar(.2 + k2 * .9); s.material.opacity = .35 * (1 - k2); }, ease.out).then(() => escena.remove(s));
    }
  }

  // ---------- historia ----------
  const lejos = () => ctx.vertical() ? 13 : 9.5;
  cam.position.set(0, 9, lejos() + 8);
  ctx.mirar.set(0, -.6, 0);
  await volar(ctx, new THREE.Vector3(0, 2.2, lejos()), new THREE.Vector3(0, -.4, 0), 3, ease.outQuint);

  // 1) encender velas
  ui.pista('🕯️ ' + (PT(carta.l) ? 'Toque em cada vela para acendê-la' : 'Toca cada vela para encenderla'));
  ui.hud(PT(carta.l) ? 'Parabéns!' : '¡Feliz cumple!', '🕯️ ' + (PT(carta.l) ? 'Acenda as velas' : 'Enciende las velas'), `0 / ${NV}`);
  let encendidas = 0;
  await tocarTodos(motor, velas, async (v) => {
    const u = v.userData;
    u.encendida = true; u.llama.visible = true;
    sonar.fuego();
    anim(.4, k => u.llama.scale.set(.22 * k, .42 * k, 1), ease.outBack);
    ctx.fuegos.explotar(v.localToWorld(new THREE.Vector3(0, 1, 0)), '#ffcc66', 30, 1.5);
    encendidas++;
    ui.hudContador(`${encendidas} / ${NV}`);
    if (encendidas === 1) ui.pista(null);
  }, { prueba: opciones.prueba });
  ui.hud(null);
  // baja la luz del ambiente para que brillen las velas
  anim(1.2, k => { amb.intensity = .65 - k * .4; foco.intensity = 70 - k * 50; });
  await volar(ctx, new THREE.Vector3(0, 1.4, lejos() - 2.5), new THREE.Vector3(0, .4, 0), 1.6);

  // 2) soplar
  ui.pista('🌬️ ' + (PT(carta.l) ? 'Faça um pedido e assopre!' : '¡Pide un deseo y sopla!'));
  const modo = opciones.prueba ? 1 : await ui.opciones([
    '🎤 ' + (PT(carta.l) ? 'Assoprar no microfone' : 'Soplar al micrófono'),
    '👆 ' + (PT(carta.l) ? 'Segurar para assoprar' : 'Mantener apretado para soplar')
  ]);
  let parar = null;
  await new Promise(async resolve => {
    const terminar = () => { if (parar) parar(); resolve(); };
    if (modo === 0) {
      try {
        ui.pista('🎤 ' + (PT(carta.l) ? 'Assopre forte perto do microfone' : 'Sopla fuerte cerca del micrófono'));
        parar = await escucharSoplido(terminar, n => { viento = Math.min(1, n * 1.6); ui.barra(Math.min(1, n / .42)); });
        return;
      } catch (e) { ui.pista('👆 ' + (PT(carta.l) ? 'Sem microfone: segure a tela' : 'Sin micrófono: mantén apretada la pantalla')); }
    } else ui.pista('👆 ' + (PT(carta.l) ? 'Segure a tela para assoprar' : 'Mantén apretada la pantalla para soplar'));
    let apretado = !!opciones.prueba, carga = 0;
    const down = () => { apretado = true; sonar.soplo(); };
    const up = () => { apretado = false; };
    motor.canvas.addEventListener('pointerdown', down); addEventListener('pointerup', up);
    const q = ctx.agregar(dt => {
      carga = Math.max(0, Math.min(1, carga + (apretado ? dt / 1.6 : -dt)));
      viento = carga; ui.barra(carga);
      if (carga >= 1) { q(); motor.canvas.removeEventListener('pointerdown', down); removeEventListener('pointerup', up); resolve(); }
    });
  });
  ui.barra(null); ui.pista(null);
  sonar.soplo();
  velas.forEach((v, i) => setTimeout(() => {
    const u = v.userData;
    anim(.35, k => { u.llama.scale.set(.22 * (1 - k), .42 * (1 - k), 1); u.luz.intensity = 3 * (1 - k); u.brillo.material.opacity = .45 * (1 - k); })
      .then(() => { u.encendida = false; u.llama.visible = false; });
    humo(v.localToWorld(new THREE.Vector3(0, 1, 0)));
  }, i * 90));
  viento = 0;
  await esperar(900);
  // ¡sorpresa! se prenden las luces
  sonar.acierto();
  anim(.8, k => { amb.intensity = .25 + k * .5; foco.intensity = 20 + k * 50; });
  confeti(ctx, new THREE.Vector3(0, 1, 0), [tema.a, tema.b, tema.c, '#ffffff', '#ffd36b'], Math.round(320 * Math.max(.6, motor.q.mult)));

  // 3) globos con deseos
  await volar(ctx, new THREE.Vector3(0, 2.6, lejos() + 1), new THREE.Vector3(0, 1.4, 0), 1.6);
  const vis = ctx.visible(lejos() + 1);
  const globos = carta.h.map((msg, i) => {
    const g = new THREE.Group();
    const col = [tema.a, tema.b, tema.c][i % 3];
    const glob = new THREE.Mesh(new THREE.SphereGeometry(.75, 32, 24), new THREE.MeshStandardMaterial({ color: col, roughness: .2, metalness: .1, emissive: col, emissiveIntensity: .25 }));
    glob.scale.y = 1.18;
    const nudo = new THREE.Mesh(new THREE.ConeGeometry(.1, .16, 10), glob.material); nudo.position.y = -.92; nudo.rotation.x = Math.PI;
    const hilo = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 2.4, 4), new THREE.MeshBasicMaterial({ color: '#eee' })); hilo.position.y = -2.15;
    const em = spriteEmoji('🎁', .7); em.position.set(0, 0, .8);
    g.add(glob, nudo, hilo, em, ctx.zona(1));
    const x = (i - (carta.h.length - 1) / 2) * Math.min(2.4, vis.hw * .62);
    g.userData = { msg, i, x, fase: rand(0, 6) };
    g.position.set(x, -6, 1);
    escena.add(g);
    anim(2, k => { g.position.y = -6 + k * 8.6; }, ease.out);
    return g;
  });
  ctx.agregar((dt, t) => globos.forEach(g => { if (!g.userData.roto) { g.rotation.z = Math.sin(t + g.userData.fase) * .12; g.position.x = g.userData.x + Math.sin(t * .8 + g.userData.fase) * .2; } }));
  await esperar(1800);
  ui.pista('🎈 ' + (PT(carta.l) ? 'Estoure os balões para ler os desejos' : 'Revienta los globos para leer los deseos'));
  ui.puntos(globos.length);
  await tocarTodos(motor, globos, async (g) => {
    ui.pista(null);
    g.userData.roto = true;
    sonar.pop();
    ctx.fuegos.explotar(g.position, g.children[0].material.color.getStyle(), 160, 5);
    confeti(ctx, g.position.clone(), [tema.a, tema.b, '#ffffff'], 80, 6);
    escena.remove(g);
    await ui.mensaje({ etiqueta: `🎁 ${PT(carta.l) ? 'Desejo' : 'Deseo'} ${g.userData.i + 1} / ${globos.length}`, titulo: g.userData.msg.t, texto: g.userData.msg.x, estilo: 'abajo' });
    ui.marcarPunto(g.userData.i);
  }, { prueba: opciones.prueba });

  // ---------- final ----------
  await volar(ctx, new THREE.Vector3(0, 3.5, lejos() + 7), new THREE.Vector3(0, 3.5, 0), 2);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'pastel', centro: new THREE.Vector3(0, 3.5, 0), dist: lejos() + 7, colores: [tema.a, '#ffd36b', '#ffffff', tema.b] });
}
