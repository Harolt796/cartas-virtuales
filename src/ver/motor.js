// Motor: renderizador, brillo (bloom), bucle, cambio de escenas, toques
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Limpia píxeles inválidos (NaN / infinito). En algunas tarjetas gráficas reales un solo
// píxel así se esparce con el brillo (bloom) y deja toda la pantalla negra.
const Limpieza = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
      gl_FragColor = clamp(c, 0.0, 32.0);
    }`
};
import { actualizarTweens, detectarCalidad } from './util.js';

export class Motor {
  constructor(contenedor) {
    this.q = detectarCalidad();
    this.renderer = new THREE.WebGLRenderer({ antialias: this.q.nivel === 2, powerPreference: 'high-performance', alpha: false });
    this.renderer.setPixelRatio(this.q.dpr);
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = .95;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    contenedor.appendChild(this.renderer.domElement);
    this.canvas = this.renderer.domElement;
    this.canvas.style.touchAction = 'none';

    this.escena = new THREE.Scene();
    this.camara = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 2000);
    this.relojT = 0;
    this.actualizables = new Set();

    this.composer = new EffectComposer(this.renderer);
    this.pasoRender = new RenderPass(this.escena, this.camara);
    this.composer.addPass(this.pasoRender);
    this.composer.addPass(new ShaderPass(Limpieza));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.45, 0.45, 0.6);
    this.bloom.enabled = this.q.bloom;
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.composer.setPixelRatio(this.q.dpr);

    // toques (distingue toque de arrastre)
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.alTocar = null;
    this.alArrastrar = null;
    let ini = null;
    this.canvas.addEventListener('pointerdown', e => { ini = { x: e.clientX, y: e.clientY, t: performance.now(), ux: e.clientX }; });
    addEventListener('pointermove', e => {
      if (!ini) return;
      if (this.alArrastrar) this.alArrastrar(e.clientX - ini.ux, e);
      ini.ux = e.clientX;
    });
    addEventListener('pointerup', e => {
      if (!ini) return;
      const d = Math.hypot(e.clientX - ini.x, e.clientY - ini.y);
      const toque = d < 12 && performance.now() - ini.t < 600;
      ini = null;
      if (toque && this.alTocar) {
        this.ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
        this.raycaster.setFromCamera(this.ndc, this.camara);
        this.alTocar(this.raycaster, e);
      }
    });

    addEventListener('resize', () => this.redimensionar());
    this.redimensionar();

    // FPS: si va lento, baja la calidad sola
    this._muestras = []; this._bajado = false;
    this._ultimo = performance.now();
    this.renderer.setAnimationLoop(() => this.bucle());
  }

  usarEscena(escena, camara) {
    this.escena = escena; this.camara = camara;
    this.pasoRender.scene = escena; this.pasoRender.camera = camara;
    this.redimensionar();
  }

  redimensionar() {
    const w = innerWidth, h = innerHeight;
    const c = this.camara, asp = w / h;
    // las escenas están pensadas para celular (9:16) y PC (3:2). Si la pantalla es más angosta
    // (celulares muy altos, tablets, ventanas cuadradas) se abre el lente para que nada quede afuera.
    if (c.userData.fovBase == null) c.userData.fovBase = c.fov;
    const ref = asp < 1 ? .5625 : 1.5;
    const f0 = c.userData.fovBase;
    c.fov = asp < ref ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f0 / 2)) * Math.min(1.6, ref / asp))) : f0;
    this.camara.aspect = asp;
    this.camara.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.vertical = h > w;
  }

  brillo(fuerza, radio, umbral) {
    this.bloom.strength = fuerza; this.bloom.radius = radio; this.bloom.threshold = umbral;
  }

  agregar(fn) { this.actualizables.add(fn); return () => this.actualizables.delete(fn); }

  bucle() {
    const ahora = performance.now();
    const dt = Math.min(0.05, (ahora - this._ultimo) / 1000);
    this._ultimo = ahora;
    this.relojT += dt;
    actualizarTweens(ahora);
    for (const fn of this.actualizables) fn(dt, this.relojT);
    if (this.bloom.enabled) this.composer.render(dt); else this.renderer.render(this.escena, this.camara);
    this.vigilarFps(dt);
  }

  vigilarFps(dt) {
    if (this._bajado || this.relojT < 4) return;
    this._muestras.push(dt);
    if (this._muestras.length < 90) return;
    const prom = this._muestras.reduce((a, b) => a + b, 0) / this._muestras.length;
    this._muestras.length = 0;
    if (prom > 1 / 38) {
      this._bajado = true;
      const nuevo = Math.max(1, this.renderer.getPixelRatio() * 0.75);
      this.renderer.setPixelRatio(nuevo);
      this.composer.setPixelRatio(nuevo);
      if (prom > 1 / 25) this.bloom.enabled = false;
      this.redimensionar();
    }
  }

  // tamaño en pantalla de un punto (para partículas)
  get escalaPixel() { return this.renderer.getPixelRatio() * Math.min(innerWidth, innerHeight) / 700; }

  limpiar(escena) {
    escena.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
        for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose();
        m.dispose();
      });
    });
  }
}
