// 🍾 Botella en el Mar: llega con las olas, la destapas, desenrollas el pergamino y su nombre aparece en la arena
import { THREE, anim, ease, esperar, rand, sonar, base, finalNombre, volar, cielo } from '../kit.js';
import { palmera, concha, estrellaMar, bandada } from '../decor.js';
import { partirTexto, ajustarFuente } from '../util.js';

const PT = l => l === 'pt';

export default async function botella(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const ctx = base(motor, { estrellas: 0, brillo: [.32, .5, .72], niebla: new THREE.Fog('#ffb38a', 60, 300) });
  const { escena, cam } = ctx;
  cielo(ctx, { arriba: '#2b2a6e', medio: '#d0608a', horizonte: '#ffc07a', sol: '#fff0c0', solDir: [0, .05, -1], solTam: .09 });
  escena.add(new THREE.HemisphereLight('#ffd6b0', '#3a4a7a', 1));
  const sol = new THREE.DirectionalLight('#ffb070', 2.2); sol.position.set(0, 10, -80); escena.add(sol);

  // ---------- mar con olas ----------
  const marMat = new THREE.ShaderMaterial({
    fog: false,
    uniforms: { uT: { value: 0 }, uProf: { value: new THREE.Color('#123a66') }, uSup: { value: new THREE.Color('#3a7fb0') }, uSol: { value: new THREE.Color('#ffc58a') } },
    vertexShader: `uniform float uT; varying float vH; varying vec3 vW;
      float ola(vec2 p){ return sin(p.x*0.18+uT*1.2)*0.35 + sin(p.y*0.25-uT*1.6)*0.45 + sin((p.x+p.y)*0.5+uT*2.3)*0.12; }
      void main(){ vec3 p = position; float h = ola(p.xy); p.z += h; vH = h; vec4 w = modelMatrix*vec4(p,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uProf; uniform vec3 uSup; uniform vec3 uSol; varying float vH; varying vec3 vW;
      void main(){ vec3 c = mix(uProf, uSup, smoothstep(-0.6, 0.6, vH));
        float camino = exp(-abs(vW.x)*0.06) * smoothstep(0.0, -150.0, vW.z);
        c += uSol * camino * (0.35 + 0.65*smoothstep(0.2, 0.7, vH));
        c = mix(c, vec3(1.0,0.75,0.6), smoothstep(-40.0, -220.0, vW.z)*0.55);
        float espuma = smoothstep(0.62, 0.8, vH); c = mix(c, vec3(1.0), espuma*0.5);
        gl_FragColor = vec4(c, 1.0); }`
  });
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(500, 300, 160, 100), marMat);
  mar.rotation.x = -Math.PI / 2; mar.position.set(0, -1.2, -140); escena.add(mar);
  const altura = (x, z, t) => { const px = x, py = -(z + 140); return Math.sin(px * .18 + t * 1.2) * .35 + Math.sin(py * .25 - t * 1.6) * .45 + Math.sin((px + py) * .5 + t * 2.3) * .12 - 1.2; };

  // arena
  const arenaTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = '#e8c79a'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '150,110,60' : '255,240,210'},${rand(.05, .2)})`; g.fillRect(rand(0, 256), rand(0, 256), 1.5, 1.5); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(20, 8); return t;
  })();
  const arena = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.MeshStandardMaterial({ map: arenaTex, roughness: 1 }));
  arena.rotation.x = -Math.PI / 2 + .05; arena.position.set(0, -1.1, 18); escena.add(arena);
  // palmeras, conchas, estrellas de mar y gaviotas
  const yArena = z => -1.1 + .05 * (18 - z);
  [[-7.5, 9, .3, 7], [-11, 4, .2, 6], [8.5, 8, -.3, 7.5], [12, 2, -.2, 5.5]].forEach(([x, z, inc, al]) => { const p = palmera(al, inc); p.position.set(x, yArena(z), z); p.rotation.y = rand(0, 6.28); escena.add(p); const s = ctx.sombra(3, .35); s.position.set(x + 1, yArena(z) + .03, z); escena.add(s); });
  for (let i = 0; i < 14; i++) { const x = rand(-9, 9), z = rand(3, 14); const o = i % 3 ? concha(['#ffd9c2', '#ffe9d6', '#f2b8a0'][i % 3]) : estrellaMar(['#ff7a4a', '#ff9e5a'][i % 2]); o.position.set(x, yArena(z) + .04, z); o.rotation.y = rand(0, 6.28); o.scale.setScalar(rand(.7, 1.2)); escena.add(o); }
  bandada(ctx, 7, { centro: new THREE.Vector3(0, 14, -45), radio: 22, color: '#3a2a3a', tam: .9 });
  // orilla con espuma que va y viene
  const orillaMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 });
  const orilla = new THREE.Mesh(new THREE.PlaneGeometry(400, 3), orillaMat);
  orilla.rotation.x = -Math.PI / 2; orilla.position.set(0, -1.05, -10); escena.add(orilla);
  ctx.agregar((dt, t) => {
    marMat.uniforms.uT.value = t;
    orilla.position.z = -11 + Math.sin(t * .7) * 1.5; orillaMat.opacity = .35 + Math.sin(t * .7) * .2;
  });

  // ---------- botella ----------
  const perfil = [[0, -1], [.45, -1], [.5, -.9], [.5, .3], [.42, .55], [.2, .8], [.17, 1.1], [.19, 1.15], [.17, 1.2], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y));
  const vidrio = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uC: { value: new THREE.Color('#9fe0c8') } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)),2.0); gl_FragColor = vec4(uC*(0.5+f), 0.18+f*0.6); }'
  });
  const botellaG = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 32), vidrio);
  const corcho = new THREE.Mesh(new THREE.CylinderGeometry(.16, .14, .35, 16), new THREE.MeshStandardMaterial({ color: '#a8743f', roughness: .9 }));
  corcho.position.y = 1.3;
  const papelMat = new THREE.MeshStandardMaterial({ color: '#f3e2bd', roughness: .9 });
  const rollo = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 1.3, 20), papelMat);
  rollo.position.y = -.2;
  const lazo = new THREE.Mesh(new THREE.TorusGeometry(.23, .03, 8, 24), new THREE.MeshStandardMaterial({ color: tema.a }));
  lazo.rotation.x = Math.PI / 2; lazo.position.y = -.2;
  botellaG.add(rollo, lazo, cuerpo, corcho, ctx.zona(1.6));
  botellaG.rotation.z = Math.PI / 2.6;
  botellaG.scale.setScalar(.9);
  escena.add(botellaG);
  const brilloBot = ctx.halo('#fff2c8', 3, .45); escena.add(brilloBot);
  let flotando = true, pos = new THREE.Vector3(14, 0, -70);
  ctx.agregar((dt, t) => {
    if (flotando) {
      const h = altura(pos.x, pos.z, t);
      botellaG.position.set(pos.x, h + .25, pos.z);
      botellaG.rotation.set(Math.sin(t * 1.3) * .2, t * .2, Math.PI / 2.6 + Math.sin(t * 1.7) * .15);
    }
    brilloBot.position.copy(botellaG.position);
  });

  // ---------- historia ----------
  cam.position.set(0, 6, 30);
  ctx.mirar.set(0, 1, -40);
  await volar(ctx, new THREE.Vector3(0, 2.2, 14), new THREE.Vector3(4, .5, -30), 3, ease.outQuint);
  // la botella llega con las olas
  const p0 = pos.clone();
  await anim(6, k => { pos.lerpVectors(p0, new THREE.Vector3(1, 0, -6), k); }, ease.inOut);
  flotando = false;
  sonar.gota();
  const llegada = botellaG.position.clone();
  await anim(.8, k => { botellaG.position.lerpVectors(llegada, new THREE.Vector3(1, -.5, 2), k); botellaG.rotation.z = Math.PI / 2.6 + k * .3; }, ease.out);
  await volar(ctx, new THREE.Vector3(.5, 1.8, 7.5), new THREE.Vector3(1, -.3, 2), 1.6);

  // 1) destapar
  ui.pista('🍾 ' + (PT(carta.l) ? 'Arraste para cima para tirar a rolha' : 'Arrastra hacia arriba para sacar el corcho'));
  let p = 0;
  await new Promise(resolve => {
    let y0 = null;
    const down = e => { y0 = e.clientY; }, up = () => { y0 = null; };
    const move = e => { if (y0 != null) p = Math.max(p, Math.min(1, (y0 - e.clientY) / (innerHeight * .3))); };
    motor.canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);
    const q = ctx.agregar((dt, t) => {
      if (opciones.prueba) p = Math.min(1, p + dt);
      corcho.position.y = 1.3 + p * .35; botellaG.position.x = 1 + Math.sin(t * 40) * p * .02;
      ui.barra(p);
      if (p >= 1) { q(); motor.canvas.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); resolve(); }
    });
  });
  ui.barra(null); ui.pista(null);
  sonar.pop();
  const pc = corcho.getWorldPosition(new THREE.Vector3());
  botellaG.remove(corcho); escena.add(corcho); corcho.position.copy(pc);
  anim(1.2, k => { corcho.position.set(pc.x - k * 3, pc.y + Math.sin(k * Math.PI) * 3, pc.z + k); corcho.rotation.x += .3; }, ease.lineal).then(() => escena.remove(corcho));
  ctx.fuegos.explotar(pc, '#fff2c8', 80, 3);

  // 2) sale el pergamino y se desenrolla
  const pr = rollo.getWorldPosition(new THREE.Vector3());
  botellaG.remove(rollo); botellaG.remove(lazo);
  anim(1, k => { botellaG.position.y = -.5 - k * .6; }, ease.in);
  const perg = new THREE.Group();
  const anchoP = ctx.vertical() ? 3 : 4.2, altoP = ctx.vertical() ? 4.4 : 3.2;
  const hojaTex = (() => {
    const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * altoP / anchoP);
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(c.width / 2, c.height / 2, 50, c.width / 2, c.height / 2, c.width * .7);
    gr.addColorStop(0, '#f8ebcc'); gr.addColorStop(1, '#d9b98a'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,80,30,${rand(.02, .07)})`; g.fillRect(rand(0, c.width), rand(0, c.height), 2, 2); }
    g.textAlign = 'center'; g.fillStyle = '#6b3f1d';
    const sal = carta.para ? `Para ${carta.para},` : (PT(carta.l) ? 'Para você,' : 'Para ti,');
    ajustarFuente(g, sal, c.width - 120, 64, '"Great Vibes", Georgia, serif');
    g.fillText(sal, c.width / 2, 110);
    g.font = '30px Georgia, serif';
    let y = 190;
    carta.h.forEach(h => { partirTexto(g, '✦ ' + h.t, c.width - 140).slice(0, 2).forEach(l => { g.fillText(l, c.width / 2, y); y += 40; }); y += 18; });
    if (carta.de) { ajustarFuente(g, '— ' + carta.de, c.width - 120, 56, '"Great Vibes", Georgia, serif'); g.fillText('— ' + carta.de, c.width / 2, c.height - 70); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const hojaMesh = new THREE.Mesh(new THREE.PlaneGeometry(anchoP, altoP), new THREE.MeshStandardMaterial({ map: hojaTex, roughness: .9, side: THREE.DoubleSide }));
  const rodIzq = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, altoP + .1, 16), papelMat);
  const rodDer = rodIzq.clone();
  hojaMesh.scale.x = .02;
  perg.add(hojaMesh, rodIzq, rodDer);
  perg.position.copy(pr); escena.add(perg);
  const destino = new THREE.Vector3(.5, 1.75, 4.6);
  await anim(1.2, k => { perg.position.lerpVectors(pr, destino, k); perg.rotation.y = (1 - k) * 2; perg.scale.setScalar(.4 + k * .6); }, ease.inOut);
  perg.lookAt(cam.position);
  ui.pista('📜 ' + (PT(carta.l) ? 'Arraste para os lados para desenrolar' : 'Arrastra hacia los lados para desenrollar'));
  let u = 0;
  await new Promise(resolve => {
    let x0 = null;
    const down = e => { x0 = e.clientX; }, up = () => { x0 = null; };
    const move = e => { if (x0 != null) u = Math.max(u, Math.min(1, Math.abs(e.clientX - x0) / (innerWidth * .28))); };
    motor.canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);
    let tic = 0;
    const q = ctx.agregar(dt => {
      if (opciones.prueba) u = Math.min(1, u + dt);
      hojaMesh.scale.x = Math.max(.02, u);
      rodIzq.position.x = -anchoP / 2 * u; rodDer.position.x = anchoP / 2 * u;
      rodIzq.rotation.y += dt * 4 * (u < 1 ? 1 : 0);
      tic += dt; if (u > .05 && u < 1 && tic > .1) { tic = 0; sonar.click(); }
      if (u >= 1) { q(); motor.canvas.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); resolve(); }
    });
  });
  ui.pista(null);
  sonar.campana();
  ui.puntos(carta.h.length);
  for (let i = 0; i < carta.h.length; i++) {
    await ui.mensaje({ etiqueta: `📜 ${i + 1} / ${carta.h.length}`, titulo: carta.h[i].t, texto: carta.h[i].x, estilo: 'abajo' });
    ui.marcarPunto(i);
  }

  // ---------- final: el pergamino se vuela y su nombre aparece en la arena ----------
  sonar.whoosh();
  const pp = perg.position.clone();
  anim(1.6, k => { perg.position.set(pp.x, pp.y + k * 6, pp.z - k * 10); perg.rotation.z = k * 2; perg.scale.setScalar(Math.max(.01, 1 - k)); }, ease.in).then(() => escena.remove(perg));
  const arenaNombre = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 384;
    const g = c.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle'; ajustarFuente(g, carta.para || carta.t, 760, 200, '"Great Vibes", Georgia, serif');
    g.fillStyle = 'rgba(120,80,40,.55)'; g.fillText(carta.para || carta.t, 512, 200);
    g.fillStyle = 'rgba(255,240,215,.35)'; g.fillText(carta.para || carta.t, 506, 194);
    g.font = '120px sans-serif'; g.fillText(tema.emoji, 900, 300);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const escritoMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uMap: { value: arenaNombre }, uK: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform sampler2D uMap; uniform float uK; varying vec2 vUv; void main(){ vec4 c = texture2D(uMap, vUv); float m = smoothstep(uK, uK-0.04, vUv.x); gl_FragColor = vec4(c.rgb, c.a*m); }'
  });
  const escrito = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), escritoMat);
  escrito.rotation.x = -Math.PI / 2 + .05; escrito.position.set(0, -1.02, 3);
  escena.add(escrito);
  await volar(ctx, new THREE.Vector3(0, 6, 9), new THREE.Vector3(0, -1, 2), 1.8);
  sonar.brillo();
  await anim(3, k => { escritoMat.uniforms.uK.value = k * 1.05; }, ease.inOut);
  await esperar(1000);
  await volar(ctx, new THREE.Vector3(0, 3.5, 16), new THREE.Vector3(0, 3.5, -4), 2);
  await finalNombre(ctx, ui, carta, opciones, { forma: 'ola', centro: new THREE.Vector3(0, 4.5, -4), dist: 20, colores: ['#fff0c0', '#ffc58a', tema.a, '#ffffff'] });
}
