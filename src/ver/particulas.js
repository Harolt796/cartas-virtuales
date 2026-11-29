// Partículas en la GPU: nube que cambia de forma (corazón, nombre, esfera…)
import * as THREE from 'three';
import { anim, ease, texturaBrillo, rand } from './util.js';

const vertex = /* glsl */`
  attribute vec3 aDesde;
  attribute vec3 aHacia;
  attribute float aAzar;
  attribute vec3 aColor;
  uniform float uMezcla;
  uniform float uTiempo;
  uniform float uTam;
  uniform float uRuido;
  uniform float uPixel;
  varying vec3 vColor;
  varying float vBrillo;
  void main() {
    float retraso = aAzar * 0.35;
    float m = clamp((uMezcla - retraso) / (1.0 - 0.35), 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 p = mix(aDesde, aHacia, m);
    // remolino durante el viaje
    float viaje = sin(m * 3.14159);
    p.x += sin(uTiempo * 1.3 + aAzar * 40.0) * viaje * 0.8;
    p.y += cos(uTiempo * 1.1 + aAzar * 30.0) * viaje * 0.8;
    p += vec3(sin(uTiempo + aAzar * 50.0), cos(uTiempo * .9 + aAzar * 70.0), sin(uTiempo * 1.1 + aAzar * 20.0)) * uRuido;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float parpadeo = 0.75 + 0.25 * sin(uTiempo * 3.0 + aAzar * 60.0);
    gl_PointSize = max(1.5, uTam * uPixel * (0.6 + aAzar * 0.8) * parpadeo * (150.0 / -mv.z));
    vColor = aColor;
    vBrillo = parpadeo;
  }
`;
const fragment = /* glsl */`
  uniform sampler2D uMapa;
  uniform float uOpacidad;
  varying vec3 vColor;
  varying float vBrillo;
  void main() {
    vec4 t = texture2D(uMapa, gl_PointCoord);
    gl_FragColor = vec4(vColor * (0.45 + vBrillo * 0.3), t.a * uOpacidad * 0.8);
  }
`;

let mapa = null;

export class NubeParticulas {
  constructor(n, colores, { tam = 1.2, pixel = 1 } = {}) {
    this.n = n;
    if (!mapa) mapa = texturaBrillo();
    const geo = new THREE.BufferGeometry();
    this.desde = new Float32Array(n * 3);
    this.hacia = new Float32Array(n * 3);
    const azar = new Float32Array(n);
    const col = new Float32Array(n * 3);
    const cs = colores.map(c => new THREE.Color(c));
    for (let i = 0; i < n; i++) {
      azar[i] = Math.random();
      const c = cs[i % cs.length].clone().offsetHSL(rand(-.03, .03), 0, rand(-.08, .12));
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(this.hacia, 3));
    geo.setAttribute('aDesde', new THREE.BufferAttribute(this.desde, 3));
    geo.setAttribute('aHacia', new THREE.BufferAttribute(this.hacia, 3));
    geo.setAttribute('aAzar', new THREE.BufferAttribute(azar, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.mat = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment,
      uniforms: {
        uMezcla: { value: 1 }, uTiempo: { value: 0 }, uTam: { value: tam }, uRuido: { value: 0.02 },
        uPixel: { value: pixel }, uMapa: { value: mapa }, uOpacidad: { value: 1 }
      },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    this.geo = geo;
    this.obj = new THREE.Points(geo, this.mat);
    this.obj.frustumCulled = false;
  }
  // posición actual (aproximada al final del último cambio)
  fijar(puntos) {
    this.desde.set(puntos); this.hacia.set(puntos);
    this.geo.attributes.aDesde.needsUpdate = this.geo.attributes.aHacia.needsUpdate = true;
    this.mat.uniforms.uMezcla.value = 1;
  }
  async formar(puntos, dur = 3, curva = ease.lineal) {
    // lo que está ahora pasa a ser el origen
    const m = this.mat.uniforms.uMezcla.value;
    if (m >= 1) this.desde.set(this.hacia);
    else for (let i = 0; i < this.desde.length; i++) this.desde[i] = this.desde[i] + (this.hacia[i] - this.desde[i]) * m;
    this.hacia.set(puntos);
    this.geo.attributes.aDesde.needsUpdate = this.geo.attributes.aHacia.needsUpdate = true;
    await anim(dur, t => { this.mat.uniforms.uMezcla.value = t; }, curva);
  }
  tick(t) { this.mat.uniforms.uTiempo.value = t; }
  dispose() { this.geo.dispose(); this.mat.dispose(); }
}

// ---------- fuegos artificiales ----------
export class Fuegos {
  constructor(escena, max = 4000) {
    this.max = max;
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.vida = new Float32Array(max);
    this.col = new Float32Array(max * 3);
    this.i = 0;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    if (!mapa) mapa = texturaBrillo();
    this.mat = new THREE.PointsMaterial({ size: 0.38, opacity: .85, map: mapa, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.obj = new THREE.Points(geo, this.mat);
    this.obj.frustumCulled = false;
    this.geo = geo;
    for (let k = 0; k < max; k++) this.pos[k * 3 + 1] = -9999;
    escena.add(this.obj);
  }
  explotar(centro, color, cant = 260, fuerza = 9) {
    const c = new THREE.Color(color);
    for (let k = 0; k < cant; k++) {
      const i = this.i; this.i = (this.i + 1) % this.max;
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const f = fuerza * rand(.55, 1);
      this.pos.set([centro.x, centro.y, centro.z], i * 3);
      this.vel.set([s * Math.cos(th) * f, u * f, s * Math.sin(th) * f], i * 3);
      this.vida[i] = rand(1.2, 2.2);
      const cc = c.clone().offsetHSL(rand(-.05, .05), 0, rand(0, .2));
      this.col.set([cc.r, cc.g, cc.b], i * 3);
    }
  }
  tick(dt) {
    for (let i = 0; i < this.max; i++) {
      if (this.vida[i] <= 0) continue;
      this.vida[i] -= dt;
      const k = i * 3;
      this.vel[k] *= .975; this.vel[k + 1] = this.vel[k + 1] * .975 - 4.5 * dt; this.vel[k + 2] *= .975;
      this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
      if (this.vida[i] < .6) { this.col[k] *= .94; this.col[k + 1] *= .94; this.col[k + 2] *= .94; }
      if (this.vida[i] <= 0) this.pos[k + 1] = -9999;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
  }
}

// ---------- cielo de estrellas (titilan con shader) ----------
export function crearEstrellas(n, radio, colores = ['#ffffff', '#ffe9c4', '#c4d8ff']) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), azar = new Float32Array(n), col = new Float32Array(n * 3);
  const cs = colores.map(c => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const r = radio * rand(.6, 1);
    pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3);
    azar[i] = Math.random();
    const c = cs[i % cs.length]; col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aAzar', new THREE.BufferAttribute(azar, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  if (!mapa) mapa = texturaBrillo();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTiempo: { value: 0 }, uMapa: { value: mapa }, uPixel: { value: 1 } },
    vertexShader: `attribute float aAzar; attribute vec3 aColor; uniform float uTiempo; uniform float uPixel; varying vec3 vC; varying float vA;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
      float tw = 0.55+0.45*sin(uTiempo*(1.0+aAzar*2.5)+aAzar*80.0);
      gl_PointSize = (1.2+aAzar*aAzar*3.8)*uPixel*tw; vC=aColor; vA=tw; }`,
    fragmentShader: `uniform sampler2D uMapa; varying vec3 vC; varying float vA;
      void main(){ vec4 t=texture2D(uMapa,gl_PointCoord); gl_FragColor=vec4(vC, t.a*(0.35+vA*0.65)); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  obj.userData.tick = (t) => { mat.uniforms.uTiempo.value = t; };
  return obj;
}
