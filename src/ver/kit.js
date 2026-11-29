// Base común para todas las plantillas: escena, cámara con parallax, toques, final con partículas
import * as THREE from 'three';
import { anim, ease, esperar, rand, texturaBrillo, texturaNebulosa, puntosCorazon, puntosTexto, puntosEsfera, FORMAS, texturaSombra } from './util.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { NubeParticulas, Fuegos, crearEstrellas } from './particulas.js';
import { sonar } from './sonido.js';

export { THREE, anim, ease, esperar, rand, sonar };

let _sombra = null;
const SOMBRA = () => _sombra || (_sombra = texturaSombra());

export function base(motor, {
  fondo = '#07040f', niebla = null, brillo = [.45, .45, .62], fov = 50, estrellas = 2000, radioEstrellas = 320,
  nebulosas = [], exposicion = .95, reflejos = .12, polvo = '#ffe9c4'
} = {}) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(fondo);
  if (niebla) escena.fog = niebla;
  const cam = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, 0.1, 2000);
  motor.usarEscena(escena, cam);
  motor.brillo(...brillo);
  motor.renderer.toneMappingExposure = exposicion;
  // reflejos suaves en todos los materiales (metal, vidrio, cerámica, pétalos)
  if (reflejos) {
    if (!motor._ambiente) { const pm = new THREE.PMREMGenerator(motor.renderer); motor._ambiente = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); }
    escena.environment = motor._ambiente; escena.environmentIntensity = reflejos;
  }

  const ctx = {
    escena, cam, motor,
    mirar: new THREE.Vector3(),
    parallax: 1,
    fuegos: new Fuegos(escena, Math.round(5000 * Math.max(.6, motor.q.mult))),
    quitadores: [],
    agregar(fn) { const q = motor.agregar(fn); this.quitadores.push(q); return q; },
    // medio ancho / alto visible a una distancia
    visible(dist) { const hh = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * dist; return { hw: hh * cam.aspect, hh }; },
    vertical() { return cam.aspect < 1; },
    halo(color, tam, opacidad = .7) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: opacidad }));
      s.scale.setScalar(tam); return s;
    },
    zona(radio) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(radio, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
      m.userData.zona = true; return m;
    }
  };

  if (estrellas) {
    const e = crearEstrellas(Math.round(estrellas * motor.q.mult), radioEstrellas);
    e.material.uniforms.uPixel.value = motor.renderer.getPixelRatio();
    escena.add(e);
    ctx.estrellas = e;
    ctx.agregar((dt, t) => e.userData.tick(t));
  }
  nebulosas.forEach(([col, x, y, z, tam]) => {
    const c = new THREE.Color(col);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaNebulosa(`rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},ALPHA)`), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6, fog: false }));
    s.position.set(x, y, z); s.scale.setScalar(tam || 200);
    escena.add(s);
  });

  // polvo de luz que flota delante de la cámara (profundidad y vida)
  if (polvo) {
    const nP = Math.round(90 * Math.max(.5, motor.q.mult)), pP = new Float32Array(nP * 3), vP = [];
    for (let i = 0; i < nP; i++) { pP.set([rand(-14, 14), rand(-8, 12), rand(-10, 8)], i * 3); vP.push([rand(-.15, .15), rand(.05, .3), rand(0, 6)]); }
    const gP = new THREE.BufferGeometry(); gP.setAttribute('position', new THREE.BufferAttribute(pP, 3));
    const mP = new THREE.PointsMaterial({ size: .16, map: TEX(), color: polvo, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const ptsP = new THREE.Points(gP, mP); ptsP.frustumCulled = false; escena.add(ptsP);
    ctx.polvo = ptsP;
    ctx.agregar((dt, t) => {
      for (let i = 0; i < nP; i++) { const k = i * 3, v = vP[i]; pP[k] += (v[0] + Math.sin(t * .5 + v[2]) * .1) * dt; pP[k + 1] += v[1] * dt; if (pP[k + 1] > 12) pP[k + 1] = -8; }
      gP.attributes.position.needsUpdate = true;
      mP.opacity = .3 + Math.sin(t * .7) * .12;
    });
  }
  // sombra suave bajo un objeto
  ctx.sombra = (radio, opacidad = .55) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radio * 2, radio * 2), new THREE.MeshBasicMaterial({ map: SOMBRA(), transparent: true, opacity: opacidad, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = -1; return m;
  };

  // parallax con mouse o inclinación del celular
  const obj = { x: 0, y: 0 }, act = { x: 0, y: 0 };
  const onMove = e => { obj.x = e.clientX / innerWidth - .5; obj.y = e.clientY / innerHeight - .5; };
  const onTilt = e => { if (e.gamma == null) return; obj.x = Math.max(-.5, Math.min(.5, e.gamma / 50)); obj.y = Math.max(-.5, Math.min(.5, (e.beta - 50) / 60)); };
  addEventListener('pointermove', onMove);
  addEventListener('deviceorientation', onTilt);
  ctx.quitadores.push(() => { removeEventListener('pointermove', onMove); removeEventListener('deviceorientation', onTilt); });
  ctx.agregar((dt) => {
    ctx.fuegos.tick(dt);
    act.x += (obj.x - act.x) * .05; act.y += (obj.y - act.y) * .05;
    const d = cam.position.distanceTo(ctx.mirar) * .04 * ctx.parallax;
    cam.lookAt(ctx.mirar.x + act.x * d * 2, ctx.mirar.y - act.y * d * 1.4, ctx.mirar.z);
  });
  return ctx;
}

let _tex = null;
const TEX = () => (_tex || (_tex = texturaBrillo()));

// emoji dibujado como sprite
export function spriteEmoji(emoji, tam = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const g = c.getContext('2d');
  g.font = '120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(emoji, 80, 90);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.setScalar(tam);
  return s;
}

// sigue el arrastre horizontal para girar algo
export function girarConArrastre(ctx, alGirar) {
  ctx.motor.alArrastrar = dx => alGirar(dx);
  ctx.quitadores.push(() => { ctx.motor.alArrastrar = null; });
}

// espera un toque sobre alguno de los objetos (busca zonas tocables dentro)
export function esperarToque(motor, objetos, { filtro } = {}) {
  return new Promise(resolve => {
    motor.alTocar = ray => {
      const zonas = [];
      objetos.forEach(o => o.traverse(c => { if (c.userData.zona || c.isMesh) zonas.push(c); }));
      const hits = ray.intersectObjects(zonas, false);
      for (const h of hits) {
        let o = h.object;
        while (o && !objetos.includes(o)) o = o.parent;
        if (o && (!filtro || filtro(o))) { motor.alTocar = null; resolve(o); return; }
      }
    };
  });
}

// toca uno por uno todos los objetos (en cualquier orden); llama alTocar(obj, i) y espera a que termine
export async function tocarTodos(motor, objetos, alTocar, { prueba } = {}) {
  const pendientes = [...objetos];
  let i = 0;
  while (pendientes.length) {
    const o = prueba ? pendientes[0] : await esperarToque(motor, pendientes);
    pendientes.splice(pendientes.indexOf(o), 1);
    await alTocar(o, i++);
  }
}

// mueve la cámara suavemente
export function volar(ctx, pos, mirar, dur = 2, curva = ease.inOut) {
  const p0 = ctx.cam.position.clone(), m0 = ctx.mirar.clone();
  return anim(dur, k => { ctx.cam.position.lerpVectors(p0, pos, k); ctx.mirar.lerpVectors(m0, mirar, k); }, curva);
}

// ---------- final común: corazón → nombre → corazón + panel ----------
export async function finalNombre(ctx, ui, carta, opciones, {
  centro = new THREE.Vector3(), dist = 22, colores = null, inicio = null, gif = false, fuegos = true, alto = 1, forma = 'corazon', titulo = null
} = {}) {
  // cada plantilla tiene su propio final: figura, movimiento y fuegos distintos
  const ESTILOS_FIN = {
    corazon: { latido: true, fuegos: 'aleatorio', mov: (o, t) => o.scale.setScalar(1 + Math.pow(Math.max(0, Math.sin(t * 3.2)), 8) * .06) },
    estrella: { giro: true, fuegos: 'anillo', mov: (o, t) => { o.rotation.z = Math.sin(t * .6) * .12; o.scale.setScalar(1 + Math.sin(t * 2) * .03); } },
    regalo: { salto: true, fuegos: 'fuente', mov: (o, t) => { o.position.y = o.userData.y0 + Math.abs(Math.sin(t * 2.2)) * .25; } },
    globos: { flota: true, fuegos: 'chispas', mov: (o, t) => { o.position.y = o.userData.y0 + Math.sin(t * 1.3) * .3; o.rotation.z = Math.sin(t * .9) * .05; } },
    pastel: { vela: true, fuegos: 'fuente', mov: (o, t) => { o.scale.set(1 + Math.sin(t * 9) * .01, 1 + Math.sin(t * 7) * .015, 1); } },
    libro: { hoja: true, fuegos: 'lluvia', mov: (o, t) => { o.scale.x = .92 + Math.abs(Math.cos(t * .8)) * .08; } },
    ola: { ola: true, fuegos: 'lluvia', mov: (o, t) => { o.position.x = o.userData.x0 + Math.sin(t * .9) * .25; o.rotation.z = Math.sin(t * 1.1) * .04; } },
    flor: { giro: true, fuegos: 'chispas', mov: (o, t) => { o.rotation.z = t * .15; } },
    infinito: { giro: true, fuegos: 'anillo', mov: (o, t) => { o.rotation.y = Math.sin(t * .7) * .35; } }
  };
  const ESTILO = ESTILOS_FIN[forma] || ESTILOS_FIN.corazon;
  const figura = (FORMAS[forma] || FORMAS.corazon);
  const { escena, motor, cam } = ctx;
  const tema = carta.tema;
  // menos partículas y más transparentes: se ve la forma con detalle, sin que se queme en blanco
  const n = Math.round(6500 * Math.max(.5, motor.q.mult));
  const nube = new NubeParticulas(n, colores || [tema.a, tema.b, '#ffffff', tema.c, tema.a], { tam: .85, pixel: motor.escalaPixel });
  nube.mat.uniforms.uOpacidad.value = .55;
  motor.brillo(.28, .35, .82);
  nube.obj.position.copy(centro);
  nube.fijar(inicio || puntosEsfera(n, 30, false));
  escena.add(nube.obj);
  ctx.agregar((dt, t) => nube.tick(t));
  const vis = ctx.visible(dist);
  const escCor = Math.min(7, vis.hw * .8, vis.hh * .7) * alto;
  sonar.whoosh();
  await nube.formar(figura(n, escCor), 3.2);
  nube.obj.userData.y0 = nube.obj.position.y; nube.obj.userData.x0 = nube.obj.position.x;
  if (ESTILO.latido) for (let b = 0; b < 2; b++) {
    sonar.pop();
    await anim(.18, k => nube.obj.scale.setScalar(1 + k * .1), ease.out);
    await anim(.35, k => nube.obj.scale.setScalar(1.1 - k * .1), ease.inOut);
  } else if (ESTILO.giro) { sonar.brillo(); await anim(1.4, k => { nube.obj.rotation.y = k * Math.PI * 2; }, ease.inOut); }
  else if (ESTILO.salto) { for (let b = 0; b < 3; b++) { sonar.pop(); await anim(.4, k => { nube.obj.position.y = nube.obj.userData.y0 + Math.sin(k * Math.PI) * .8; }); } }
  else { const quitarMov = ctx.agregar((dt, t) => ESTILO.mov(nube.obj, t)); await esperar(1600); quitarMov(); nube.obj.position.y = nube.obj.userData.y0; nube.obj.position.x = nube.obj.userData.x0; nube.obj.rotation.set(0, 0, 0); nube.obj.scale.setScalar(1); }
  await esperar(400);
  const nombre = carta.para || carta.t;
  sonar.brillo();
  await nube.formar(puntosTexto(nombre, n, Math.min(vis.hw * 1.7, 24), '400 180px "Great Vibes", Georgia, serif'), 3);
  let intervalo = null;
  if (fuegos) {
    const cols = [tema.a, tema.b, tema.c, '#ffffff'];
    let paso = 0;
    intervalo = setInterval(() => {
      paso++;
      const col = cols[paso % 4];
      if (ESTILO.fuegos === 'anillo') { // fuegos alrededor de la figura, en círculo
        const a = paso * 1.1; ctx.fuegos.explotar(centro.clone().add(new THREE.Vector3(Math.cos(a) * vis.hw * .75, Math.sin(a) * vis.hh * .6, -2)), col, 140, 6);
      } else if (ESTILO.fuegos === 'fuente') { // fuentes que suben desde abajo a los lados
        [-1, 1].forEach(s => ctx.fuegos.explotar(centro.clone().add(new THREE.Vector3(s * vis.hw * .7, -vis.hh * .7, -1)), cols[(paso + (s > 0)) % 4], 90, 10));
      } else if (ESTILO.fuegos === 'lluvia') { // destellos que caen desde arriba
        ctx.fuegos.explotar(centro.clone().add(new THREE.Vector3(rand(-vis.hw, vis.hw), vis.hh * .9, -3)), col, 70, 2.5);
        ctx.fuegos.explotar(centro.clone().add(new THREE.Vector3(rand(-vis.hw, vis.hw), vis.hh * .8, -3)), cols[(paso + 1) % 4], 70, 2.5);
      } else if (ESTILO.fuegos === 'chispas') { // muchas chispas pequeñas
        for (let k = 0; k < 3; k++) ctx.fuegos.explotar(centro.clone().add(new THREE.Vector3(rand(-vis.hw, vis.hw), rand(-vis.hh * .6, vis.hh * .8), rand(-5, 0))), cols[(paso + k) % 4], 40, 3);
      } else ctx.fuegos.explotar(centro.clone().add(new THREE.Vector3(rand(-vis.hw, vis.hw), rand(-2, vis.hh * .8), rand(-6, 0))), col, 160, rand(6, 9));
    }, ESTILO.fuegos === 'chispas' ? 500 : 800);
    setTimeout(() => clearInterval(intervalo), 16000);
  }
  await esperar(2800);
  const cor = figura(n, escCor * .5);
  const sube = vis.hh * (ctx.vertical() ? .55 : .5);
  for (let i = 1; i < cor.length; i += 3) cor[i] += sube;
  nube.formar(cor, 2.4);
  await esperar(800);
  ui.final({
    titulo: titulo || carta.t, texto: carta.m,
    firma: carta.de ? `${carta.o} — ${carta.de}` : carta.o,
    gif: gif ? opciones.gif : null, emoji: tema.emoji, variante: carta.p,
    crearUrl: opciones.crearUrl, alRepetir: opciones.repetir
  });
  nube.obj.userData.y0 = nube.obj.position.y; nube.obj.userData.x0 = nube.obj.position.x;
  ctx.agregar((dt, t) => ESTILO.mov(nube.obj, t));
  motor.alTocar = ray => {
    const p = ray.ray.at(dist, new THREE.Vector3());
    ctx.fuegos.explotar(p, [tema.a, tema.b, tema.c][Math.floor(rand(0, 3))], 200, 7);
    sonar.pop();
  };
}

// confeti 3D simple (planos de colores que caen girando)
export function confeti(ctx, centro, colores, cant = 300, ancho = 14) {
  const geo = new THREE.PlaneGeometry(.18, .3);
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: false });
  const im = new THREE.InstancedMesh(geo, mat, cant);
  const datos = [], col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < cant; i++) {
    datos.push({ p: centro.clone().add(new THREE.Vector3(rand(-1, 1), rand(0, 1), rand(-1, 1))), v: new THREE.Vector3(rand(-ancho, ancho) * .5, rand(6, 14), rand(-ancho, ancho) * .3), r: new THREE.Euler(rand(0, 6), rand(0, 6), 0), w: rand(3, 9) });
    im.setColorAt(i, col.set(colores[i % colores.length]));
  }
  ctx.escena.add(im);
  let vida = 0;
  const q2 = ctx.agregar((dt) => {
    vida += dt;
    for (let i = 0; i < cant; i++) {
      const d = datos[i];
      d.v.y -= 9 * dt; d.v.multiplyScalar(.985);
      if (d.v.y < -2.5) d.v.y = -2.5;
      d.p.addScaledVector(d.v, dt);
      d.p.x += Math.sin(vida * 3 + i) * dt * .6;
      d.r.x += dt * d.w; d.r.y += dt * d.w * .6;
      q.setFromEuler(d.r); m4.compose(d.p, q, s); im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
    if (vida > 9) { q2(); ctx.escena.remove(im); geo.dispose(); }
  });
  sonar.pop();
}

// cielo con degradado (arriba, medio, horizonte) y un sol/luna opcional
export function cielo(ctx, { arriba = '#05031a', medio = '#2a1460', horizonte = '#ff8a3d', sol = null, solDir = [0, .12, -1], solTam = .06 } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uA: { value: new THREE.Color(arriba) }, uM: { value: new THREE.Color(medio) }, uH: { value: new THREE.Color(horizonte) },
      uS: { value: new THREE.Color(sol || '#ffffff') }, uSd: { value: new THREE.Vector3(...solDir).normalize() }, uSt: { value: sol ? solTam : 0 }
    },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uA; uniform vec3 uM; uniform vec3 uH; uniform vec3 uS; uniform vec3 uSd; uniform float uSt; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(uM, uA, smoothstep(0.08, 0.65, h)); c = mix(uH, c, smoothstep(-0.04, 0.2, h));
        float d = distance(vP, uSd); c += uS * (smoothstep(uSt, uSt*0.6, d) + 0.35*smoothstep(uSt*5.0, 0.0, d)) * step(0.0001, uSt);
        gl_FragColor = vec4(c, 1.0); }`
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), mat);
  ctx.escena.add(m);
  ctx.escena.background = null;
  return m;
}
