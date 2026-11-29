// Cinemática de apertura: el sobre llega volando, se rompe el sello y sale la carta
import * as THREE from 'three';
import { anim, tween, ease, esperar, rand, texturaBrillo, texturaNebulosa, partirTexto, ajustarFuente } from './util.js';
import { crearEstrellas, Fuegos } from './particulas.js';
import { sonar } from './sonido.js';

const W = 6, H = 4;

function papel(w, h, base = '#f6ead6', borde = null) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, base); gr.addColorStop(1, '#e9d6b6');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // fibras y motas del papel
  for (let i = 0; i < w * h / 90; i++) {
    g.fillStyle = `rgba(${Math.random() < .5 ? '120,90,50' : '255,255,255'},${rand(.02, .07)})`;
    g.fillRect(Math.random() * w, Math.random() * h, rand(1, 3), rand(1, 2));
  }
  if (borde) {
    g.strokeStyle = borde; g.lineWidth = w * .006;
    g.strokeRect(w * .03, h * .045, w * .94, h * .91);
  }
  return { c, g };
}
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

async function cargarFuente() {
  try {
    await Promise.race([document.fonts.load('80px "Great Vibes"'), esperar(1800)]);
  } catch (e) { /* sin fuente: usa la de respaldo */ }
}
function ln0(g) { return 74; }
const MANUSCRITA = '"Great Vibes", "Segoe Script", "Brush Script MT", cursive';

export async function abrirSobre(motor, ui, carta) {
  await cargarFuente();
  const tema = carta.tema;
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#07040f');
  escena.fog = new THREE.FogExp2('#07040f', 0.012);
  const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 500);
  const encuadre = () => {
    const ancho = W * 1.35;
    const alto = H * 2.3;
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    return Math.max(ancho / (2 * t * cam.aspect), alto / (2 * t), 9);
  };
  cam.position.set(0, 0, encuadre());
  motor.usarEscena(escena, cam);
  motor.brillo(.28, .45, .85);
  motor.renderer.toneMappingExposure = .95;

  // ---------- ambiente ----------
  const estrellas = crearEstrellas(Math.round(2500 * motor.q.mult), 180);
  estrellas.material.uniforms.uPixel.value = motor.renderer.getPixelRatio();
  escena.add(estrellas);
  const nebs = [];
  [[tema.c, -30, 12, -90], [tema.a, 35, -10, -110], ['#3a2cff', 0, 25, -130]].forEach(([col, x, y, z]) => {
    const c = new THREE.Color(col);
    const m = new THREE.SpriteMaterial({ map: texturaNebulosa(`rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},ALPHA)`), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 });
    const s = new THREE.Sprite(m); s.position.set(x, y, z); s.scale.setScalar(120);
    escena.add(s); nebs.push(s);
  });
  escena.add(new THREE.HemisphereLight('#fff1dc', '#2a1840', .55));
  const sol = new THREE.DirectionalLight('#fff2df', 1.15);
  sol.position.set(-4, 6, 10); escena.add(sol);
  const luzSello = new THREE.PointLight(tema.a, 0, 8, 2);
  escena.add(luzSello);

  // ---------- el sobre ----------
  const sobre = new THREE.Group();
  escena.add(sobre);
  const cuerpo = new THREE.Group(); // todo menos la carta
  sobre.add(cuerpo);

  // fondo
  const pFondo = papel(1024, 683, '#efe0c6');
  const matPapel = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: .92, side: THREE.DoubleSide });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(W, H), matPapel(tex(pFondo.c)));
  cuerpo.add(fondo);

  // carta (adentro)
  const pc = papel(1024, 700, '#fffaf0', tema.b);
  const g = pc.g;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = tema.a;
  const titulo = carta.para ? `${ui.T('Para')} ${carta.para}` : ui.T('Una carta para ti');
  ajustarFuente(g, titulo, 900, 120, MANUSCRITA);
  g.fillText(titulo, 512, 260);
  g.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.fillText(tema.emoji, 512, 400);
  if (carta.de) { g.fillStyle = '#6b4f2a'; const de = `${ui.T('De')}: ${carta.de}`; ajustarFuente(g, de, 880, 70, MANUSCRITA); g.fillText(de, 512, 520); }
  const carta3d = new THREE.Mesh(new THREE.PlaneGeometry(W * .9, H * .9), new THREE.MeshStandardMaterial({ map: tex(pc.c), roughness: .85, side: THREE.DoubleSide }));
  carta3d.position.z = 0.02;
  sobre.add(carta3d);

  // bolsillo (frente con forma de V arriba)
  const forma = new THREE.Shape();
  forma.moveTo(-W / 2, -H / 2); forma.lineTo(W / 2, -H / 2); forma.lineTo(W / 2, H / 2);
  forma.lineTo(0, H * 0.04); forma.lineTo(-W / 2, H / 2); forma.lineTo(-W / 2, -H / 2);
  const geoBolsillo = new THREE.ShapeGeometry(forma);
  const uv = geoBolsillo.attributes.uv, ps = geoBolsillo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + W / 2) / W, (ps.getY(i) + H / 2) / H);
  const pb = papel(1024, 683, '#f6ead6');
  pb.g.strokeStyle = 'rgba(120,90,50,.18)'; pb.g.lineWidth = 3;
  pb.g.beginPath(); pb.g.moveTo(0, 683); pb.g.lineTo(512, 400); pb.g.lineTo(1024, 683); pb.g.stroke();
  pb.g.textAlign = 'center'; pb.g.fillStyle = '#7a1d2f';
  pb.g.font = `${ln0(pb.g)}px ${MANUSCRITA}`;
  const nombre = carta.para ? `${ui.T('Para')} ${carta.para}` : ui.T('Una carta para ti');
  const ln = partirTexto(pb.g, nombre, 760);
  ln.slice(0, 2).forEach((l, i) => pb.g.fillText(l, 512, 625 + i * 62 - (ln.length > 1 ? 50 : 0)));
  const bolsillo = new THREE.Mesh(geoBolsillo, matPapel(tex(pb.c)));
  bolsillo.position.z = 0.04;
  cuerpo.add(bolsillo);

  // solapa (bisagra arriba)
  const bisagra = new THREE.Group();
  bisagra.position.set(0, H / 2, 0.06);
  cuerpo.add(bisagra);
  const fSolapa = new THREE.Shape();
  fSolapa.moveTo(-W / 2, 0); fSolapa.lineTo(W / 2, 0); fSolapa.lineTo(0, -H * 0.52); fSolapa.lineTo(-W / 2, 0);
  const geoSolapa = new THREE.ShapeGeometry(fSolapa);
  const uv2 = geoSolapa.attributes.uv, ps2 = geoSolapa.attributes.position;
  for (let i = 0; i < uv2.count; i++) uv2.setXY(i, (ps2.getX(i) + W / 2) / W, (ps2.getY(i) + H) / H);
  const solapa = new THREE.Mesh(geoSolapa, matPapel(tex(papel(1024, 683, '#f1e2c8').c)));
  bisagra.add(solapa);

  // sello de cera
  const sello = new THREE.Group();
  sello.position.set(0, -H * 0.52, 0.06);
  bisagra.add(sello);
  const cera = new THREE.MeshStandardMaterial({ color: tema.a, roughness: .38, metalness: .08, emissive: tema.a, emissiveIntensity: .12 });
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(.62, .66, .14, 48), cera);
  disco.rotation.x = Math.PI / 2;
  sello.add(disco);
  // borde ondulado de la cera
  const borde = new THREE.Mesh(new THREE.TorusGeometry(.64, .07, 10, 48), cera);
  const pb2 = borde.geometry.attributes.position;
  for (let i = 0; i < pb2.count; i++) {
    const x = pb2.getX(i), y = pb2.getY(i), a = Math.atan2(y, x);
    const k = 1 + Math.sin(a * 9) * .035 + Math.sin(a * 4 + 1) * .02;
    pb2.setXY(i, x * k, y * k);
  }
  borde.geometry.computeVertexNormals();
  borde.position.z = .04;
  sello.add(borde);
  const ci = document.createElement('canvas'); ci.width = ci.height = 256;
  const gi = ci.getContext('2d');
  gi.fillStyle = tema.a; gi.fillRect(0, 0, 256, 256);
  gi.strokeStyle = 'rgba(0,0,0,.28)'; gi.lineWidth = 8; gi.beginPath(); gi.arc(128, 128, 104, 0, Math.PI * 2); gi.stroke();
  gi.strokeStyle = 'rgba(255,255,255,.25)'; gi.lineWidth = 3; gi.beginPath(); gi.arc(128, 128, 92, 0, Math.PI * 2); gi.stroke();
  gi.textAlign = 'center'; gi.textBaseline = 'middle';
  const inicial = (carta.de || carta.para || '♥').trim().charAt(0).toUpperCase() || '♥';
  gi.font = `150px ${MANUSCRITA}`;
  gi.fillStyle = 'rgba(0,0,0,.35)'; gi.fillText(inicial, 132, 140);
  gi.fillStyle = 'rgba(255,240,220,.55)'; gi.fillText(inicial, 126, 134);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(.6, 48), new THREE.MeshStandardMaterial({ map: tex(ci), roughness: .35 }));
  cara.position.z = .075;
  sello.add(cara);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBrillo(), color: tema.a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.setScalar(3.4); halo.position.z = .1;
  sello.add(halo);

  // brillitos
  const fuegos = new Fuegos(escena, 3000);
  fuegos.mat.size = .18;

  // ---------- animación ----------
  let flotar = 0, inclX = 0, inclY = 0, obj = { x: 0, y: 0 };
  const onMove = e => { obj.x = (e.clientX / innerWidth - .5); obj.y = (e.clientY / innerHeight - .5); };
  addEventListener('pointermove', onMove);
  let estela = true;
  const quitar = motor.agregar((dt, t) => {
    estrellas.userData.tick(t);
    estrellas.rotation.y += dt * .01;
    nebs.forEach((n, i) => { n.material.rotation += dt * .02 * (i % 2 ? 1 : -1); });
    fuegos.tick(dt);
    inclX += (obj.y * .25 - inclX) * .05; inclY += (obj.x * .35 - inclY) * .05;
    if (flotar) {
      sobre.position.y = Math.sin(t * 1.4) * .12 * flotar;
      sobre.rotation.x = inclX * flotar;
      sobre.rotation.y = inclY * flotar;
      sobre.rotation.z = Math.sin(t * .9) * .03 * flotar;
      halo.material.opacity = (.35 + Math.sin(t * 3) * .2) * flotar;
    }
    if (estela) {
      const p = new THREE.Vector3(); sello.getWorldPosition(p);
      fuegos.explotar(p, Math.random() < .5 ? tema.b : '#ffffff', 3, .8);
    }
    const p = new THREE.Vector3(); sello.getWorldPosition(p);
    luzSello.position.set(p.x, p.y, p.z + 1.2);
    cam.lookAt(0, 0, 0);
  });
  const reEncuadre = () => { cam.position.z = encuadre(); };
  addEventListener('resize', reEncuadre);

  ui.progreso(1);
  await ui.ocultarCarga();

  // 1) llega volando girando
  sobre.position.set(-14, 9, -70);
  sobre.rotation.set(.6, -Math.PI * 5, .8);
  await anim(3.2, k => {
    sobre.position.set(-14 * (1 - k), 9 * (1 - k) + Math.sin(k * Math.PI) * 2, -70 * (1 - k));
    sobre.rotation.set(.6 * (1 - k), -Math.PI * 5 * (1 - k), .8 * (1 - k));
  }, ease.outQuint);
  estela = false;
  tween(luzSello, { intensity: 2.5 }, 1.2);
  flotar = 0;
  await anim(1, k => { flotar = k; });

  // 2) espera el toque
  ui.pista('💌 ' + ui.T('Toca el sello para abrir'));
  await new Promise(resolve => {
    motor.alTocar = () => resolve();
  });
  motor.alTocar = null;
  ui.pista(null);
  const musicaLista = carta._alAbrir && carta._alAbrir();
  sonar.romper();

  // 3) el sello salta y se rompe
  await anim(.25, k => sello.scale.setScalar(1 + k * .25), ease.out);
  const pSello = new THREE.Vector3(); sello.getWorldPosition(pSello);
  fuegos.mat.size = .3;
  fuegos.explotar(pSello, tema.a, 320, 6);
  fuegos.explotar(pSello, tema.b, 200, 4);
  tween(luzSello, { intensity: 8 }, .2).then(() => tween(luzSello, { intensity: 1 }, 1));
  const desdeS = sello.position.clone();
  anim(1.1, k => {
    sello.position.set(desdeS.x + k * 1.5, desdeS.y - k * 3 - k * k * 2, desdeS.z + k * 3);
    sello.rotation.set(k * 4, k * 6, k * 3);
    sello.scale.setScalar(1.25 * (1 - k));
  }, ease.in).then(() => { sello.visible = false; });
  await anim(.7, k => { flotar = 1 - k; sobre.rotation.set(sobre.rotation.x * (1 - k), sobre.rotation.y * (1 - k), sobre.rotation.z * (1 - k)); });

  // 4) se abre la solapa
  sonar.whoosh();
  await anim(1.1, k => {
    bisagra.rotation.x = k * Math.PI * .96;
    if (k > .5) bisagra.position.z = -0.01; // queda detrás de la carta
  }, ease.inOut);

  // 5) sale la carta
  await tween(carta3d.position, { y: H * .78 }, 1.3, ease.inOut);
  carta3d.position.z = .1;

  // 6) el sobre cae y la carta viene hacia la cámara
  anim(1.4, k => {
    cuerpo.position.y = -k * 9;
    cuerpo.rotation.z = k * .5;
    cuerpo.rotation.x = k * .6;
  }, ease.in);
  // se acerca solo hasta que la carta entra completa en la pantalla (celular, tablet o PC)
  const tt = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const dCarta = Math.max((W * .9) / (2 * tt * cam.aspect * .84), (H * .9) / (2 * tt * .62));
  const zFinal = cam.position.z - dCarta;
  const desde = carta3d.position.clone();
  await anim(1.8, k => {
    carta3d.position.set(desde.x, desde.y * (1 - k), desde.z + (zFinal - desde.z) * k);
    carta3d.rotation.y = Math.sin(k * Math.PI) * .25;
  }, ease.inOut);
  fuegos.explotar(new THREE.Vector3(0, 0, zFinal - 1), tema.b, 300, 5);
  // un momento para leer de quién y para quién es
  await anim(1.6, k => { carta3d.position.y = Math.sin(k * Math.PI) * .08; carta3d.rotation.x = Math.sin(k * Math.PI * 2) * .03; });

  // 7) destello y listo
  sonar.campana();
  const fin = ui.destello('#fff6e8', 700);
  await esperar(650);
  quitar();
  removeEventListener('pointermove', onMove);
  removeEventListener('resize', reEncuadre);
  motor.limpiar(escena);
  await fin;
  return musicaLista;
}
