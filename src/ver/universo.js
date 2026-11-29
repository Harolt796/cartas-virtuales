// Plantilla "Universo Mágico": viaje por una galaxia con 5 recuerdos y un final de partículas
import * as THREE from 'three';
import { anim, tween, ease, esperar, rand, clamp, texturaBrillo, texturaNebulosa, puntosCorazon, puntosEsfera, puntosGalaxia, puntosTexto, partirTexto } from './util.js';
import { NubeParticulas, Fuegos, crearEstrellas } from './particulas.js';

const ICONOS = ['💫', '💌', '✨', '🌙', '💖'];

export async function universo(motor, ui, carta, opciones) {
  const tema = carta.tema;
  const q = motor.q;
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#04020b');
  escena.fog = new THREE.FogExp2('#04020b', 0.006);
  const cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1500);
  motor.usarEscena(escena, cam);
  motor.brillo(.5, .5, .3);
  motor.renderer.toneMappingExposure = .95;

  escena.add(new THREE.AmbientLight('#ffffff', .5));
  const luz = new THREE.PointLight('#ffffff', 60, 60, 1.6);
  escena.add(luz);
  const luzColor = new THREE.PointLight(tema.a, 40, 40, 1.8);
  escena.add(luzColor);

  // ---------- galaxia ----------
  const nGal = Math.round(42000 * q.mult);
  const { pos, mezcla } = puntosGalaxia(nGal, 120, 4);
  const geoG = new THREE.BufferGeometry();
  geoG.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const colG = new Float32Array(nGal * 3);
  const cA = new THREE.Color(tema.b), cB = new THREE.Color(tema.a), cC = new THREE.Color(tema.c), tmp = new THREE.Color();
  for (let i = 0; i < nGal; i++) {
    const m = mezcla[i];
    tmp.copy(cA).lerp(m < .5 ? cB : cC, m < .5 ? m * 2 : (m - .5) * 2).offsetHSL(rand(-.04, .04), 0, rand(-.05, .1));
    colG.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geoG.setAttribute('color', new THREE.BufferAttribute(colG, 3));
  const galaxia = new THREE.Points(geoG, new THREE.PointsMaterial({
    size: .55, map: texturaBrillo(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  galaxia.position.set(0, -14, -70);
  galaxia.rotation.x = .18;
  escena.add(galaxia);
  const nucleo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBrillo(), color: tema.b, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .9 }));
  nucleo.scale.setScalar(38); nucleo.position.copy(galaxia.position);
  escena.add(nucleo);

  const estrellas = crearEstrellas(Math.round(3000 * q.mult), 400);
  estrellas.material.uniforms.uPixel.value = motor.renderer.getPixelRatio();
  escena.add(estrellas);

  [[tema.c, -80, 30, -220], [tema.a, 110, -30, -380], ['#2d6bff', 0, 60, -300], [tema.b, -60, -70, -340]].forEach(([c, x, y, z]) => {
    const col = new THREE.Color(c);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaNebulosa(`rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},ALPHA)`), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .85 }));
    s.position.set(x, y, z); s.scale.setScalar(260);
    escena.add(s);
  });

  // polvo dorado cerca de la cámara
  const nPolvo = Math.round(600 * q.mult);
  const pPolvo = new Float32Array(nPolvo * 3);
  for (let i = 0; i < nPolvo; i++) pPolvo.set([rand(-30, 30), rand(-20, 20), rand(-160, 20)], i * 3);
  const geoP = new THREE.BufferGeometry(); geoP.setAttribute('position', new THREE.BufferAttribute(pPolvo, 3));
  const polvo = new THREE.Points(geoP, new THREE.PointsMaterial({ size: .22, map: texturaBrillo(), color: tema.b, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending }));
  escena.add(polvo);

  const fuegos = new Fuegos(escena, Math.round(6000 * Math.max(.6, q.mult)));

  // ---------- paradas ----------
  const PARADAS = [0, 1, 2, 3, 4].map(i => new THREE.Vector3(Math.sin(i * 1.7) * 9, Math.cos(i * 1.1) * 3, -i * 34));
  const DIST = 11;
  const posCam = (i) => PARADAS[i].clone().add(new THREE.Vector3(0, .4, DIST));
  // medio ancho/alto visible a la distancia de la parada
  const visible = () => {
    const hh = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * DIST;
    return { hw: hh * cam.aspect, hh };
  };

  let mirar = new THREE.Vector3();
  cam.position.copy(posCam(0)).add(new THREE.Vector3(0, 6, 40));
  mirar.copy(PARADAS[0]);

  // movimiento de cámara suave + "respiración"
  let parallax = { x: 0, y: 0 }, objP = { x: 0, y: 0 };
  const onMove = e => { objP.x = e.clientX / innerWidth - .5; objP.y = e.clientY / innerHeight - .5; };
  addEventListener('pointermove', onMove);

  const objetivos = []; // cosas tocables
  let nubeFinal = null;
  const quitar = motor.agregar((dt, t) => {
    galaxia.rotation.y += dt * .025;
    estrellas.userData.tick(t);
    fuegos.tick(dt);
    parallax.x += (objP.x - parallax.x) * .04; parallax.y += (objP.y - parallax.y) * .04;
    const pp = polvo.geometry.attributes.position;
    for (let i = 0; i < nPolvo; i++) { pp.array[i * 3 + 1] += Math.sin(t + i) * dt * .15; }
    pp.needsUpdate = true;
    objetivos.forEach(o => o.userData.tick && o.userData.tick(dt, t));
    if (nubeFinal) nubeFinal.tick(t);
    cam.lookAt(mirar.x + parallax.x * 1.2, mirar.y - parallax.y * .8, mirar.z);
    luz.position.copy(cam.position);
    luzColor.position.copy(mirar).add(new THREE.Vector3(0, 2, 3));
  });

  // ---------- piezas ----------
  const texBrillo = texturaBrillo();
  function halo(color, tam) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrillo, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 }));
    s.scale.setScalar(tam);
    return s;
  }
  function zonaToque(radio) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radio, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    m.userData.toque = true;
    return m;
  }
  function formaCorazon() {
    const s = new THREE.Shape();
    s.moveTo(0, -.9);
    s.bezierCurveTo(-.15, -.7, -1, -.25, -1, .25);
    s.bezierCurveTo(-1, .75, -.5, .95, 0, .55);
    s.bezierCurveTo(.5, .95, 1, .75, 1, .25);
    s.bezierCurveTo(1, -.25, .15, -.7, 0, -.9);
    const g = new THREE.ExtrudeGeometry(s, { depth: .35, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 4, curveSegments: 24 });
    g.center();
    return g;
  }
  function formaEstrella() {
    const s = new THREE.Shape();
    for (let i = 0; i <= 10; i++) {
      const r = i % 2 ? .42 : 1, a = i / 10 * Math.PI * 2 + Math.PI / 2;
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: .25, bevelEnabled: true, bevelThickness: .08, bevelSize: .06, bevelSegments: 2 });
    g.center();
    return g;
  }
  const geoCorazon = formaCorazon(), geoEstrella = formaEstrella();
  const matBrillante = (c, e = .6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, metalness: .3, roughness: .25 });

  function agregarObjetivo(obj, centro) {
    obj.position.add(centro);
    escena.add(obj);
    objetivos.push(obj);
    // aparece con rebote
    const s = obj.scale.x;
    obj.scale.setScalar(.001);
    anim(.8, k => obj.scale.setScalar(Math.max(.001, s * k)), ease.outBack);
    return obj;
  }
  function quitarObjetivo(obj, color) {
    const p = obj.getWorldPosition(new THREE.Vector3());
    fuegos.explotar(p, color, Math.round(180 * Math.max(.6, q.mult)), 6);
    fuegos.explotar(p, '#ffffff', 60, 3);
    const i = objetivos.indexOf(obj);
    if (i >= 0) objetivos.splice(i, 1);
    const s = obj.scale.x;
    anim(.25, k => obj.scale.setScalar(Math.max(.001, s * (1 + k * .6) * (1 - k))), ease.in).then(() => escena.remove(obj));
    vibrar(25);
  }
  function vibrar(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* nada */ } }
  function tocado(ray) {
    const zonas = [];
    objetivos.forEach(o => o.traverse(c => { if (c.userData.toque) zonas.push(c); }));
    const hit = ray.intersectObjects(zonas, false)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !objetivos.includes(o)) o = o.parent;
    return o;
  }

  // ---------- desafíos ----------
  const centro = (i) => PARADAS[i];

  async function d1(c) { // orbe
    ui.hud(`${ui.T('Recuerdo')} 1 / 5`, '🔮 ' + ui.T('Toca el orbe de luz'), '0 / 1');
    const g = new THREE.Group();
    const orbe = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 4), matBrillante(tema.b, 1.2));
    g.add(orbe, halo(tema.b, 6), zonaToque(2));
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(1.9, .04, 8, 80), matBrillante(tema.a, 1.5));
    anillo.rotation.x = 1.2; g.add(anillo);
    g.userData.tick = (dt, t) => { orbe.scale.setScalar(1 + Math.sin(t * 3) * .06); anillo.rotation.z += dt; g.position.y = c.y + Math.sin(t * 1.5) * .25; };
    agregarObjetivo(g, c);
    await new Promise(r => { motor.alTocar = ray => { if (tocado(ray) === g) { quitarObjetivo(g, tema.b); ui.hudContador('1 / 1'); r(); } }; });
  }

  async function d2(c) { // 3 corazones
    ui.hud(`${ui.T('Recuerdo')} 2 / 5`, '❤️ ' + ui.T('Rompe los 3 corazones'), '0 / 3');
    const { hw, hh } = visible();
    const lugares = [[-.55, .35], [.55, .35], [0, -.45]];
    let rotos = 0;
    const lista = lugares.map(([x, y], i) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(geoCorazon, matBrillante(tema.a, .7));
      m.scale.setScalar(.85);
      g.add(m, halo(tema.a, 3.2), zonaToque(1.3));
      g.position.set(x * Math.min(hw, 6), y * Math.min(hh, 5), 0);
      const base = g.position.clone();
      g.userData.tick = (dt, t) => {
        m.rotation.y = Math.sin(t * 1.5 + i) * .6;
        const latido = 1 + Math.max(0, Math.sin(t * 6 + i)) * .08;
        m.scale.setScalar(.85 * latido);
        g.position.y = c.y + base.y + Math.sin(t * 2 + i * 2) * .2;
      };
      return agregarObjetivo(g, c);
    });
    await new Promise(r => {
      motor.alTocar = ray => {
        const o = tocado(ray);
        if (!o || !lista.includes(o)) return;
        quitarObjetivo(o, tema.a); rotos++;
        ui.hudContador(`${rotos} / 3`);
        if (rotos === 3) r();
      };
    });
  }

  async function d3(c) { // 5 estrellas que giran
    ui.hud(`${ui.T('Recuerdo')} 3 / 5`, '⭐ ' + ui.T('Atrapa las 5 estrellas'), '0 / 5');
    const { hw, hh } = visible();
    const rx = Math.min(hw * .7, 6), ry = Math.min(hh * .55, 4);
    let atrapadas = 0;
    const lista = [];
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(geoEstrella, matBrillante('#ffd84d', .9));
      m.scale.setScalar(.7);
      g.add(m, halo('#ffd84d', 2.6), zonaToque(1.15));
      const fase = i / 5 * Math.PI * 2;
      g.userData.tick = (dt, t) => {
        const a = fase + t * .55;
        g.position.set(c.x + Math.cos(a) * rx, c.y + Math.sin(a * 1.3) * ry, c.z + Math.sin(a) * 1.5);
        m.rotation.z += dt * 2.5;
        m.rotation.y = Math.sin(t * 2 + i) * .5;
      };
      g.userData.tick(0, 0);
      g.position.sub(c);
      lista.push(agregarObjetivo(g, c));
    }
    await new Promise(r => {
      motor.alTocar = ray => {
        const o = tocado(ray);
        if (!o || !lista.includes(o)) return;
        quitarObjetivo(o, '#ffd84d'); atrapadas++;
        ui.hudContador(`${atrapadas} / 5`);
        if (atrapadas === 5) r();
      };
    });
  }

  async function d4(c) { // constelación en orden
    ui.hud(`${ui.T('Recuerdo')} 4 / 5`, '✨ ' + ui.T('Une la constelación en orden'), '0 / 5');
    const { hw, hh } = visible();
    const forma = [[-.75, -.3], [-.35, .45], [0, -.05], [.35, .5], [.75, -.25]];
    const puntos = forma.map(([x, y]) => new THREE.Vector3(x * Math.min(hw * .9, 7), y * Math.min(hh * .8, 5), 0));
    const lista = puntos.map((p, i) => {
      const g = new THREE.Group();
      const esfera = new THREE.Mesh(new THREE.SphereGeometry(.32, 20, 14), matBrillante('#ffffff', 1.6));
      const cn = document.createElement('canvas'); cn.width = cn.height = 128;
      const gn = cn.getContext('2d');
      gn.fillStyle = '#fff'; gn.font = '700 76px Poppins, sans-serif'; gn.textAlign = 'center'; gn.textBaseline = 'middle';
      gn.shadowColor = tema.a; gn.shadowBlur = 14;
      gn.fillText(String(i + 1), 64, 68);
      const num = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cn), transparent: true, depthWrite: false }));
      num.scale.setScalar(1.1); num.position.set(0, .9, 0);
      const h = halo(tema.c, 2.4);
      g.add(esfera, h, num, zonaToque(1.1));
      g.position.copy(p);
      g.userData.i = i;
      g.userData.tick = (dt, t) => { h.material.opacity = .5 + Math.sin(t * 4 + i) * .3; };
      return agregarObjetivo(g, c);
    });
    const lineaGeo = new THREE.BufferGeometry().setFromPoints(puntos.map(p => p.clone().add(c)));
    lineaGeo.setDrawRange(0, 0);
    const linea = new THREE.Line(lineaGeo, new THREE.LineBasicMaterial({ color: tema.b, transparent: true, opacity: .95 }));
    escena.add(linea);
    let siguiente = 0;
    await new Promise(r => {
      motor.alTocar = ray => {
        const o = tocado(ray);
        if (!o || !lista.includes(o)) return;
        if (o.userData.i === siguiente) {
          siguiente++;
          lineaGeo.setDrawRange(0, siguiente);
          o.children[0].material.color.set(tema.b); o.children[0].material.emissive.set(tema.b);
          fuegos.explotar(o.getWorldPosition(new THREE.Vector3()), tema.b, 80, 3);
          ui.hudContador(`${siguiente} / 5`);
          vibrar(15);
          if (siguiente === 5) r();
        } else if (o.userData.i >= siguiente) {
          // equivocado: vuelve a empezar
          siguiente = 0; lineaGeo.setDrawRange(0, 0);
          lista.forEach(l => { l.children[0].material.color.set('#ffffff'); l.children[0].material.emissive.set('#ffffff'); });
          ui.hudContador('0 / 5 ↺');
          vibrar([30, 40, 30]);
        }
      };
    });
    await esperar(500);
    lista.forEach(l => quitarObjetivo(l, tema.c));
    anim(.6, k => { linea.material.opacity = 1 - k; }).then(() => escena.remove(linea));
  }

  async function d5(c) { // mantener presionado
    ui.hud(`${ui.T('Recuerdo')} 5 / 5`, '💖 ' + ui.T('Mantén presionado para cargar energía'), '0%');
    const g = new THREE.Group();
    const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), new THREE.MeshStandardMaterial({ color: tema.a, emissive: tema.a, emissiveIntensity: .3, metalness: .6, roughness: .1, flatShading: true }));
    cristal.scale.y = 1.5;
    const h = halo(tema.a, 5);
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(2.4, .06, 8, 120, 0.0001), matBrillante(tema.b, 2));
    g.add(cristal, h, anillo);
    agregarObjetivo(g, c);
    let carga = 0, apretado = false;
    const down = () => { apretado = true; };
    const up = () => { apretado = false; };
    motor.canvas.addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    await new Promise(r => {
      g.userData.tick = (dt, t) => {
        carga = clamp(carga + (apretado ? dt / 2.4 : -dt / 1.5), 0, 1);
        cristal.rotation.y += dt * (0.6 + carga * 8);
        cristal.material.emissiveIntensity = .3 + carga * 2.5;
        h.scale.setScalar(5 + carga * 6 + Math.sin(t * 20) * carga * .5);
        g.position.x = c.x + (apretado ? rand(-1, 1) * carga * .08 : 0);
        anillo.geometry.dispose();
        anillo.geometry = new THREE.TorusGeometry(2.4, .06, 8, 120, Math.max(.0001, carga * Math.PI * 2));
        anillo.rotation.z = Math.PI / 2;
        if (apretado && Math.random() < carga) {
          const a = rand(0, Math.PI * 2), d = rand(3, 6);
          fuegos.explotar(new THREE.Vector3(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, c.z), tema.b, 2, .5);
        }
        ui.hudContador(Math.round(carga * 100) + '%');
        if (carga >= 1) { g.userData.tick = null; r(); }
      };
      motor.alTocar = null;
    });
    motor.canvas.removeEventListener('pointerdown', down);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    vibrar([40, 30, 80]);
    fuegos.explotar(c, tema.a, 500, 11);
    fuegos.explotar(c, tema.b, 300, 7);
    quitarObjetivo(g, '#ffffff');
  }

  // ---------- carta de recuerdo en 3D ----------
  function cartaRecuerdo(i, recuerdo) {
    const Wc = 690, Hc = 930;
    const cv = document.createElement('canvas'); cv.width = Wc; cv.height = Hc;
    const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, Wc, Hc);
    gr.addColorStop(0, '#1a0b33'); gr.addColorStop(1, tema.c);
    g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    for (let k = 0; k < 140; k++) { g.globalAlpha = rand(.2, 1); g.fillStyle = Math.random() < .2 ? tema.b : '#fff'; g.beginPath(); g.arc(rand(0, Wc), rand(0, Hc), rand(.5, 2.6), 0, 7); g.fill(); }
    g.globalAlpha = 1;
    g.strokeStyle = tema.b; g.lineWidth = 6; g.strokeRect(30, 30, Wc - 60, Hc - 60);
    g.globalAlpha = .4; g.lineWidth = 2; g.strokeRect(46, 46, Wc - 92, Hc - 92); g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = tema.b; g.shadowBlur = 40;
    g.font = '220px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.fillText(ICONOS[i], Wc / 2, Hc * .35);
    g.shadowBlur = 0;
    g.fillStyle = tema.b; g.font = '700 34px Poppins, sans-serif';
    g.fillText(`${i + 1} / 5`, Wc / 2, Hc * .6);
    g.fillStyle = '#fff'; g.font = 'italic 700 52px Georgia, serif';
    partirTexto(g, recuerdo.t, Wc - 150).slice(0, 3).forEach((l, k) => g.fillText(l, Wc / 2, Hc * .7 + k * 62));
    if (carta.para) { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '30px Georgia, serif'; let tf = 30; while (tf > 14 && g.measureText(`${ui.T('Para')} ${carta.para} 💛`).width > Wc - 80) { tf -= 2; g.font = `${tf}px Georgia, serif`; } g.fillText(`${ui.T('Para')} ${carta.para} 💛`, Wc / 2, Hc - 90); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const grupo = new THREE.Group();
    const marco = new THREE.Mesh(new THREE.BoxGeometry(4.25, 5.65, .08), new THREE.MeshStandardMaterial({ color: tema.b, metalness: .9, roughness: .25, emissive: tema.b, emissiveIntensity: .15 }));
    const frente = new THREE.Mesh(new THREE.PlaneGeometry(4, 5.4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    frente.position.z = .05;
    const dorso = frente.clone(); dorso.rotation.y = Math.PI; dorso.position.z = -.05;
    grupo.add(marco, frente, dorso, halo(tema.a, 9));
    grupo.children[3].material.opacity = .35;
    return grupo;
  }

  async function mostrarRecuerdo(i) {
    const c = centro(i);
    const rec = carta.h[i];
    const tarjeta = cartaRecuerdo(i, rec);
    const vertical = cam.aspect < 1;
    const escalaFinal = vertical ? .62 : .78;
    const destinoY = vertical ? c.y + 1.9 : c.y;
    const destinoX = vertical ? c.x : c.x - visible().hw * .42;
    tarjeta.position.copy(c);
    tarjeta.scale.setScalar(.01);
    escena.add(tarjeta);
    await anim(1.4, k => {
      tarjeta.scale.setScalar(Math.max(.01, k * escalaFinal));
      tarjeta.rotation.y = (1 - k) * Math.PI * 4;
      tarjeta.position.set(c.x + (destinoX - c.x) * k, c.y + (destinoY - c.y) * k, c.z + k * 1.5);
    }, ease.outQuint);
    let vivo = true;
    const flota = motor.agregar((dt, t) => { if (vivo) { tarjeta.rotation.y = Math.sin(t * .8) * .18; tarjeta.position.y = destinoY + Math.sin(t * 1.3) * .12; } });
    await ui.mensaje({ etiqueta: `${ICONOS[i]} ${ui.T('Recuerdo')} ${i + 1} / 5`, titulo: rec.t, texto: rec.x, estilo: vertical ? 'abajo' : 'derecha' });
    vivo = false; flota();
    ui.marcarPunto(i);
    // la carta se convierte en una estrella que sube
    const desde = tarjeta.position.clone();
    await anim(1, k => {
      tarjeta.scale.setScalar(Math.max(.001, escalaFinal * (1 - k)));
      tarjeta.rotation.y += .3;
      tarjeta.position.set(desde.x, desde.y + k * 6, desde.z - k * 10);
    }, ease.in);
    fuegos.explotar(tarjeta.position, tema.b, 120, 3);
    escena.remove(tarjeta);
  }

  async function viajar(a, b) {
    const desdeC = cam.position.clone(), hastaC = posCam(b);
    const desdeM = mirar.clone(), hastaM = PARADAS[b].clone();
    const medio = desdeC.clone().lerp(hastaC, .5).add(new THREE.Vector3(rand(-6, 6), rand(3, 6), 0));
    const curva = new THREE.QuadraticBezierCurve3(desdeC, medio, hastaC);
    const fov0 = cam.fov;
    await anim(2.6, k => {
      cam.position.copy(curva.getPoint(k));
      mirar.lerpVectors(desdeM, hastaM, ease.inOut(clamp(k * 1.2, 0, 1)));
      cam.fov = fov0 + Math.sin(k * Math.PI) * 22; // efecto de velocidad
      cam.updateProjectionMatrix();
    }, ease.inOut);
  }

  // ---------- historia ----------
  ui.puntos(5);
  // entrada desde lejos
  const ini = cam.position.clone();
  await anim(3.2, k => { cam.position.lerpVectors(ini, posCam(0), k); }, ease.outQuint);

  const desafios = [d1, d2, d3, d4, d5];
  for (let i = 0; i < 5; i++) {
    if (i > 0) { ui.hud(null); await viajar(i - 1, i); }
    const d = desafios[i](centro(i));
    await (opciones.prueba ? Promise.race([d, esperar(2500)]) : d);
    motor.alTocar = null;
    objetivos.slice().forEach(o => quitarObjetivo(o, tema.b));
    ui.hud(null);
    await esperar(500);
    await mostrarRecuerdo(i);
  }

  // ---------- final ----------
  await final();

  async function final() {
    ui.pista(null);
    const n = Math.round(14000 * Math.max(.5, q.mult));
    nubeFinal = new NubeParticulas(n, [tema.a, tema.b, '#ffffff', tema.c, tema.a], { tam: 1, pixel: motor.escalaPixel });
    const F = PARADAS[4].clone().add(new THREE.Vector3(0, 0, -30));
    nubeFinal.obj.position.copy(F);
    // empieza como una lluvia de estrellas alrededor de la cámara
    const inicio = puntosEsfera(n, 40, false);
    nubeFinal.fijar(inicio);
    escena.add(nubeFinal.obj);
    const camDesde = cam.position.clone(), mirarDesde = mirar.clone();
    const camHasta = F.clone().add(new THREE.Vector3(0, 0, 26));
    tweenFov(55, 2.5);
    anim(3, k => { cam.position.lerpVectors(camDesde, camHasta, k); mirar.lerpVectors(mirarDesde, F, k); }, ease.inOut);
    await esperar(800);
    const escalaCor = Math.min(8, visible26().hw * .85);
    await nubeFinal.formar(puntosCorazon(n, escalaCor), 3.6);
    // late dos veces
    for (let b = 0; b < 2; b++) {
      await anim(.18, k => nubeFinal.obj.scale.setScalar(1 + k * .12), ease.out);
      await anim(.35, k => nubeFinal.obj.scale.setScalar(1.12 - k * .12), ease.inOut);
      fuegos.explotar(F.clone().add(new THREE.Vector3(rand(-6, 6), rand(2, 7), 2)), [tema.a, tema.b, tema.c][b % 3], 260, 9);
    }
    await esperar(600);
    // el nombre en partículas
    const nombre = carta.para || carta.t;
    const anchoTxt = Math.min(visible26().hw * 1.75, 26);
    await nubeFinal.formar(puntosTexto(nombre, n, anchoTxt, `400 180px "Great Vibes", Georgia, serif`), 3.2);
    const fuegosInt = setInterval(() => {
      fuegos.explotar(F.clone().add(new THREE.Vector3(rand(-14, 14), rand(-2, 10), rand(-6, 2))), [tema.a, tema.b, tema.c, '#ffffff'][Math.floor(rand(0, 4))], 220, rand(7, 11));
    }, 650);
    await esperar(3200);
    // vuelve a ser un corazón más arriba y aparece el mensaje final
    const corazonArriba = puntosCorazon(n, escalaCor * .55);
    const sube = cam.aspect < 1 ? visible26().hh * .55 : visible26().hh * .5;
    for (let i = 1; i < corazonArriba.length; i += 3) corazonArriba[i] += sube;
    nubeFinal.formar(corazonArriba, 2.6);
    await esperar(900);
    ui.final({
      titulo: carta.t, texto: carta.m,
      firma: carta.de ? `${carta.o} — ${carta.de}` : carta.o,
      gif: opciones.gif, variante: 'universo', crearUrl: opciones.crearUrl, alRepetir: opciones.repetir
    });
    setTimeout(() => clearInterval(fuegosInt), 20000);
    let latir = true;
    motor.agregar((dt, t) => {
      if (!latir) return;
      const b = Math.pow(Math.max(0, Math.sin(t * 3.2)), 8) * .07;
      nubeFinal.obj.scale.setScalar(1 + b);
    });
    // toque: más fuegos
    motor.alTocar = (ray) => {
      const p = ray.ray.at(26, new THREE.Vector3());
      fuegos.explotar(p, [tema.a, tema.b, tema.c][Math.floor(rand(0, 3))], 240, 8);
    };
  }
  function visible26() {
    const hh = Math.tan(THREE.MathUtils.degToRad(55 / 2)) * 26;
    return { hw: hh * cam.aspect, hh };
  }
  function tweenFov(f, d) { const f0 = cam.fov; return anim(d, k => { cam.fov = f0 + (f - f0) * k; cam.updateProjectionMatrix(); }); }
}
