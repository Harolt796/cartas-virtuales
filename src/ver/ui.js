// Interfaz encima del 3D: textos, avisos, panel de recuerdos, final, música
import { esperar } from './util.js';
import { silenciar, sonar, audio, destinoMusica } from './sonido.js';
import { ESTILOS, crearCancion } from '../musica/compositor.js';

const PT = {
  'Toca el sello para abrir': 'Toque no selo para abrir',
  'Para': 'Para', 'De': 'De',
  'Una carta para ti': 'Uma carta para você',
  'Continuar ✨': 'Continuar ✨',
  'Crea tu propia carta': 'Crie a sua própria carta',
  'Ver de nuevo': 'Ver de novo',
  'Esta es una carta de ejemplo': 'Esta é uma carta de exemplo',
  'Cargando la magia…': 'Carregando a magia…',
  'Toca el orbe de luz': 'Toque no orbe de luz',
  'Rompe los 3 corazones': 'Quebre os 3 corações',
  'Atrapa las 5 estrellas': 'Pegue as 5 estrelas',
  'Une la constelación en orden': 'Ligue a constelação na ordem',
  'Mantén presionado para cargar energía': 'Segure para carregar energia',
  'Recuerdo': 'Lembrança',
  'Toca cada planeta para leer su mensaje': 'Toque em cada planeta para ler a mensagem',
  'Arrastra para girar': 'Arraste para girar',
  '¡Leíste todos los mensajes!': 'Você leu todas as mensagens!',
  'Cerrar': 'Fechar',
  'Música': 'Música',
  'Tu navegador no puede mostrar esta carta en 3D. Prueba con Chrome actualizado.': 'Seu navegador não consegue mostrar esta carta em 3D. Tente com o Chrome atualizado.'
};

export class UI {
  constructor(idioma) {
    this.idioma = idioma;
    this.raiz = document.getElementById('ui');
  }
  T(s) { return this.idioma === 'pt' ? (PT[s] || s) : s; }
  el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  // ---------- carga ----------
  progreso(p) {
    const b = document.querySelector('#carga .barra i');
    if (b) b.style.width = Math.round(p * 100) + '%';
  }
  async ocultarCarga() {
    const c = document.getElementById('carga');
    if (!c) return;
    c.classList.add('fuera');
    await esperar(700);
    c.remove();
  }

  // ---------- aviso de abajo ----------
  pista(texto) {
    if (!this._pista) { this._pista = this.el('div', 'pista'); this.raiz.appendChild(this._pista); }
    const turno = (this._turno = (this._turno || 0) + 1);
    if (!texto) { this._pista.classList.remove('ver'); return; }
    this._pista.textContent = texto;
    requestAnimationFrame(() => { if (turno === this._turno) this._pista.classList.add('ver'); });
  }

  // ---------- contador de arriba ----------
  hud(nivel, texto, contador) {
    if (!this._hud) {
      this._hud = this.el('div', 'hud');
      this._hud.append(this.el('div', 'hud-n'), this.el('div', 'hud-t'), this.el('div', 'hud-c'));
      this.raiz.appendChild(this._hud);
    }
    if (nivel == null) { this._hud.classList.remove('ver'); return; }
    this._hud.children[0].textContent = nivel;
    this._hud.children[1].textContent = texto;
    this._hud.children[2].textContent = contador || '';
    this._hud.classList.add('ver');
  }
  hudContador(c) { if (this._hud) { this._hud.children[2].textContent = c; this._hud.classList.remove('pop'); void this._hud.offsetWidth; this._hud.classList.add('pop'); } }

  // ---------- puntos de progreso ----------
  puntos(total) {
    this._puntos = this.el('div', 'puntos');
    for (let i = 0; i < total; i++) this._puntos.appendChild(this.el('i'));
    this.raiz.appendChild(this._puntos);
    requestAnimationFrame(() => this._puntos.classList.add('ver'));
  }
  marcarPunto(i) { if (this._puntos && this._puntos.children[i]) this._puntos.children[i].classList.add('ok'); }

  // ---------- tarjeta de mensaje (escribe letra por letra) ----------
  mensaje({ etiqueta, titulo, texto, firma, boton, estilo = '' }) {
    return new Promise(resolve => {
      const capa = this.el('div', 'msg ' + estilo);
      const caja = this.el('div', 'msg-caja');
      const et = this.el('div', 'msg-et', etiqueta || '');
      const h = this.el('h2', 'msg-h');
      const p = this.el('p', 'msg-p');
      const f = this.el('div', 'msg-f', firma || '');
      const b = this.el('button', 'btn-luz', boton || this.T('Continuar ✨'));
      sonar.brillo();
      b.type = 'button';
      caja.append(et, h, p, f, b);
      capa.appendChild(caja);
      this.raiz.appendChild(capa);
      requestAnimationFrame(() => capa.classList.add('ver'));
      let saltar = false;
      const cerrar = () => {
        capa.classList.remove('ver');
        setTimeout(() => capa.remove(), 500);
        resolve();
      };
      caja.addEventListener('click', e => { if (e.target !== b) saltar = true; });
      (async () => {
        await esperar(350);
        await this.escribir(h, titulo, 38, () => saltar);
        await this.escribir(p, texto, 22, () => saltar);
        b.classList.add('ver');
        b.focus({ preventScroll: true });
        b.addEventListener('click', () => { sonar.click(); cerrar(); }, { once: true });
      })();
    });
  }
  async escribir(elem, texto, ms, saltar) {
    const letras = Array.from(texto || '');
    for (let i = 0; i <= letras.length; i++) {
      if (saltar()) { elem.textContent = letras.join(''); return; }
      elem.textContent = letras.slice(0, i).join('');
      if (i < letras.length) await esperar(letras[i - 1] === '.' || letras[i - 1] === ',' ? ms * 5 : ms);
    }
  }

  // ---------- final ----------
  final({ titulo, texto, firma, gif, emoji, crearUrl, alRepetir, variante }) {
    const capa = this.el('div', 'final' + (variante ? ' v-' + variante : ''));
    const caja = this.el('div', 'final-caja');
    if (!gif && emoji) caja.appendChild(this.el('div', 'final-emoji', emoji));
    if (gif) {
      const fig = this.el('div', 'final-gif');
      const img = document.createElement('img');
      img.src = gif; img.alt = '';
      fig.appendChild(img);
      caja.appendChild(fig);
    }
    caja.append(this.el('h1', 'final-h', titulo), this.el('p', 'final-p', texto), this.el('div', 'final-f', firma));
    const acc = this.el('div', 'final-acc');
    const rep = this.el('button', 'btn-sec', '↻ ' + this.T('Ver de nuevo'));
    rep.type = 'button';
    rep.addEventListener('click', alRepetir);
    const crear = this.el('a', 'btn-luz ver', '💌 ' + this.T('Crea tu propia carta'));
    crear.href = crearUrl; crear.target = '_top';
    acc.append(rep, crear);
    caja.appendChild(acc);
    capa.appendChild(caja);
    this.raiz.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add('ver'));
    return capa;
  }

  // ---------- botones de elección (devuelve el índice elegido) ----------
  opciones(lista) {
    return new Promise(resolve => {
      const capa = this.el('div', 'opciones');
      lista.forEach((txt, i) => {
        const b = this.el('button', i ? 'btn-sec' : 'btn-luz', txt);
        b.type = 'button';
        b.addEventListener('click', e => { e.stopPropagation(); sonar.click(); capa.remove(); resolve(i); });
        capa.appendChild(b);
      });
      this.raiz.appendChild(capa);
      requestAnimationFrame(() => capa.classList.add('ver'));
    });
  }

  // ---------- barra de progreso (para jalar, cargar, soplar) ----------
  barra(v) {
    if (!this._barra) { this._barra = this.el('div', 'barra-ui'); this._barra.appendChild(this.el('i')); this.raiz.appendChild(this._barra); }
    if (v == null) { this._barra.remove(); this._barra = null; return; }
    this._barra.firstChild.style.width = Math.round(v * 100) + '%';
  }

  // ---------- destello de transición ----------
  async destello(color = '#fff', dur = 900) {
    const d = this.el('div', 'destello');
    d.style.setProperty('--c', color);
    d.style.setProperty('--d', dur + 'ms');
    document.body.appendChild(d);
    requestAnimationFrame(() => d.classList.add('on'));
    await esperar(dur);
    d.classList.remove('on');
    setTimeout(() => d.remove(), dur + 100);
  }

  vaciar() { this.raiz.querySelectorAll('.msg,.final,.hud,.puntos,.pista').forEach(e => e.remove()); this._hud = this._pista = this._puntos = null; }

  error(texto) {
    const c = document.getElementById('carga');
    if (c) c.querySelector('p').textContent = texto;
  }
}

// ---------- música: archivo con subida suave o música generada ----------
export class Musica {
  constructor(src, boton) {
    this.boton = boton;
    this.activa = !!src;
    this.generada = ESTILOS[src] ? { id: src } : null;
    this.audio = new Audio();
    this.audio.loop = true;
    this.audio.preload = 'auto';
    this.audio.setAttribute('playsinline', '');
    if (src && !this.generada) this.audio.src = src;
    boton.hidden = false; // también silencia los efectos
    boton.addEventListener('click', e => {
      e.stopPropagation();
      this.mudo = !this.mudo;
      this.audio.muted = this.mudo;
      silenciar(this.mudo);
      boton.textContent = this.mudo ? '🔇' : '🔊';
      boton.setAttribute('aria-pressed', String(!this.mudo));
      if (!this.mudo && !this._sonando) this.iniciar();
    });
    document.addEventListener('visibilitychange', () => {
      if (!this.activa || !this._sonando) return;
      if (this.generada) { const c = this.generada.cancion; if (c) document.hidden ? c.pausar() : c.reanudar(); return; }
      if (document.hidden) this.audio.pause(); else this.audio.play().catch(() => {});
    });
  }
  iniciar() {
    if (!this.activa) return;
    if (this.generada) {
      if (!this.generada.cancion) { const ac = audio(); if (!ac) return; this.generada.cancion = crearCancion(this.generada.id, ac, destinoMusica(), { semilla: this.semilla || 7 }); }
      this.generada.cancion.iniciar(); this._sonando = true; return;
    }
    this.audio.volume = 0;
    const p = this.audio.play();
    if (p) p.then(() => {
      this._sonando = true;
      const t0 = performance.now();
      const subir = () => {
        const k = Math.min(1, (performance.now() - t0) / 3000);
        this.audio.volume = 0.55 * k;
        if (k < 1) requestAnimationFrame(subir);
      };
      subir();
    }).catch(() => {});
  }
}
