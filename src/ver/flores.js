// Plantilla "Flores Amarillas": jardín de girasoles que crecen y planetas con mensajes
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { anim, ease, esperar, rand, clamp, texturaBrillo, puntosCorazon, puntosTexto } from './util.js';
import { NubeParticulas, Fuegos, crearEstrellas } from './particulas.js';

export async function flores(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const q = motor.q;
  const escena = new THREE.Scene();
  escena.fog = new THREE.Fog('#1a0f3a', 40, 140);
  const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 1200);
  motor.usarEscena(escena, cam);
  motor.brillo(.38, .45, .62);
  motor.renderer.toneMappingExposure = .95;

  // ---------- cielo ----------
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uArriba: { value: new THREE.Color('#05031a') }, uMedio: { value: new THREE.Color('#2a1460') }, uHorizonte: { value: new THREE.Color('#ff8a3d') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uArriba; uniform vec3 uMedio; uniform vec3 uHorizonte; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(uMedio, uArriba, smoothstep(0.05, 0.6, h));
      c = mix(uHorizonte, c, smoothstep(-0.05, 0.16, h)); gl_FragColor = vec4(c, 1.0); }`
  }));
  escena.add(cielo);
  const estrellas = crearEstrellas(Math.round(2600 * q.mult), 500);
  estrellas.material.uniforms.uPixel.value = motor.renderer.getPixelRatio();
  estrellas.position.y = 120;
  escena.add(estrellas);

  // luna
  const luna = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 24), new THREE.MeshBasicMaterial({ color: '#fff4d6', fog: false }));
  luna.position.set(-55, 70, -220);
  escena.add(luna);
  const brilloLuna = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBrillo(), color: '#ffe7b0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8, fog: false }));
  brilloLuna.scale.setScalar(70); brilloLuna.position.copy(luna.position);
  escena.add(brilloLuna);

  escena.add(new THREE.HemisphereLight('#b9a6ff', '#20330f', 1.4));
  const lunaLuz = new THREE.DirectionalLight('#ffe9c2', 2.2);
  lunaLuz.position.set(-20, 30, 20);
  escena.add(lunaLuz);
  const calida = new THREE.PointLight('#ffb347', 30, 40, 1.6);
  calida.position.set(0, 6, 10);
  escena.add(calida);

  // ---------- suelo con lomas ----------
  const geoSuelo = new THREE.PlaneGeometry(260, 260, 80, 80);
  geoSuelo.rotateX(-Math.PI / 2);
  const ps = geoSuelo.attributes.position;
  for (let i = 0; i < ps.count; i++) {
    const x = ps.getX(i), z = ps.getZ(i);
    const d = Math.hypot(x, z);
    ps.setY(i, Math.sin(x * .05) * 1.4 + Math.cos(z * .06) * 1.2 + Math.max(0, d - 40) * .08 - 1);
  }
  geoSuelo.computeVertexNormals();
  const suelo = new THREE.Mesh(geoSuelo, new THREE.MeshStandardMaterial({ color: '#1f3d17', roughness: 1 }));
  escena.add(suelo);
  const alturaSuelo = (x, z) => Math.sin(x * .05) * 1.4 + Math.cos(z * .06) * 1.2 + Math.max(0, Math.hypot(x, z) - 40) * .08 - 1;

  // pasto (instanciado)
  const nPasto = Math.round(3500 * q.mult);
  const hoja = new THREE.PlaneGeometry(.12, 1, 1, 3);
  hoja.translate(0, .5, 0);
  const pv = hoja.attributes.position;
  for (let i = 0; i < pv.count; i++) { const y = pv.getY(i); pv.setX(i, pv.getX(i) * (1 - y)); pv.setZ(i, y * y * .25); }
  const pasto = new THREE.InstancedMesh(hoja, new THREE.MeshStandardMaterial({ color: '#3e7a24', side: THREE.DoubleSide, roughness: .9 }), nPasto);
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const colPasto = new THREE.Color();
  for (let i = 0; i < nPasto; i++) {
    const r = Math.sqrt(Math.random()) * 38, a = rand(0, Math.PI * 2);
    const x = Math.cos(a) * r, z = Math.sin(a) * r - 4;
    v.set(x, alturaSuelo(x, z), z);
    e.set(rand(-.2, .2), rand(0, Math.PI), rand(-.2, .2)); qt.setFromEuler(e);
    s.set(1, rand(.5, 1.4), 1);
    m4.compose(v, qt, s);
    pasto.setMatrixAt(i, m4);
    pasto.setColorAt(i, colPasto.setHSL(rand(.25, .32), .55, rand(.18, .32)));
  }
  escena.add(pasto);

  // ---------- girasoles ----------
  const texSemillas = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, '#5a3210'); gr.addColorStop(1, '#2a1406');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 520; i++) {
      const r = 5.6 * Math.sqrt(i), a = i * 2.39996;
      g.fillStyle = i % 3 ? '#7a4a1c' : '#3b1f08';
      g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2.6, 0, 7); g.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const petalo = (() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(.28, .25, .26, .85, 0, 1.25);
    sh.bezierCurveTo(-.26, .85, -.28, .25, 0, 0);
    const g = new THREE.ShapeGeometry(sh, 8);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) / 1.25 * Math.PI) * .12); // curvita
    return g;
  })();
  function anillo(n, radio, inclinacion, largo) {
    const partes = [];
    for (let i = 0; i < n; i++) {
      const g = petalo.clone();
      g.scale(1, largo, 1);
      g.rotateX(-inclinacion);
      g.translate(0, radio, 0);
      g.rotateZ(i / n * Math.PI * 2 + (radio > .7 ? .1 : 0));
      partes.push(g);
    }
    return mergeGeometries(partes);
  }
  const geoPetalos1 = anillo(22, .62, .25, 1);
  const geoPetalos2 = anillo(18, .5, .45, .85);
  const matPetalo = new THREE.MeshStandardMaterial({ color: '#ffc21a', emissive: '#ff9d00', emissiveIntensity: .18, side: THREE.DoubleSide, roughness: .6 });
  const matPetalo2 = new THREE.MeshStandardMaterial({ color: '#ffb000', emissive: '#ff7a00', emissiveIntensity: .15, side: THREE.DoubleSide, roughness: .6 });
  const matTallo = new THREE.MeshStandardMaterial({ color: '#3f7d1f', roughness: .8 });
  const matHoja = new THREE.MeshStandardMaterial({ color: '#2f6b18', roughness: .8, side: THREE.DoubleSide });
  const geoHoja = (() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.bezierCurveTo(.5, .2, .6, .9, 0, 1.4); sh.bezierCurveTo(-.6, .9, -.5, .2, 0, 0);
    const g = new THREE.ShapeGeometry(sh, 6); g.rotateZ(-Math.PI / 2); return g;
  })();
  const geoDisco = new THREE.CylinderGeometry(.58, .5, .22, 32);
  geoDisco.rotateX(Math.PI / 2);
  const matDisco = new THREE.MeshStandardMaterial({ color: '#3b1f08', roughness: .9 });
  const matSemillas = new THREE.MeshStandardMaterial({ map: texSemillas, roughness: .9 });

  function girasol(x, z, altura, escala = 1) {
    const raiz = new THREE.Group();
    raiz.position.set(x, alturaSuelo(x, z), z);
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(rand(-.3, .3), altura * .4, rand(-.2, .2)),
      new THREE.Vector3(rand(-.4, .4), altura * .8, rand(-.2, .3)), new THREE.Vector3(0, altura, .3)
    ]);
    const tallo = new THREE.Mesh(new THREE.TubeGeometry(curva, 20, .09 * escala, 6), matTallo);
    raiz.add(tallo);
    const hojas = [];
    [.35, .6].forEach((h, k) => {
      const hj = new THREE.Mesh(geoHoja, matHoja);
      const p = curva.getPoint(h);
      hj.position.copy(p);
      hj.rotation.set(rand(-.3, .3), k ? Math.PI : 0, rand(-.5, -.2));
      hj.scale.setScalar(escala * .9);
      raiz.add(hj); hojas.push(hj);
    });
    const cabeza = new THREE.Group();
    cabeza.position.copy(curva.getPoint(1));
    const disco = new THREE.Mesh(geoDisco, matDisco);
    const semillas = new THREE.Mesh(new THREE.CircleGeometry(.56, 32), matSemillas);
    semillas.position.z = .115;
    const p1 = new THREE.Mesh(geoPetalos1, matPetalo); p1.position.z = .02;
    const p2 = new THREE.Mesh(geoPetalos2, matPetalo2); p2.position.z = .07;
    cabeza.add(disco, semillas, p1, p2);
    cabeza.scale.setScalar(escala);
    cabeza.lookAt(cabeza.position.clone().add(new THREE.Vector3(-x * .02, .25, 1)));
    raiz.add(cabeza);
    escena.add(raiz);
    // estado inicial (sin crecer)
    tallo.scale.set(1, .001, 1);
    hojas.forEach(h => h.scale.setScalar(.001));
    cabeza.scale.setScalar(.001);
    p1.scale.setScalar(.2); p2.scale.setScalar(.2);
    const cabezaY = cabeza.position.y;
    raiz.userData = {
      crecer: async (dur = 2.2) => {
        await anim(dur, k => { tallo.scale.y = Math.max(.001, k); cabeza.position.y = cabezaY * k; }, ease.out);
        hojas.forEach(h => anim(.8, k => h.scale.setScalar(Math.max(.001, k * escala * .9)), ease.outBack));
        await anim(.9, k => cabeza.scale.setScalar(Math.max(.001, k * escala)), ease.outBack);
        await anim(1.1, k => { p1.scale.setScalar(.2 + .8 * k); p2.scale.setScalar(.2 + .8 * k); p1.rotation.z = (1 - k) * 1.2; p2.rotation.z = -(1 - k) * 1.2; }, ease.outElastic);
      },
      cabeza, fase: rand(0, 6)
    };
    return raiz;
  }

  const girasoles = [];
  const filas = q.nivel === 0 ? [[7, 14], [6, 22]] : [[9, 13], [8, 20], [7, 28]];
  filas.forEach(([n, z], f) => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (4.2 + f * 1.4) + rand(-.8, .8);
      girasoles.push(girasol(x, -z + rand(-1.5, 1.5) + Math.abs(x) * .25, rand(3.2, 4.8) + f * .9, 1 + f * .25));
    }
  });

  // luciérnagas
  const nLuc = Math.round(260 * Math.max(.5, q.mult));
  const pLuc = new Float32Array(nLuc * 3), bLuc = [];
  for (let i = 0; i < nLuc; i++) { bLuc.push([rand(-30, 30), rand(.5, 9), rand(-34, 6), rand(0, 6)]); }
  const geoLuc = new THREE.BufferGeometry(); geoLuc.setAttribute('position', new THREE.BufferAttribute(pLuc, 3));
  const luciernagas = new THREE.Points(geoLuc, new THREE.PointsMaterial({ size: .5, map: texturaBrillo(), color: '#fff27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  escena.add(luciernagas);

  const fuegos = new Fuegos(escena, 5000);

  // ---------- planetas ----------
  const COLORES = [['#ffcc00', '#ff7a00'], ['#00ccff', '#3a3aff'], ['#ff66cc', '#9d00ff'], ['#00ff88', '#0077ff']];
  const planetaVS = 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix*normal); vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }';
  const planetaFS = `uniform vec3 uA; uniform vec3 uB; uniform float uT; varying vec3 vN; varying vec3 vP;
    float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
    float n(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
    void main(){ float bandas = sin(vP.y*6.0 + n(vP*2.5+uT*0.05)*4.0)*0.5+0.5;
      vec3 c = mix(uA, uB, bandas);
      float luz = clamp(dot(vN, normalize(vec3(-0.4,0.6,0.7))), 0.0, 1.0);
      float borde = pow(1.0 - abs(vN.z), 2.5);
      gl_FragColor = vec4(c*(0.25+luz*0.95) + uA*borde*0.9, 1.0); }`;
  const planetas = carta.h.map((msg, i) => {
    const [a, b] = COLORES[i % 4];
    const g = new THREE.Group();
    const mat = new THREE.ShaderMaterial({ uniforms: { uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) }, uT: { value: 0 } }, vertexShader: planetaVS, fragmentShader: planetaFS });
    const esfera = new THREE.Mesh(new THREE.SphereGeometry(1.6, 48, 32), mat);
    g.add(esfera);
    const at = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBrillo(), color: a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 }));
    at.scale.setScalar(7.5); g.add(at);
    if (i % 2) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.3, 64), new THREE.MeshBasicMaterial({ color: b, side: THREE.DoubleSide, transparent: true, opacity: .55 }));
      ring.rotation.x = 1.25; g.add(ring);
    }
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const etiqueta = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
    const dibujar = (emoji) => {
      const gg = cv.getContext('2d'); gg.clearRect(0, 0, 128, 128);
      gg.font = '92px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle';
      gg.fillText(emoji, 64, 70); etiqueta.material.map.needsUpdate = true;
    };
    dibujar('💌');
    etiqueta.scale.setScalar(1.6); etiqueta.position.set(0, 2.9, 0);
    g.add(etiqueta);
    const zona = new THREE.Mesh(new THREE.SphereGeometry(3, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(zona);
    g.userData = { i, mat, esfera, etiqueta, dibujar, zona, leido: false, msg };
    escena.add(g);
    return g;
  });
  const centroCielo = new THREE.Vector3(0, 13, -16);
  let giroPlanetas = 0;
  function colocarPlanetas(dt, t) {
    giroPlanetas += dt * .06;
    const dist = cam.position.distanceTo(centroCielo);
    const ancho = Math.min(16, Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * dist * cam.aspect * .78);
    planetas.forEach((p, i) => {
      const a = i / planetas.length * Math.PI * 2 + giroPlanetas;
      p.position.set(centroCielo.x + Math.cos(a) * ancho, centroCielo.y + Math.sin(a * 2 + i) * 1.4 + Math.sin(a) * 2.2, centroCielo.z + Math.sin(a) * 6);
      p.userData.mat.uniforms.uT.value = t;
      p.userData.esfera.rotation.y += dt * .3;
      p.userData.etiqueta.position.y = 2.9 + Math.sin(t * 2 + i) * .15;
    });
  }
  planetas.forEach(p => p.scale.setScalar(.001));

  // ---------- cámara ----------
  const mirar = new THREE.Vector3(0, 6, -14);
  let az = 0, azObj = 0, siguiendo = true;
  const radioCam = () => cam.aspect < 1 ? 30 : 24;
  const ubicarCam = () => {
    const r = radioCam();
    cam.position.set(Math.sin(az) * r * .6, 5 + (cam.aspect < 1 ? 2 : 0), -14 + Math.cos(az) * r);
  };
  cam.position.set(0, 40, 30);
  motor.alArrastrar = dx => { azObj = clamp(azObj - dx * .004, -.7, .7); };

  let nubeFinal = null;
  const quitar = motor.agregar((dt, t) => {
    estrellas.userData.tick(t);
    fuegos.tick(dt);
    colocarPlanetas(dt, t);
    girasoles.forEach(gs => {
      const c = gs.userData.cabeza;
      c.rotation.z = Math.sin(t * .8 + gs.userData.fase) * .06;
      gs.rotation.z = Math.sin(t * .6 + gs.userData.fase) * .025;
    });
    for (let i = 0; i < nLuc; i++) {
      const [x, y, z, f] = bLuc[i];
      pLuc[i * 3] = x + Math.sin(t * .4 + f) * 2;
      pLuc[i * 3 + 1] = y + Math.sin(t * .9 + f * 2) * .8;
      pLuc[i * 3 + 2] = z + Math.cos(t * .3 + f) * 2;
    }
    geoLuc.attributes.position.needsUpdate = true;
    luciernagas.material.opacity = .65 + Math.sin(t * 2) * .25;
    if (nubeFinal) nubeFinal.tick(t);
    if (siguiendo) { az += (azObj - az) * .05; ubicarCam(); }
    cam.lookAt(mirar);
  });

  // ---------- historia ----------
  // entrada: baja desde el cielo mientras crecen las flores
  const camIni = cam.position.clone();
  siguiendo = false;
  const destino = (() => { const r = radioCam(); return new THREE.Vector3(0, 5 + (cam.aspect < 1 ? 2 : 0), -14 + r); })();
  const mirarIni = mirar.clone(); mirar.set(0, 30, -40);
  anim(4.5, k => { cam.position.lerpVectors(camIni, destino, k); mirar.lerpVectors(new THREE.Vector3(0, 30, -40), mirarIni, k); }, ease.inOut)
    .then(() => { siguiendo = true; });
  const orden = [...girasoles].sort((a, b) => Math.abs(a.position.x) - Math.abs(b.position.x));
  orden.forEach((gs, i) => setTimeout(() => gs.userData.crecer(rand(1.6, 2.4)), 600 + i * 140));
  await esperar(4200);

  await ui.mensaje({
    etiqueta: carta.para ? `🌻 ${ui.T('Para')} ${carta.para}` : '🌻',
    titulo: carta.t,
    texto: carta.l === 'pt' ? 'Plantei este jardim para você. Cada planeta guarda uma mensagem escondida.' : 'Planté este jardín para ti. Cada planeta guarda un mensaje escondido.',
    firma: carta.de ? `— ${carta.de}` : '',
    boton: carta.l === 'pt' ? 'Explorar 🪐' : 'Explorar 🪐',
    estilo: 'centro'
  });

  // aparecen los planetas
  planetas.forEach((p, i) => setTimeout(() => {
    anim(1.2, k => p.scale.setScalar(Math.max(.001, k)), ease.outBack);
    fuegos.explotar(p.position, COLORES[i][0], 120, 4);
  }, i * 350));
  await esperar(1500);
  ui.pista('🪐 ' + ui.T('Toca cada planeta para leer su mensaje'));
  ui.puntos(planetas.length);

  let leidos = 0;
  if (opciones.prueba) {
    for (const p of planetas) { await visitar(p); p.userData.leido = true; p.userData.dibujar('🌻'); ui.marcarPunto(p.userData.i); leidos++; }
  } else await new Promise(resolve => {
    let ocupado = false;
    motor.alTocar = async ray => {
      if (ocupado) return;
      const hit = ray.intersectObjects(planetas.map(p => p.userData.zona), false)[0];
      if (!hit) return;
      const p = hit.object.parent;
      ocupado = true;
      ui.pista(null);
      await visitar(p);
      if (!p.userData.leido) {
        p.userData.leido = true; leidos++;
        p.userData.dibujar('🌻');
        ui.marcarPunto(p.userData.i);
      }
      ocupado = false;
      if (leidos === planetas.length) resolve();
      else ui.pista('🪐 ' + ui.T('Toca cada planeta para leer su mensaje'));
    };
  });
  motor.alTocar = null;

  async function visitar(p) {
    siguiendo = false;
    const desde = cam.position.clone(), mirarDesde = mirar.clone();
    const pos = p.position.clone();
    const hacia = pos.clone().add(cam.position.clone().sub(pos).normalize().multiplyScalar(cam.aspect < 1 ? 11 : 8));
    fuegos.explotar(pos, COLORES[p.userData.i][0], 140, 5);
    await anim(1.3, k => { cam.position.lerpVectors(desde, hacia, k); mirar.lerpVectors(mirarDesde, pos, k); }, ease.inOut);
    await ui.mensaje({ etiqueta: carta.o, titulo: p.userData.msg.t, texto: p.userData.msg.x, firma: carta.de ? `— ${carta.de}` : '', estilo: 'abajo' });
    await anim(1.2, k => { cam.position.lerpVectors(hacia, desde, k); mirar.lerpVectors(pos, mirarDesde, k); }, ease.inOut);
    siguiendo = true;
  }

  // ---------- final: gran girasol, lluvia de pétalos y nombre ----------
  ui.pista(null);
  await esperar(400);
  const grande = girasol(0, -6, 7.5, 2.6);
  girasoles.push(grande);
  siguiendo = false;
  const d0 = cam.position.clone(), m0 = mirar.clone();
  const camFinal = new THREE.Vector3(0, 7, cam.aspect < 1 ? 22 : 15);
  anim(2.5, k => { cam.position.lerpVectors(d0, camFinal, k); mirar.lerpVectors(m0, new THREE.Vector3(0, 8, -6), k); }, ease.inOut);
  await grande.userData.crecer(2);
  fuegos.explotar(grande.userData.cabeza.getWorldPosition(new THREE.Vector3()), '#ffcc00', 500, 10);
  lluviaDePetalos();

  // luciérnagas forman un corazón y luego el nombre
  const n = Math.round(9000 * Math.max(.5, q.mult));
  nubeFinal = new NubeParticulas(n, ['#ffe066', '#ffcc00', '#ffffff', tema.a], { tam: .9, pixel: motor.escalaPixel });
  const C = new THREE.Vector3(0, 12.5, -6);
  nubeFinal.obj.position.copy(C);
  const ini = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) ini.set([rand(-30, 30), rand(-16, -6), rand(-20, 10)], i * 3);
  nubeFinal.fijar(ini);
  escena.add(nubeFinal.obj);
  const anchoVis = () => Math.tan(THREE.MathUtils.degToRad(25)) * C.distanceTo(camFinal) * cam.aspect;
  await nubeFinal.formar(puntosCorazon(n, Math.min(6, anchoVis() * .7)), 3.4);
  await esperar(900);
  await nubeFinal.formar(puntosTexto(carta.para || carta.t, n, Math.min(anchoVis() * 1.7, 22), '400 180px "Great Vibes", Georgia, serif'), 3);
  await esperar(2400);
  const cor = puntosCorazon(n, Math.min(3.4, anchoVis() * .45));
  for (let i = 1; i < cor.length; i += 3) cor[i] += cam.aspect < 1 ? 3 : 2;
  nubeFinal.formar(cor, 2.4);
  await esperar(700);
  ui.final({ titulo: carta.t, texto: carta.m, firma: carta.de ? `${carta.o} — ${carta.de}` : carta.o, variante: 'flores', crearUrl: opciones.crearUrl, alRepetir: opciones.repetir });
  motor.alTocar = ray => {
    const p = ray.ray.at(20, new THREE.Vector3());
    fuegos.explotar(p, ['#ffcc00', tema.a, '#ffffff'][Math.floor(rand(0, 3))], 200, 7);
  };

  function lluviaDePetalos() {
    const N = Math.round(420 * Math.max(.5, q.mult));
    const im = new THREE.InstancedMesh(petalo, matPetalo, N);
    const datos = [];
    for (let i = 0; i < N; i++) datos.push({ p: new THREE.Vector3(rand(-22, 22), rand(14, 40), rand(-20, 12)), v: rand(1.2, 3), r: new THREE.Euler(rand(0, 6), rand(0, 6), rand(0, 6)), w: rand(.5, 2.5) });
    escena.add(im);
    motor.agregar((dt, t) => {
      for (let i = 0; i < N; i++) {
        const d = datos[i];
        d.p.y -= d.v * dt; d.p.x += Math.sin(t + i) * dt * .8;
        if (d.p.y < -1) d.p.y = rand(25, 40);
        d.r.x += dt * d.w; d.r.y += dt * d.w * .7;
        qt.setFromEuler(d.r);
        m4.compose(d.p, qt, s.set(.45, .45, .45));
        im.setMatrixAt(i, m4);
      }
      im.instanceMatrix.needsUpdate = true;
    });
  }
}
