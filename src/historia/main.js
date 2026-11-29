// 📖 Nuestra historia: libro interactivo con mapa de São Paulo, privado y cifrado.
// El texto y la canción viajan cifrados (AES-GCM); la clave solo está en el enlace (#k=…).
import * as THREE from 'three';
const enPos = (o, x, y, z) => { o.position.set(x, y, z); return o; };
import { Motor } from '../ver/motor.js';
import { UI, Musica } from '../ver/ui.js';
import { abrirSobre } from '../ver/sobre.js';
import { base, anim, ease, esperar, rand, sonar, volar, tocarTodos, spriteEmoji, confeti, finalNombre } from '../ver/kit.js';
import { partirTexto } from '../ver/util.js';
import { personaje, caminar, girar, saltar, aparecer } from './personajes.js';
import * as P from './props.js';

const prueba = new URLSearchParams(location.search).has('prueba');
const lento = new URLSearchParams(location.search).has('lento');
const sinMusica = new URLSearchParams(location.search).has('vista');

// ---------- descifrado ----------
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function descifrar(url, clave) {
  const r = await fetch(url, { cache: 'force-cache' });
  if (!r.ok) throw new Error('sin archivo');
  const buf = new Uint8Array(await r.arrayBuffer());
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, clave, buf.slice(12)));
}

async function iniciar() {
  const ui = new UI('es');
  ui.progreso(.15);
  const k = new URLSearchParams(location.hash.slice(1)).get('k');
  if (!k || !window.crypto || !crypto.subtle) { ui.error('Este enlace no está completo. Pídele a quien te lo envió el enlace entero 💌'); return; }
  let datos, clave;
  try {
    clave = await crypto.subtle.importKey('raw', b64(k), 'AES-GCM', false, ['decrypt']);
    datos = JSON.parse(new TextDecoder().decode(await descifrar('d.bin', clave)));
  } catch (e) { ui.error('Este enlace no está completo. Pídele a quien te lo envió el enlace entero 💌'); return; }
  ui.progreso(.4);
  document.title = `📖 Para ${datos.para}`;
  const boton = document.getElementById('btn-musica');
  let musica = new Musica('', boton);
  // la canción se descifra mientras se abre el sobre
  const cancion = sinMusica ? Promise.resolve(null) : descifrar('m.bin', clave).then(b => URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))).catch(() => null);
  const motor = new Motor(document.getElementById('escena'));
  ui.progreso(.8);

  const carta = {
    para: datos.para, de: datos.de, l: 'es', p: 'cuento',
    t: datos.final.t, m: datos.final.m, o: datos.final.o,
    tema: { a: '#ff6b8a', b: '#ffd36b', c: '#7c5cff', emoji: '💛' },
    _alAbrir: () => { cancion.then(src => { if (!src) return; musica.audio.src = src; musica.activa = true; musica.iniciar(); }); }
  };
  await abrirSobre(motor, ui, carta);
  await historia(motor, ui, carta, datos);
}

// =====================================================================
async function historia(motor, ui, carta, datos) {
  const ctx = base(motor, { fondo: '#1c1222', estrellas: 500, radioEstrellas: 120, brillo: [.22, .4, .86], fov: 45, reflejos: .1, polvo: '#ffe2b0', niebla: new THREE.Fog('#1c1222', 40, 110) });
  const { escena, cam } = ctx;
  const hemi = new THREE.HemisphereLight('#fff1dc', '#3a2440', .8); escena.add(hemi);
  const sol = new THREE.DirectionalLight('#fff3e0', 1.2); sol.position.set(-6, 14, 8); escena.add(sol);
  const calida = new THREE.PointLight('#ffb36b', 8, 30, 1.6); calida.position.set(8, 6, 6); escena.add(calida);
  const vertical = () => ctx.vertical();

  // ---------- mesa y libro gigante abierto ----------
  const mesa = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ map: P.texMadera(), roughness: .6 }));
  mesa.material.map.wrapS = mesa.material.map.wrapT = THREE.RepeatWrapping; mesa.material.map.repeat.set(10, 10);
  mesa.rotation.x = -Math.PI / 2; mesa.position.y = -.25; escena.add(mesa);
  const AN = 8.6, AL = 11.6; // media página
  const libro = new THREE.Group(); escena.add(libro);
  const tapaMat = new THREE.MeshStandardMaterial({ color: '#7a2440', roughness: .45 });
  libro.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(AN * 2 + .5, .14, AL + .5), tapaMat), 0, -.15, 0));
  const bloquePag = new THREE.MeshStandardMaterial({ color: '#efe2c6', roughness: .9 });
  [-1, 1].forEach(s => libro.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(AN, .38, AL), bloquePag), s * AN / 2, .1, 0)));
  const Y = .3; // superficie del mapa

  // ---------- el mapa pintado (gris al principio, luego a color) ----------
  const mapaColor = dibujarMapa(true, datos), mapaGris = dibujarMapa(false, datos);
  const mapaG = new THREE.Mesh(new THREE.PlaneGeometry(AN * 2, AL), new THREE.MeshStandardMaterial({ map: mapaGris, roughness: .9 }));
  mapaG.rotation.x = -Math.PI / 2; mapaG.position.y = Y; libro.add(mapaG);
  const mapaC = new THREE.Mesh(new THREE.PlaneGeometry(AN * 2, AL), new THREE.MeshStandardMaterial({ map: mapaColor, roughness: .9, transparent: true, opacity: 0 }));
  mapaC.rotation.x = -Math.PI / 2; mapaC.position.y = Y + .002; libro.add(mapaC);
  const lomo = new THREE.Mesh(new THREE.PlaneGeometry(.5, AL), new THREE.MeshBasicMaterial({ map: P.canvasTex(32, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(60,30,10,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }));
  lomo.rotation.x = -Math.PI / 2; lomo.position.y = Y + .004; libro.add(lomo);

  // lugares de la historia sobre el mapa
  const LUGARES = [
    { x: -5.6, z: 3.3, e: '🏢', n: 'Imobiliária', cap: [0, 1] },
    { x: -2.7, z: 1.2, e: '🚌', n: 'Ponto de ônibus', cap: [2] },
    { x: -.3, z: 3.4, e: '🛒', n: 'Supermercado', cap: [3] },
    { x: 1.8, z: .9, e: '🍣', n: 'Liberdade', cap: [4] },
    { x: -5.4, z: -1.6, e: '🏠', n: 'Mi casa', cap: [5] },
    { x: 4.6, z: 3.3, e: '🍽️', n: 'Buffet', cap: [6, 7] },
    { x: 6.4, z: .2, e: '🥐', n: 'Panetón', cap: [8, 9] },
    { x: 2.4, z: -2.4, e: '🚏', n: 'Terminal', cap: [10] },
    { x: 6.3, z: -4.0, e: '🌊', n: '¿Playa?', cap: [11] }
  ];
  // edificios y árboles chiquitos (sin tapar los lugares)
  const ciudad = new THREE.Group(); libro.add(ciudad);
  const libre = (x, z, r = 1.55) => LUGARES.every(l => Math.hypot(l.x - x, l.z - z) > r) && Math.abs(x) > .35;
  {
    const n = 260, geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .6 }), n);
    const m4 = new THREE.Matrix4(), c = new THREE.Color(), cols = ['#e8dcc8', '#d6c8b4', '#c8d4e0', '#f0e0d0', '#b8c4d4', '#e0d0e0'];
    let i = 0, intentos = 0;
    while (i < n && intentos < 6000) {
      intentos++;
      const x = rand(-AN + .5, AN - .5), z = rand(-AL / 2 + .6, AL / 2 - .6);
      if (!libre(x, z)) continue;
      // parque y ríos sin edificios
      if (Math.hypot(x - 1.2, z + 4.0) < 1.6 || Math.abs(z + 5.0 - x * .05) < .25 || Math.hypot(x - 6.5, z + 4.6) < 2.2) continue;
      const paulista = Math.abs((z - 2.2) - (x - 3) * -.25) < .5 && x > 0;
      const h = paulista ? rand(.8, 1.6) : rand(.15, .55);
      m4.compose(new THREE.Vector3(x, Y, z), new THREE.Quaternion(), new THREE.Vector3(rand(.22, .4), h, rand(.22, .4)));
      im.setMatrixAt(i, m4); im.setColorAt(i, c.set(cols[i % cols.length]).multiplyScalar(rand(.85, 1.05))); i++;
    }
    im.count = i; ciudad.add(im);
    // árboles del parque
    const arb = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.18, 0), new THREE.MeshStandardMaterial({ color: '#4f9a4a', flatShading: true }), 60);
    for (let k = 0; k < 60; k++) { const a = rand(0, 6.28), r = rand(.3, 1.5); m4.makeTranslation(1.2 + Math.cos(a) * r, Y + .18, -4.0 + Math.sin(a) * r * .7); arb.setMatrixAt(k, m4); }
    ciudad.add(arb);
  }
  ciudad.scale.y = .001;

  // pines
  const pines = LUGARES.map((l, i) => {
    const g = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 14), new THREE.MeshStandardMaterial({ color: '#ff4d6d', roughness: .3, emissive: '#ff4d6d', emissiveIntensity: .25 }));
    cab.position.y = 1; g.add(cab);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(.2, .6, 16), cab.material); punta.rotation.x = Math.PI; punta.position.y = .65; g.add(punta);
    const em = spriteEmoji(l.e, .5); em.position.y = 1.55; g.add(em);
    const num = P.cartel(l.n, { w: 1.3, h: .3, fondo: '#fffaf0', color: '#7a2440', fuente: '700 56px Poppins, sans-serif' }); num.rotation.x = -Math.PI / 2; num.position.set(0, .01, .55); g.add(num);
    const z = ctx.zona(.7); z.position.y = 1; g.add(z);
    const halo = ctx.halo('#ffd36b', 1.8, 0); halo.position.y = 1; g.add(halo);
    g.position.set(l.x, Y, l.z); g.scale.setScalar(.001);
    g.userData = { cab, halo, em, i };
    libro.add(g); return g;
  });
  ctx.agregar((dt, t) => pines.forEach(p => { if (p.userData.brilla) { p.userData.halo.material.opacity = .45 + Math.sin(t * 4) * .3; p.userData.cab.position.y = 1 + Math.abs(Math.sin(t * 3)) * .25; } }));

  // el camino recorrido (línea punteada que se va dibujando)
  const puntosCamino = [new THREE.Vector3(-5.4, Y + .05, -1.6)];
  LUGARES.forEach(l => puntosCamino.push(new THREE.Vector3(l.x, Y + .05, l.z)));
  const ruta = [];
  for (let i = 0; i < puntosCamino.length - 1; i++) {
    const a = puntosCamino[i], b = puntosCamino[i + 1];
    const medio = a.clone().lerp(b, .5).add(new THREE.Vector3((b.z - a.z) * .18, 0, (a.x - b.x) * .18));
    ruta.push(new THREE.QuadraticBezierCurve3(a, medio, b));
  }
  const trazos = new THREE.Group(); libro.add(trazos);
  function dibujarTramo(curva) {
    const n = 26;
    for (let i = 0; i < n; i += 2) {
      const p = curva.getPoint(i / n), q = curva.getPoint((i + 1) / n);
      const d = new THREE.Mesh(new THREE.CapsuleGeometry(.045, p.distanceTo(q), 2, 6), new THREE.MeshBasicMaterial({ color: '#ff4d6d' }));
      d.position.copy(p).lerp(q, .5); d.lookAt(q); d.rotateX(Math.PI / 2); d.scale.setScalar(.001);
      trazos.add(d);
      setTimeout(() => anim(.25, k => d.scale.setScalar(Math.max(.001, k)), ease.outBack), i * 40);
    }
  }
  // el Spin en miniatura que recorre el mapa
  const miniSpin = P.spin(); miniSpin.scale.setScalar(.32); miniSpin.position.copy(puntosCamino[0]); miniSpin.position.y = Y; libro.add(miniSpin); miniSpin.visible = false;
  async function manejarA(i) {
    const curva = ruta[i];
    dibujarTramo(curva);
    sonar.whoosh();
    await anim(2.2, k => {
      const p = curva.getPoint(k), q = curva.getPoint(Math.min(1, k + .02));
      miniSpin.position.set(p.x, Y, p.z);
      if (q.distanceTo(p) > .001) miniSpin.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
      miniSpin.userData.ruedas.forEach(r => { r.rotation.x += .4; });
    }, ease.inOut);
  }

  // ---------- portada del libro ----------
  const portada = new THREE.Group(); portada.position.set(0, Y + .08, 0); libro.add(portada);
  const texPortada = P.canvasTex(1024, 1380, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#8a2a4a'); gr.addColorStop(1, '#4a1430'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#f3d27a'; g.lineWidth = 12; g.strokeRect(50, 50, W - 100, H - 100); g.lineWidth = 3; g.strokeRect(80, 80, W - 160, H - 160);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,230,160,${rand(.2, .8)})`; g.font = `${rand(14, 34) | 0}px serif`; g.fillText('✦', rand(100, W - 120), rand(120, H - 120)); }
    g.textAlign = 'center'; g.fillStyle = '#fff3cf';
    g.font = '600 46px Poppins, sans-serif'; g.fillText('PARA', W / 2, 300);
    g.font = '200px "Great Vibes", Georgia, serif'; g.fillText(datos.para, W / 2, 500);
    g.font = '170px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText('🗺️', W / 2, 800);
    g.fillStyle = '#ffe6b0'; g.font = 'italic 54px Georgia, serif';
    partirTexto(g, datos.titulo, 760).forEach((l, i) => g.fillText(l, W / 2, 970 + i * 66));
    g.font = '40px Georgia, serif'; g.fillText('por ' + datos.de, W / 2, 1200);
  });
  const geoTapa = new THREE.PlaneGeometry(AN, AL); geoTapa.translate(AN / 2, 0, 0);
  const tapaFrente = new THREE.Mesh(geoTapa, new THREE.MeshStandardMaterial({ map: texPortada, roughness: .5 }));
  const tapaDorso = new THREE.Mesh(geoTapa, new THREE.MeshStandardMaterial({ color: '#efe2c6', side: THREE.BackSide, roughness: .9 }));
  [tapaFrente, tapaDorso].forEach(m => { m.rotation.x = -Math.PI / 2; portada.add(m); });
  const grosor = new THREE.Mesh(new THREE.BoxGeometry(AN, .08, AL), tapaMat); grosor.geometry.translate(AN / 2, -.045, 0); portada.add(grosor);
  // la tapa empieza cerrada sobre la mitad derecha (con el título hacia arriba) y una hoja en blanco tapa la izquierda
  portada.rotation.z = 0;
  const hojaBlanca = new THREE.Mesh(new THREE.PlaneGeometry(AN, AL), new THREE.MeshStandardMaterial({ color: '#efe2c6', roughness: .9 }));
  hojaBlanca.rotation.x = -Math.PI / 2; hojaBlanca.position.set(-AN / 2, Y + .01, 0); libro.add(hojaBlanca);

  // ---------- personajes ----------
  const H = personaje(ctx, datos.de, { piel: '#e9bc98', pelo: '#1a1210', ropa: '#5a6478', ropa2: '#ffffff', pantalon: '#3a3a44', lentes: true, ancha: true });
  const T = personaje(ctx, datos.para, { piel: '#f3cdb0', pelo: '#3a2014', ropa: '#ff7aa2', ropa2: '#ffe0ec', largo: true, vestido: true, zapato: '#c9455a' });
  const papa = personaje(ctx, datos.nombres.papa, { piel: '#e2b48e', pelo: '#2a2a2a', canas: true, ropa: '#3a6a8a', pantalon: '#4a4a4a', lentes: true });
  const mama = personaje(ctx, datos.nombres.mama, { piel: '#e8bc98', pelo: '#2a1a12', ropa: '#a85ad0', largo: true, vestido: true });
  const guardia = personaje(ctx, datos.nombres.guardia, { piel: '#c99a78', pelo: '#1a1a1a', ropa: '#1f2f4f', ropa2: '#ffd36b', pantalon: '#1a1a2a' });
  const gorra = new THREE.Mesh(new THREE.CylinderGeometry(.36, .38, .14, 20), P.M('#1f2f4f')); gorra.position.y = 1.47; guardia.add(gorra);
  [H, T, papa, mama, guardia].forEach(p => { p.visible = false; });

  // ---------- cámara ----------
  const lejos = () => vertical() ? 30 : 19;
  const vistaMapa = () => new THREE.Vector3(0, lejos(), lejos() * .55);
  cam.position.set(0, 26, 26); ctx.mirar.set(0, 0, 0);
  await volar(ctx, new THREE.Vector3(4.3, vertical() ? 22 : 15, vertical() ? 13 : 10), new THREE.Vector3(4.3, 0, 0), 3, ease.outQuint);
  ui.pista('📖 Toca el libro para abrirlo');
  await toque();
  ui.pista(null);
  sonar.whoosh();
  await anim(1.6, k => { portada.rotation.z = Math.PI * k; }, ease.inOut);
  await anim(.5, k => { portada.position.y = Y + .08 - k * .5; hojaBlanca.position.y = Y + .01 - k * .5; });
  libro.remove(portada); libro.remove(hojaBlanca);
  volar(ctx, vistaMapa(), new THREE.Vector3(0, 0, .5), 2.2);
  sonar.campana();
  await anim(1.4, k => { ciudad.scale.y = Math.max(.001, k); }, ease.outBack);
  for (const p of pines) { anim(.5, k => p.scale.setScalar(Math.max(.001, k)), ease.outBack); sonar.pop(); await esperar(110); }
  await esperar(500);
  ui.puntos(datos.capitulos.length);

  // espera un toque en cualquier lugar (o automático en modo prueba)
  function toque() { if (prueba) return esperar(200); return new Promise(r => { motor.alTocar = () => { motor.alTocar = null; r(); }; }); }

  // ---------- dioramas ----------
  const ESC = .62; // tamaño de las escenas sobre el mapa
  let diorama = null;
  async function abrirDiorama(lugar, construir, fondoLuz = null) {
    const d = new THREE.Group();
    d.add(P.plataforma(3, '#f6ecd6'));
    const sombraD = ctx.sombra(3.6, .5); sombraD.position.y = .01; d.add(sombraD);
    const extra = construir(d) || {};
    d.position.set(lugar.x, Y + .02, lugar.z); d.scale.setScalar(.001); d.rotation.x = -Math.PI / 2;
    libro.add(d); diorama = d;
    // la ciudad y los otros pines se agachan para que la escena se vea limpia
    pines.forEach(p => { p.userData.visAntes = p.visible; });
    anim(.6, k => { ciudad.scale.y = Math.max(.001, 1 - k); pines.forEach(p => p.scale.setScalar(Math.max(.001, 1 - k))); trazos.scale.y = Math.max(.001, 1 - k); miniSpin.scale.setScalar(Math.max(.001, .32 * (1 - k))); });
    const dist = vertical() ? 7 : 5.6;
    const centro = new THREE.Vector3(lugar.x, Y + 1.0, lugar.z);
    // en celular la escena queda en la parte de arriba (abajo va el mensaje)
    const mira = vertical() ? centro.clone().add(new THREE.Vector3(0, -.7, 1.1)) : centro.clone().add(new THREE.Vector3(0, -.2, .4));
    volar(ctx, centro.clone().add(new THREE.Vector3(0, dist * .6, dist)), mira, 1.6);
    sonar.whoosh();
    await anim(1, k => { d.scale.setScalar(Math.max(.001, k * ESC)); d.rotation.x = -Math.PI / 2 * (1 - k); }, ease.outBack);
    return extra;
  }
  async function cerrarDiorama(lugar) {
    const d = diorama; if (!d) return;
    [H, T, papa, mama, guardia].forEach(p => { if (p.parent === d || isDescendiente(p, d)) { libro.attach(p); p.visible = false; } });
    await anim(.6, k => { d.scale.setScalar(Math.max(.001, ESC * (1 - k))); d.rotation.x = -Math.PI / 2 * k; }, ease.in);
    libro.remove(d); diorama = null;
    anim(.6, k => { ciudad.scale.y = Math.max(.001, k); pines.forEach(p => p.scale.setScalar(Math.max(.001, k))); trazos.scale.y = Math.max(.001, k); miniSpin.scale.setScalar(Math.max(.001, .32 * k)); }, ease.outBack);
    const pin = pines[LUGARES.indexOf(lugar)];
    pin.visible = true; pin.userData.brilla = false; pin.userData.halo.material.opacity = 0; pin.userData.cab.position.y = 1;
    pin.userData.cab.material = new THREE.MeshStandardMaterial({ color: '#ffd36b', emissive: '#ffb000', emissiveIntensity: .35, roughness: .3 });
    pin.children[1].material = pin.userData.cab.material;
    const cor = spriteEmoji('💛', .45); cor.position.y = 1; pin.add(cor); pin.userData.cab.visible = false;
  }
  const isDescendiente = (o, padre) => { let p = o.parent; while (p) { if (p === padre) return true; p = p.parent; } return false; };
  // pone un personaje dentro del diorama (coordenadas locales del diorama)
  async function entra(p, d, x, z, rotY = 0, y = .23) { d.add(p); p.scale.setScalar(p.userData.escalaBase || 1); await aparecer(p, x, y, z, rotY); }
  async function leer(i) {
    const c = datos.capitulos[i];
    await ui.mensaje({ etiqueta: `📖 Capítulo ${i + 1} de ${datos.capitulos.length}`, titulo: c.t, texto: c.x, estilo: 'abajo' });
    ui.marcarPunto(i);
  }
  const pista = t => ui.pista(t);
  // ---- lo que se puede tocar: un aro que late y una manito 👇 que SIEMPRE se ven (encima de todo) ----
  const texAro = P.canvasTex(128, 128, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.shadowColor = '#ffd36b'; g.shadowBlur = 14; g.beginPath(); g.arc(64, 64, 46, 0, Math.PI * 2); g.stroke(); });
  const marcas = new Map();
  function marcar(obj) {
    if (marcas.has(obj)) return;
    const caja = new THREE.Box3().setFromObject(obj);
    const arriba = new THREE.Vector3((caja.min.x + caja.max.x) / 2, caja.max.y, (caja.min.z + caja.max.z) / 2);
    const local = obj.worldToLocal(arriba.clone());
    const m = new THREE.Group();
    const aro = new THREE.Sprite(new THREE.SpriteMaterial({ map: texAro, color: '#ffd36b', transparent: true, depthTest: false, depthWrite: false }));
    const mano = spriteEmoji('👇', 1); mano.material.depthTest = false;
    aro.renderOrder = 998; mano.renderOrder = 999;
    m.add(aro, mano); escena.add(m);
    const tam = vertical() ? .62 : .5;
    const quitar = ctx.agregar((dt, t) => {
      const w = obj.localToWorld(local.clone());
      const k = (Math.sin(t * 5) + 1) / 2;
      m.position.copy(w);
      aro.position.y = .05; aro.scale.setScalar(tam * (1 + k * .35)); aro.material.opacity = .95 - k * .5;
      mano.position.y = .3 + tam * .5 + k * .18; mano.scale.setScalar(tam * .9);
    });
    marcas.set(obj, { m, quitar, local });
  }
  function desmarcar(obj) { const x = marcas.get(obj); if (!x) return; x.quitar(); escena.remove(x.m); marcas.delete(obj); }
  // espera que toquen uno de los objetos: vale tocar el objeto o cerca de su marca (dedo en celular)
  function elegir(objs) {
    objs.forEach(marcar);
    if (prueba) return esperar(lento ? 1600 : 150).then(() => { objs.forEach(desmarcar); return objs[0]; });
    return new Promise(resolve => {
      motor.alTocar = (ray, e) => {
        let elegido = null;
        const zonas = [];
        objs.forEach(o => o.traverse(c => { if (c.isMesh) zonas.push(c); }));
        const hits = ray.intersectObjects(zonas, false);
        for (const h of hits) { let o = h.object; while (o && !objs.includes(o)) o = o.parent; if (o) { elegido = o; break; } }
        if (!elegido && e) {
          const W = innerWidth, Hh = innerHeight, lim = Math.min(W, Hh) * .14 + 28;
          let mejor = lim;
          objs.forEach(o => {
            const x = marcas.get(o); if (!x) return;
            const p = x.m.position.clone().project(cam);
            const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * Hh;
            // la marca está arriba del objeto: también vale tocar entre la marca y el objeto
            const d = Math.min(Math.hypot(sx - e.clientX, sy - e.clientY), Math.hypot(sx - e.clientX, sy + lim * .6 - e.clientY));
            if (d < mejor) { mejor = d; elegido = o; }
          });
        }
        if (elegido) { motor.alTocar = null; objs.forEach(desmarcar); resolve(elegido); }
      };
    });
  }
  async function tocar(objs, f) {
    const pend = [...objs]; let i = 0;
    while (pend.length) { const o = await elegir(pend); desmarcar(o); pend.forEach(desmarcar); pend.splice(pend.indexOf(o), 1); await f(o, i++); }
  }
  const tocable = (obj, r = .5, y = 0) => { const z = ctx.zona(r); z.position.y = y; obj.add(z); return obj; };
  const burbujaEn = (p, e, dur) => p.userData.decir(e, dur);

  // ======================= CAPÍTULOS =======================
  const CAP = [];
  // 0 · rutina gris
  CAP[0] = async (d) => {
    const camaG = P.cama(); camaG.position.set(-1.5, .22, -.4); camaG.rotation.y = .3; d.add(camaG);
    const esc = P.escritorio(); esc.position.set(1.2, .22, -.6); d.add(esc);
    const pc = P.computadora(); pc.position.set(1.1, 1.05, -.75); d.add(pc);
    const reloj = P.despertador(); reloj.position.set(0, .62, .6); reloj.scale.setScalar(.9); d.add(reloj);
    tocable(reloj, .5);
    // todo en gris
    d.traverse(o => { if (o.material && o.material.color && !o.userData.zona) { o.userData.colorReal = o.material.color.clone(); const l = o.material.color.r * .3 + o.material.color.g * .59 + o.material.color.b * .11; o.material = o.material.clone(); o.material.color.setRGB(l, l, l); } });
    await entra(H, d, 1.2, .3, Math.PI);
    pista('⏰ Toca el despertador');
    const pasos = [['💤', -1.4, -.2], ['💼', 1.2, .25], ['💤', -1.4, -.2], ['💼', 1.2, .25]];
    for (let i = 0; i < 3; i++) {
      await elegir([reloj]);
      pista(null);
      sonar.campana();
      anim(.5, k => { reloj.rotation.z = Math.sin(k * Math.PI * 8) * .2; reloj.userData.agujas[0].rotation.z = -k * Math.PI * 2 * (i + 1); });
      const [emo, x, z] = pasos[i];
      await caminar(H, x, z, 2.4); burbujaEn(H, emo, 1.4);
      await esperar(prueba ? 200 : 700);
      if (i < 2) pista(['😴 Trabajar, dormir…', '😐 …trabajar otra vez'][i]);
    }
    pista(null);
    await leer(0);
    return { reloj, esc, pc };
  };
  // 1 · llega Thais y todo toma color
  CAP[1] = async (d, prev) => {
    sonar.campana();
    await entra(T, d, 2.2, 1.4, -Math.PI / 2);
    confeti(ctx, d.localToWorld(new THREE.Vector3(0, 2, 0)), ['#ff6b8a', '#ffd36b', '#7ce0ff', '#b48cff'], 160, 4);
    // el color vuelve al mundo
    const mats = []; d.traverse(o => { if (o.userData.colorReal) mats.push([o.material, o.material.color.clone(), o.userData.colorReal]); });
    anim(2.2, k => { mapaC.material.opacity = k; mats.forEach(([m, a, b]) => m.color.lerpColors(a, b, k)); });
    await caminar(H, .6, .5, 1.6); await girar(H, .9); await caminar(T, 1.4, .9, 1.2); await girar(T, -1.2);
    burbujaEn(T, '👋', 1.6); H.userData.saludo = 1.2;
    // maquetas de casas para enseñar
    const casas = [[-1.4, 1.9, '#ffd9a8', '#d6455d'], [0, 2.1, '#c8e6ff', '#3a6ad6'], [1.4, 1.9, '#d8f0c8', '#3a8a3a']].map(([x, z, c, t]) => { const k = P.casita(c, t); k.position.set(x, .23, z); k.scale.setScalar(.001); d.add(k); tocable(k, .45, .3); return k; });
    for (const k of casas) { sonar.pop(); await anim(.4, kk => k.scale.setScalar(Math.max(.001, kk * 1.3)), ease.outBack); }
    pista('🏠 Toca las casitas: enséñale con práctica, no solo con teoría');
    await tocar(casas, async (k, i) => {
      sonar.acierto(); await anim(.4, kk => { k.position.y = .23 + Math.sin(kk * Math.PI) * .5; k.rotation.y = kk * Math.PI * 2; });
      burbujaEn(T, ['🤔', '💡', '✅'][i], 1.4); if (i === 2) { await saltar(T, .45); T.userData.saludo = 1; }
    });
    pista(null);
    await leer(1);
  };
  // 2 · la crema y el bus
  CAP[2] = async (d) => {
    const par = P.parada(); par.position.set(.6, .22, -1.2); d.add(par);
    const calle = P.carretera(6); calle.position.set(0, .23, 1.9); calle.rotation.z = Math.PI / 2; d.add(calle);
    await Promise.all([entra(H, d, -.8, .2, .4), entra(T, d, .2, .3, -.3)]);
    const cremaH = P.vasoCrema('#ffd23a', '#f39a1a'), cremaT = P.vasoCrema('#d6304a', '#8a0a1a');
    [[cremaH, -1.6], [cremaT, 1.3]].forEach(([c, x]) => { c.position.set(x, .75, .9); c.scale.setScalar(1.2); d.add(c); tocable(c, .4, .2); });
    const et1 = spriteEmoji('🟡', .001), et2 = spriteEmoji('🔴', .001);
    pista('🍨 Toca las cremas: maracuyá y cereza');
    await tocar([cremaH, cremaT], async (c) => {
      const quien = c === cremaH ? H : T; sonar.pop();
      const destino = quien.position.clone().add(new THREE.Vector3(.25, .85, .3));
      const desde = c.position.clone();
      await anim(.6, k => { c.position.lerpVectors(desde, destino, k); c.position.y += Math.sin(k * Math.PI) * .6; c.scale.setScalar(1.2 - k * .5); });
      quien.userData.comer = true; burbujaEn(quien, c === cremaH ? '😋' : '🍒', 1.6);
      await esperar(prueba ? 200 : 900); quien.userData.comer = false; c.visible = false;
    });
    // llega el bus
    const b = P.bus(); b.rotation.y = Math.PI / 2; b.position.set(-7, .23, 1.9); b.scale.setScalar(.8); d.add(b);
    sonar.whoosh();
    await anim(2, k => { b.position.x = -7 + k * 6.6; }, ease.out);
    const tarjeta = P.tarjetaBus(); tarjeta.position.set(-.3, 2.3, 1.4); tarjeta.rotation.x = -.2; tarjeta.scale.setScalar(1.5); d.add(tarjeta); tocable(tarjeta, .4);
    pista('💳 Toca la tarjeta para prestársela');
    await tocar([tarjeta], async () => {
      sonar.moneda ? sonar.moneda() : sonar.pop();
      const desde = tarjeta.position.clone(), hasta = T.position.clone().add(new THREE.Vector3(-.2, 1, .2));
      await anim(.8, k => { tarjeta.position.lerpVectors(desde, hasta, k); tarjeta.position.y += Math.sin(k * Math.PI) * .5; tarjeta.rotation.y = k * Math.PI * 2; });
      burbujaEn(T, '🥰', 1.6); sonar.acierto();
    });
    pista(null);
    await leer(2);
  };
  // 3 · supermercado
  CAP[3] = async (d) => {
    const pisoT = P.piso(2.95, P.texBaldosa('#f3f1ec', '#dcd8d0', 10)); d.add(pisoT);
    const cols = ['#ff4d4d', '#ffd23a', '#4da6ff', '#6ad46a', '#ff9a3d', '#b48cff', '#ffffff', '#ff7ab0'];
    const e1 = P.estante(cols); e1.position.set(-.3, .23, -1.6); d.add(e1);
    const e2 = P.estante(cols.slice().reverse()); e2.position.set(1.9, .23, -.3); e2.rotation.y = -Math.PI / 2; d.add(e2);
    const cart = P.carrito(); cart.position.set(-.5, .23, .9); d.add(cart);
    await Promise.all([entra(H, d, -1.4, .9, .6), entra(T, d, .5, .4, -.8)]);
    const productos = [];
    const oferta = new THREE.Mesh(new THREE.BoxGeometry(3.6, .5, .6), P.M('#ffd23a')); oferta.position.set(0, .48, 2.0); d.add(oferta);
    const cartelO = P.cartel('OFERTAS', { w: 1.2, h: .3, fondo: '#d62f2f', color: '#fff' }); cartelO.position.set(0, .5, 2.31); d.add(cartelO);
    for (let i = 0; i < 5; i++) { const pr = new THREE.Mesh(i % 2 ? new THREE.CylinderGeometry(.14, .14, .36, 16) : new THREE.BoxGeometry(.3, .38, .22), P.M(cols[i])); pr.position.y = .2; const g = new THREE.Group(); g.add(pr); g.position.set(-1.5 + i * .75, .73, 2.0); d.add(g); tocable(g, .35, .2); productos.push(g); }
    pista('🛒 Toca productos para llenar el carrito');
    await tocar(productos, async (g, i) => {
      sonar.pop();
      const desde = g.position.clone(), hasta = cart.position.clone().add(new THREE.Vector3(rand(-.2, .2), .75 + i * .06, rand(-.1, .1)));
      await anim(.7, k => { g.position.lerpVectors(desde, hasta, k); g.position.y += Math.sin(k * Math.PI) * .8; g.rotation.z = k * 4; });
      if (i === 2) burbujaEn(T, '😮', 1.4); if (i === 4) { burbujaEn(H, '😄', 1.4); await saltar(H, .3); }
    });
    pista(null);
    await leer(3);
  };
  // 4 · restaurante japonés y los palillos
  CAP[4] = async (d) => {
    const pisoT = P.piso(2.95, P.texMadera()); d.add(pisoT);
    const mesaJ = P.mesaJaponesa(); mesaJ.position.set(0, .23, -.3); d.add(mesaJ);
    [[-1.8, 2.2, -1.6], [1.8, 2.3, -1.6], [0, 2.6, -2]].forEach(([x, y, z]) => { const l = P.linternaRoja(); l.position.set(x, y, z); d.add(l); const h = ctx.halo('#ff6a3a', 1.6, .35); h.position.copy(l.position); d.add(h); });
    const biombo = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshStandardMaterial({ map: P.canvasTex(512, 256, (g, W, Hh) => { g.fillStyle = '#f6eee0'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#3a2a20'; g.lineWidth = 6; for (let x = 0; x <= W; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, Hh); g.stroke(); } g.fillStyle = '#e04a4a'; g.beginPath(); g.arc(380, 90, 50, 0, 7); g.fill(); g.strokeStyle = '#4a3a30'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 220); g.quadraticCurveTo(150, 120, 260, 220); g.stroke(); }), side: THREE.DoubleSide }));
    biombo.position.set(0, 1.15, -2.2); d.add(biombo);
    await Promise.all([entra(H, d, -.6, -1.25, 0), entra(T, d, .6, -1.25, 0)]);
    H.userData.sentado = .5; T.userData.sentado = .5; H.position.y = T.position.y = .23;
    H.rotation.y = .15; T.rotation.y = -.15;
    const pal = P.palillos(); pal.position.set(.6, 1.15, -.75); pal.rotation.set(.6, -.4, .3); d.add(pal);
    const sushi = mesaJ.userData.sushis[3]; tocable(sushi, .3);
    pista('🥢 Toca el sushi para que Thais lo intente con los palillos');
    for (let intento = 0; intento < 3; intento++) {
      await tocar([sushi], async () => {
        const desde = sushi.position.clone();
        sonar.pop();
        await anim(.6, k => { sushi.position.set(desde.x + k * .3, desde.y + Math.sin(k * Math.PI) * .5 + k * .15, desde.z + k * .2); });
        if (intento < 2) {
          sonar.error ? sonar.error() : sonar.pop();
          await anim(.45, k => { sushi.position.y = desde.y + .15 - k * .15 + Math.sin(k * Math.PI) * .2; sushi.rotation.z = k * 6; });
          sushi.position.copy(desde); sushi.rotation.z = 0;
          burbujaEn(T, intento ? '😤' : '😅', 1.3); burbujaEn(H, '😂', 1.3);
        } else {
          sushi.visible = false; T.userData.comer = true; burbujaEn(T, '😋', 1.6); burbujaEn(H, '👏', 1.6); sonar.acierto();
          await esperar(prueba ? 200 : 1000); T.userData.comer = false;
        }
      });
      if (intento === 0) pista('😂 ¡Se cayó! Inténtalo otra vez');
      if (intento === 1) pista('🥢 Una vez más…');
    }
    pista(null);
    await leer(4);
  };
  // 5 · mi casa, mis papás y el Spin
  CAP[5] = async (d) => {
    const casa = P.casaFamilia(); casa.position.set(-.4, .23, -1.3); casa.scale.setScalar(.95); d.add(casa);
    const pasto = P.piso(2.95, P.canvasTex(128, 128, (g) => { g.fillStyle = '#8acb6a'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(40,100,30,${rand(.1, .3)})`; g.fillRect(rand(0, 128), rand(0, 128), 1, 3); } })); d.add(pasto);
    const auto = P.spin(); auto.position.set(1.9, .23, -.6); auto.scale.setScalar(.62); auto.rotation.y = -.5; d.add(auto);
    await Promise.all([entra(papa, d, -1.5, .4, .3), entra(mama, d, -.7, .5, .15)]);
    await Promise.all([entra(H, d, .4, 1.2, -.3), entra(T, d, 1.1, 1.3, -.5)]);
    pista('👋 Toca a los papás para que saluden a Thais');
    await tocar([papa, mama], async (p) => { p.userData.saludo = 1.6; burbujaEn(p, '😊', 1.5); T.userData.saludo = 1.4; burbujaEn(T, '👋', 1.3); await saltar(p, .25); });
    tocable(auto, .9, .8);
    pista('🚗 Toca el Spin para llevar a Thais a su casa');
    await tocar([auto], async () => {
      auto.userData.luzF.intensity = 30; sonar.campana();
      await Promise.all([caminar(H, 1.3, -.1, 1.6), caminar(T, 2.3, .1, 1.4)]);
      H.visible = false; T.visible = false;
      await anim(1.6, k => { auto.position.x = 1.9 + k * 3; auto.position.z = -.6 + k * 1.6; }, ease.in);
    });
    pista(null);
    await leer(5);
  };
  // 6 · buffet de lujo
  CAP[6] = async (d) => {
    const alfombra = P.piso(2.95, P.canvasTex(256, 256, (g) => { g.fillStyle = '#5a1a2a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(243,210,122,.5)'; g.lineWidth = 3; for (let r = 20; r < 180; r += 22) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } })); d.add(alfombra);
    const mesaE = P.mesaElegante(); mesaE.position.set(0, .23, -.2); mesaE.scale.setScalar(1.2); d.add(mesaE);
    const cand = P.candelabro(); cand.position.set(0, 3, -.2); d.add(cand); const luzC = new THREE.PointLight('#ffe2a8', 6, 6, 1.6); luzC.position.set(0, 2.6, 0); d.add(luzC);
    await Promise.all([entra(H, d, -1.3, .6, .7), entra(T, d, 1.3, .6, -.7)]);
    const cl = mesaE.userData.cloche; tocable(cl, .55, .2);
    pista('🍽️ Toca la tapa plateada');
    await tocar([cl], async () => {
      sonar.campana();
      await anim(1, k => { cl.position.y = .77 + k * 1.2; cl.rotation.z = k * .6; mesaE.userData.pomo.position.y = 1.2 + k * 1.2; });
      cl.visible = false; mesaE.userData.pomo.visible = false;
      burbujaEn(T, '🤩', 1.6); burbujaEn(H, '🥄🥄', 1.6);
    });
    // la cuenta: monedas que salen volando
    const cuenta = P.cartel('R$ 💸💸💸', { w: .9, h: .4, fondo: '#fffaf0', color: '#2a1a1a' }); cuenta.position.set(0, 1.4, .9); d.add(cuenta); tocable(cuenta, .4);
    pista('🧾 Toca la cuenta…');
    await tocar([cuenta], async () => {
      sonar.moneda ? sonar.moneda() : sonar.pop();
      for (let i = 0; i < 12; i++) { const m = P.moneda(); m.position.set(0, 1.4, .9); d.add(m); const vx = rand(-1.5, 1.5), vz = rand(-.5, 1); anim(1.2, k => { m.position.set(vx * k, 1.4 + Math.sin(k * Math.PI) * 1.5 - k * .8, .9 + vz * k); m.rotation.y = k * 12; }).then(() => d.remove(m)); }
      burbujaEn(H, '😅', 1.8);
    });
    pista(null);
    await leer(6);
  };
  // 7 · palabras que dolieron (lluvia que se arregla)
  CAP[7] = async (d) => {
    const parque = P.piso(2.95, P.canvasTex(128, 128, (g) => { g.fillStyle = '#5a7a6a'; g.fillRect(0, 0, 128, 128); }));
    d.add(parque);
    const banco = new THREE.Group(); banco.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(1.8, .08, .5), P.M('#8a5a32')), 0, .5, 0)); [-.8, .8].forEach(x => banco.add(enPos(new THREE.Mesh(new THREE.BoxGeometry(.08, .5, .45), P.M('#3a3a3a')), x, .25, 0))); banco.position.set(0, .23, -.6); d.add(banco);
    await Promise.all([entra(H, d, -.7, .5, .2), entra(T, d, .9, .6, -.6)]);
    T.userData.triste = 1; burbujaEn(T, '😔', 2.5);
    const nube = P.nubeLluvia(); nube.position.set(.9, 3.2, .5); d.add(nube);
    hemi.intensity = .45;
    const lluvia = ctx.agregar((dt) => nube.userData.gotas.forEach(g => { g.position.y -= dt * 3; if (g.position.y < -2.4) g.position.y = -.3; }));
    const cel = P.celular('LIVE'); cel.position.set(-.3, 1.2, .9); cel.scale.setScalar(1.2); d.add(cel); tocable(cel, .45);
    burbujaEn(H, '😟', 2);
    pista('📱 Toca el celular: no hay nada que esconder');
    await tocar([cel], async () => {
      sonar.brillo();
      const desde = cel.position.clone(), hasta = T.position.clone().add(new THREE.Vector3(-.3, 1.1, .3));
      await anim(.9, k => { cel.position.lerpVectors(desde, hasta, k); cel.rotation.y = Math.sin(k * Math.PI) * .5; });
      // corazones del live
      for (let i = 0; i < 10; i++) setTimeout(() => { const c = spriteEmoji(['❤️', '💛', '💖'][i % 3], .35); c.position.copy(cel.position); d.add(c); const x0 = c.position.x; anim(1.6, k => { c.position.y = cel.position.y + k * 2; c.position.x = x0 + Math.sin(k * 6 + i) * .2; c.material.opacity = 1 - k; }).then(() => d.remove(c)); }, i * 120);
      await anim(1.4, k => { nube.scale.setScalar(Math.max(.001, 1 - k)); nube.position.y = 3.2 + k; });
      lluvia(); d.remove(nube); hemi.intensity = .8;
      T.userData.triste = 0; burbujaEn(T, '😊', 1.8);
      const arco = P.arcoiris(); arco.position.set(0, .3, -2.2); arco.scale.setScalar(.001); d.add(arco);
      await anim(1.2, k => arco.scale.setScalar(Math.max(.001, k * 1.3)), ease.outBack);
    });
    pista(null);
    await leer(7);
  };
  // 8 · panetón en la silla del súper
  CAP[8] = async (d) => {
    d.add(P.piso(2.95, P.texBaldosa('#f3f1ec', '#dcd8d0', 10)));
    const e1 = P.estante(['#ff4d4d', '#ffd23a', '#4da6ff', '#6ad46a', '#ff9a3d']); e1.position.set(0, .23, -1.8); d.add(e1);
    const s1 = P.silla('#ff7a3a'), s2 = P.silla('#ff7a3a'); s1.position.set(-.5, .23, .2); s2.position.set(.5, .23, .2); d.add(s1, s2);
    await Promise.all([entra(H, d, -.5, .2, .15), entra(T, d, .5, .2, -.15)]);
    H.userData.sentado = 1; T.userData.sentado = 1; H.position.y = T.position.y = .5;
    await entra(guardia, d, 2, -.6, -.8);
    const pan = P.paneton(); pan.position.set(0, .8, .9); pan.scale.setScalar(1.3); d.add(pan); tocable(pan, .45, .2);
    const j1 = P.jugo('#ffb000'), j2 = P.jugo('#d6304a'); j1.position.set(-.45, .8, 1); j2.position.set(.45, .8, 1); d.add(j1, j2); [j1, j2].forEach(j => tocable(j, .3, .15));
    burbujaEn(H, '😳', 2);
    pista('🥐 Toca el panetón y los jugos');
    await tocar([pan, j1, j2], async (o, i) => {
      sonar.pop();
      await anim(.5, k => { o.position.y = .8 + Math.sin(k * Math.PI) * .4; o.rotation.y = k * Math.PI * 2; });
      (i % 2 ? T : H).userData.comer = true; burbujaEn(i % 2 ? T : H, i === 0 ? '😋' : '🧃', 1.2);
      await esperar(prueba ? 150 : 700); H.userData.comer = T.userData.comer = false;
      if (i === 1) { guardia.userData.saludo = 1; burbujaEn(guardia, '👍', 1.6); burbujaEn(H, '😅', 1.4); }
    });
    pista(null);
    await leer(8);
  };
  // 9 · el uber equivocado (de noche)
  CAP[9] = async (d) => {
    hemi.intensity = .35; sol.intensity = .3;
    d.add(P.piso(2.95, P.texAsfalto()));
    const poste = P.poste(); poste.position.set(-1.8, .23, -1); d.add(poste); const luzP = new THREE.PointLight('#ffd88a', 6, 6, 1.6); luzP.position.set(-1.3, 2.4, -1); d.add(luzP);
    await Promise.all([entra(H, d, -.3, .3, .2), entra(T, d, .9, .2, -.3)]);
    const uber = P.autoSimple('#f3f3f3', 'UBER'); uber.position.set(-4, .23, 1.5); uber.rotation.y = Math.PI / 2; uber.scale.setScalar(.7); d.add(uber);
    await anim(1.5, k => { uber.position.x = -4 + k * 3.6; }, ease.out);
    burbujaEn(H, '😱', 1.6);
    await caminar(H, -.4, 1.4, 1.6); H.visible = false;
    await anim(1.6, k => { uber.position.x = -.4 + k * 4.5; }, ease.in);
    const cel = P.celular('0%'); cel.position.set(0, 1.7, 1.6); cel.scale.setScalar(1.1); d.add(cel); tocable(cel, .5);
    burbujaEn(T, '🪫', 2.5);
    const hora = P.cartel('23:40', { w: .9, h: .35, fondo: '#111', color: '#7cff6b', fuente: '700 120px monospace' }); hora.position.set(-1.1, 2, -.4); d.add(hora);
    pista('📱 Toca el celular… y espera su mensaje');
    await tocar([cel], async () => {
      for (const hh of ['00:30', '01:20', '02:10', '02:47']) { await esperar(prueba ? 120 : 550); d.remove(hora.userData.viejo || new THREE.Object3D()); const nueva = P.cartel(hh, { w: .9, h: .35, fondo: '#111', color: '#7cff6b', fuente: '700 120px monospace' }); nueva.position.copy(hora.position); d.add(nueva); hora.visible = false; hora.userData.viejo = nueva; sonar.click ? sonar.click() : sonar.pop(); }
      const msg = P.cartel('🏠 Ya llegué a casa', { w: 1.8, h: .4, fondo: '#25d366', color: '#ffffff' }); msg.position.set(0, 2.2, .6); msg.scale.setScalar(.001); d.add(msg);
      sonar.campana(); await anim(.6, k => msg.scale.setScalar(Math.max(.001, k)), ease.outBack);
      confeti(ctx, d.localToWorld(new THREE.Vector3(0, 2.4, .6)), ['#25d366', '#ffffff', '#ffd36b'], 90, 3);
    });
    pista(null);
    await leer(9);
    hemi.intensity = .8; sol.intensity = 1.2;
  };
  // 10 · la terminal
  CAP[10] = async (d) => {
    d.add(P.piso(2.95, P.texBaldosa('#d8d4cc', '#c8c4bc', 6)));
    const term = P.terminal(); term.position.set(0, .23, -1); term.scale.setScalar(.85); d.add(term);
    await Promise.all([entra(H, d, -1.9, 1.2, .3), entra(T, d, -1.2, 1.5, .2)]);
    await entra(guardia, d, 2.3, .4, -.5);
    const doc = spriteEmoji('📄❓', .6); doc.position.set(-1.2, 2.9, 1.5); d.add(doc); burbujaEn(T, '😅', 1.6);
    const puertas = term.userData.puertas; puertas.forEach(p => tocable(p, .5, .6));
    pista('🚪 ¿Por cuál puerta entramos? Toca una');
    let correcta = false;
    while (!correcta) {
      const libres = puertas.filter(x => !x.userData.probada);
      const p = prueba ? libres[0] : await elegir(libres);
      p.userData.probada = true;
      const i = puertas.indexOf(p);
      const destino = p.getWorldPosition(new THREE.Vector3()); const local = d.worldToLocal(destino.clone());
      await Promise.all([caminar(H, local.x - .2, local.z + .7, 2), caminar(T, local.x + .3, local.z + .8, 2)]);
      if (i < 2) {
        sonar.error ? sonar.error() : sonar.pop();
        await caminar(guardia, local.x, local.z + .3, 2.2); guardia.userData.saludo = 1.4; burbujaEn(guardia, '🚫', 1.4); burbujaEn(H, '😬', 1.4);
        pista('😂 ¡Prohibido! Prueba otra puerta');
      } else { correcta = true; sonar.acierto(); burbujaEn(T, '🎉', 1.4); burbujaEn(H, '😮‍💨', 1.4); }
    }
    pista(null);
    await leer(10);
  };
  // 11 · perdidos cantando en el Spin, la "casi playa" y la llamada
  CAP[11] = async (d) => {
    hemi.intensity = .4; sol.intensity = .25;
    const ruta = P.carretera(6); ruta.position.set(0, .235, 0); d.add(ruta);
    for (let i = 0; i < 4; i++) { const p = P.poste(); p.position.set(i % 2 ? 1.4 : -1.4, .23, -2.2 + i * 1.4); p.rotation.y = i % 2 ? Math.PI : 0; p.scale.setScalar(.7); d.add(p); }
    const auto = P.spin(); auto.scale.setScalar(.62); auto.position.set(0, .23, 1.6); auto.rotation.y = Math.PI; auto.userData.luzF.intensity = 25; d.add(auto);
    // los dos se ven por la ventana
    const cH = personaje(ctx, null, { piel: '#e9bc98', pelo: '#1a1210', ropa: '#5a6478', lentes: true, ancha: true });
    const cT = personaje(ctx, null, { piel: '#f3cdb0', pelo: '#3a2014', ropa: '#ff7aa2', largo: true });
    [[cH, -.35], [cT, .35]].forEach(([c, x]) => { c.scale.setScalar(.9); c.position.set(x, .25, -.2); c.rotation.y = Math.PI; auto.add(c); });
    cT.userData.cantar = 1;
    const notas = [];
    const ARCO = [[-1.9, 2.1, 1.1], [-1, 2.6, 1.5], [0, 2.85, 1.7], [1, 2.6, 1.5], [1.9, 2.1, 1.1]];
    for (let i = 0; i < 5; i++) { const n = P.notaMusical(['#ffd36b', '#ff7aa2', '#7ce0ff', '#b48cff', '#7cff6b'][i]); n.position.set(...ARCO[i]); n.scale.setScalar(1.6); d.add(n); tocable(n, .35, .2); notas.push(n); }
    const tickN = ctx.agregar((dt, t) => { notas.forEach((n, i) => { n.position.y += Math.sin(t * 2 + i) * .003; n.rotation.y = Math.sin(t + i) * .5; }); ruta.material.map.offset.y -= dt * .6; });
    pista('🎵 Toca las notas para cantar juntos');
    await tocar(notas, async (n, i) => {
      sonar.brillo(); await anim(.4, k => n.scale.setScalar(Math.max(.001, 1.6 * (1 - k)))); d.remove(n);
      if (i === 2) { cH.userData.cantar = 1; cH.userData.decir('🐉', 2.2); }
      if (i === 1) cT.userData.decir('😠🎤', 1.6);
    });
    tickN();
    // la "casi playa" a oscuras
    const mar = new THREE.Mesh(new THREE.CircleGeometry(2.9, 48, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: '#0a1a3a', roughness: .2, metalness: .3 }));
    mar.rotation.x = -Math.PI / 2; mar.position.y = .24; mar.scale.setScalar(.001); d.add(mar);
    const luna = new THREE.Mesh(new THREE.SphereGeometry(.35, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff6d6' })); luna.position.set(1.6, 3.4, -2.5); d.add(luna); const hl = ctx.halo('#fff2c0', 2.5, .5); hl.position.copy(luna.position); d.add(hl);
    await anim(1.2, k => { mar.scale.setScalar(Math.max(.001, k)); auto.position.z = 1.6 - k * 1.1; });
    const llamada = P.pantallaLlamada(datos.nombres.mamaThais, '👩'); llamada.position.set(1.7, 1.7, 1); llamada.rotation.y = -.4; llamada.scale.setScalar(.001); d.add(llamada); tocable(llamada, .6);
    await anim(.5, k => llamada.scale.setScalar(Math.max(.001, k * 1.1)), ease.outBack);
    pista('📞 Toca la llamada para saludar a su mamá');
    await tocar([llamada], async () => { sonar.campana(); cH.userData.decir('👋😳', 2); await anim(.6, k => { llamada.rotation.z = Math.sin(k * Math.PI * 4) * .1; }); cT.userData.decir('😂', 1.8); });
    pista(null);
    await leer(11);
    hemi.intensity = .8; sol.intensity = 1.2;
  };

  // ---------- recorrido por el mapa ----------
  miniSpin.visible = true;
  for (let li = 0; li < LUGARES.length; li++) {
    const lugar = LUGARES[li];
    const pin = pines[li];
    // volver a ver el mapa y tocar el siguiente lugar
    await volar(ctx, vistaMapa(), new THREE.Vector3(0, 0, .5), 1.4);
    pin.userData.brilla = true;
    pista(`📍 Toca «${lugar.n}» en el mapa`);
    await elegir([pin]);
    pista(null);
    await manejarA(li);
    let prev = null;
    for (const c of lugar.cap) {
      if (!diorama) await abrirDiorama(lugar, () => {});
      prev = await CAP[c](diorama, prev);
    }
    await cerrarDiorama(lugar);
  }

  // ---------- final ----------
  pista(null);
  await volar(ctx, vistaMapa(), new THREE.Vector3(0, 0, .5), 1.6);
  // todos los lugares brillan unidos
  pines.forEach((p, i) => setTimeout(() => { ctx.fuegos.explotar(p.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1.2, 0)), ['#ff6b8a', '#ffd36b', '#7ce0ff'][i % 3], 120, 3); sonar.pop(); }, i * 220));
  await esperar(2200);
  // los dos aparecen juntos en el centro del mapa
  libro.add(H, T);
  H.scale.setScalar(1.6); T.scale.setScalar(1.6); H.userData.escalaBase = 1.6; T.userData.escalaBase = 1.6;
  await Promise.all([aparecer(H, -.7, Y, 1.4, .3), aparecer(T, .7, Y, 1.4, -.3)]);
  H.userData.saludo = 2; T.userData.saludo = 2;
  await volar(ctx, new THREE.Vector3(0, vertical() ? 14 : 10, vertical() ? 22 : 16), new THREE.Vector3(0, 3.5, 0), 2);
  await finalNombre(ctx, ui, carta, { gif: null, crearUrl: 'https://akinori796.com.br/cartas/', repetir: () => location.reload(), prueba }, { forma: 'corazon', centro: new THREE.Vector3(0, 5, 0), dist: vertical() ? 24 : 17, colores: ['#ff6b8a', '#ffd36b', '#ffffff', '#ff9ec4'] });
}

// ---------- el mapa de São Paulo pintado a mano ----------
function dibujarMapa(aColor, datos) {
  const W = 2048, Hh = 1484;
  return P.canvasTex(W, Hh, (g) => {
    const C = (c, gris) => aColor ? c : gris;
    g.fillStyle = C('#f3e6c8', '#d8d8d8'); g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${aColor ? '120,90,40' : '80,80,80'},${Math.random() * .05})`; g.fillRect(Math.random() * W, Math.random() * Hh, 2, 2); }
    const X = x => (x / 17.2 + .5) * W, Z = z => (z / 11.6 + .5) * Hh;
    // ríos (Tietê arriba, Pinheiros a la izquierda) y la represa abajo
    g.strokeStyle = C('#6cb4e0', '#a8a8a8'); g.lineCap = 'round';
    g.lineWidth = 34; g.beginPath(); g.moveTo(0, Z(-5.0)); g.bezierCurveTo(W * .3, Z(-5.3), W * .6, Z(-4.6), W, Z(-5.1)); g.stroke();
    g.lineWidth = 26; g.beginPath(); g.moveTo(X(-7.8), Z(-5)); g.bezierCurveTo(X(-7), Z(-1), X(-8), Z(2), X(-7.4), Z(5.8)); g.stroke();
    g.fillStyle = C('#4a8ac8', '#9a9a9a'); g.beginPath(); g.ellipse(X(6.8), Z(4.6), 280, 170, -.2, 0, Math.PI * 2); g.fill();
    // parque Ibirapuera con su lago
    g.fillStyle = C('#9fd08a', '#c0c0c0'); g.beginPath(); g.ellipse(X(1.2), Z(4.0), 210, 140, .1, 0, Math.PI * 2); g.fill();
    g.fillStyle = C('#6cb4e0', '#a8a8a8'); g.beginPath(); g.ellipse(X(1.4), Z(4.1), 70, 34, .5, 0, Math.PI * 2); g.fill();
    // calles
    g.strokeStyle = C('rgba(255,255,255,.9)', 'rgba(255,255,255,.7)'); g.lineWidth = 10;
    for (let i = -8; i <= 8; i += 1.4) { g.beginPath(); g.moveTo(X(i), 0); g.lineTo(X(i + .6), Hh); g.stroke(); }
    for (let j = -5.5; j <= 5.5; j += 1.3) { g.beginPath(); g.moveTo(0, Z(j)); g.lineTo(W, Z(j + .3)); g.stroke(); }
    // Avenida Paulista
    g.strokeStyle = C('#ffcf6b', '#bdbdbd'); g.lineWidth = 22; g.beginPath(); g.moveTo(X(0), Z(-2.2 + .75)); g.lineTo(X(8.2), Z(-2.2 - 1.3)); g.stroke();
    g.fillStyle = C('#7a2440', '#555'); g.font = 'italic 34px Georgia, serif';
    g.save(); g.translate(X(3.6), Z(-2.8)); g.rotate(-.13); g.fillText('Av. Paulista', 0, 0); g.restore();
    g.fillText('Parque Ibirapuera', X(-.3), Z(5.3));
    g.fillText('Rio Tietê', X(-3), Z(-5.3));
    g.fillText('Liberdade', X(1.2), Z(.2));
    // rosa de los vientos y título
    g.save(); g.translate(X(-7.2), Z(4.6)); g.strokeStyle = C('#7a2440', '#555'); g.lineWidth = 3;
    for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, i % 2 ? -40 : -70); g.stroke(); }
    g.font = 'bold 30px Georgia, serif'; g.fillStyle = C('#7a2440', '#555'); g.textAlign = 'center'; g.fillText('N', 0, -80); g.restore();
    g.textAlign = 'center'; g.fillStyle = C('#7a2440', '#444');
    g.font = '96px "Great Vibes", Georgia, serif'; g.fillText('São Paulo', X(-4.3), Z(-4.2));
    g.font = 'italic 32px Georgia, serif'; g.fillText(datos.titulo, X(-4.3), Z(-3.6));
    // borde
    g.strokeStyle = C('#b08a4a', '#999'); g.lineWidth = 14; g.strokeRect(20, 20, W - 40, Hh - 40);
    // pliegue del centro
    const gr = g.createLinearGradient(W / 2 - 40, 0, W / 2 + 40, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(60,30,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(W / 2 - 40, 0, 80, Hh);
  });
}

iniciar().catch(err => {
  console.error(err);
  const p = document.querySelector('#carga p');
  if (p) p.textContent = 'Ups… algo falló. Recarga la página.';
});
