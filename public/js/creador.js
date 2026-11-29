/* ==========================================================
   Cartas Virtuales · Akinori796 — crear carta paso a paso
   ========================================================== */
(function () {
  'use strict';

  const I18N = {
    es: {
      'marca': 'Cartas Virtuales',
      'hero.a': 'Una carta que se abre', 'hero.b': 'como magia',
      'hero.p': 'Un sobre 3D con sello de cera, tus recuerdos y su nombre escrito con estrellas. Gratis, sin registrarte, lista en 2 minutos.',
      'hero.demo': '▶ Ver una carta de ejemplo',
      's0': 'Carta', 's1': 'Ocasión', 's2': 'Nombres', 's3': 'Mensajes', 's4': 'Música',
      'p0.h': 'Elige tu carta', 'p0.p': 'Las dos empiezan con el sobre 3D y el sello de cera.',
      'pl.u': 'Universo Mágico', 'pl.u.d': 'Un viaje por la galaxia con 5 recuerdos, mini juegos y su nombre en estrellas.',
      'pl.f': 'Flores Amarillas', 'pl.f.d': 'Un jardín de girasoles que crece y 4 planetas con mensajes escondidos.',
      'p1.h': '¿Para qué ocasión?', 'p1.p': 'Te damos los textos listos. Después puedes cambiarlos.',
      'p2.h': '¿Para quién es?', 'p2.p': 'Su nombre aparece en el sobre y al final se escribe con estrellas.',
      'f.para': 'Para (quien la recibe)', 'f.de': 'De (tu nombre)', 'f.de.a': 'Tu inicial va en el sello de cera.',
      'ph.para': 'Ej: María', 'ph.de': 'Ej: Juan', 'f.l': 'Idioma de la carta',
      'p3.h': 'Escribe tus mensajes', 'p3.p': 'Lo que dejes vacío usa el texto de ejemplo (en gris).',
      'b.ejemplo': '✍️ Copiar el ejemplo para editarlo',
      'u.t': 'Palabra grande del final', 'u.m': 'Mensaje final', 'u.o': 'Firma', 'u.h': 'Los 5 recuerdos (uno por parada)',
      'f.t': 'Título del jardín (y del final)', 'f.m': 'Mensaje final', 'f.o': 'Etiqueta de los mensajes', 'f.h': 'Los 4 planetas',
      'h.n': (i, p) => p === 'flores' ? `🪐 Planeta ${i}` : `💫 Recuerdo ${i}`, 'h.t': 'Título', 'h.x': 'Texto',
      'p4.h': 'Elige la música', 'p4.p': 'Empieza suave cuando se rompe el sello.',
      'a.u': 'Música del Universo', 'a.f': 'Música de las Flores', 'a.no': 'Sin música',
      'b.atras': '← Atrás', 'b.sig': 'Siguiente →', 'b.crear': '💌 Crear mi carta', 'b.vista': '👀 Vista previa', 'b.recargar': '↻ Ver desde el inicio',
      'r.h': '¡Tu carta está lista!', 'r.p': 'Envía este link. La carta viaja dentro del link: no guardamos nada en ningún servidor.',
      'r.copiar': 'Copiar', 'r.share': 'Compartir…', 'r.abrir': 'Abrir carta ↗', 'r.qr': '⬇ QR', 'r.historia': '⬇ Imagen para historias',
      'r.nota': '⚠️ Quien tenga el link puede ver la carta. Si cambias algo, crea un link nuevo.', 'r.otra': '✏️ Editar o crear otra',
      'c.h': 'Cómo funciona',
      'c1.h': 'Un sobre de verdad', 'c1.p': 'Llega volando, tiene su nombre y tu inicial en el sello. Al tocarlo se rompe y sale la carta.',
      'c2.h': 'Una experiencia 3D', 'c2.p': 'Mini juegos, recuerdos que aparecen en cartas flotantes y un final con su nombre en estrellas.',
      'c3.h': 'Privado y gratis', 'c3.p': 'No hay cuentas ni base de datos: el mensaje va dentro del link que tú compartes.',
      'pie': 'Hecho por Akinori796',
      'copiado': '¡Link copiado! 📋', 'nocopia': 'Selecciona el link y cópialo a mano',
      'wa': (para) => para ? `💌 ${para}, te envié una carta especial. Ábrela aquí:` : '💌 Te envié una carta especial. Ábrela aquí:',
      'hist.1': 'Tienes una carta', 'hist.2': 'Escanea el código para abrirla', 'hist.para': 'Para',
      'falta': 'Escribe para quién es la carta 💌'
    },
    pt: {
      'marca': 'Cartas Virtuais',
      'hero.a': 'Uma carta que se abre', 'hero.b': 'como mágica',
      'hero.p': 'Um envelope 3D com selo de cera, suas lembranças e o nome da pessoa escrito com estrelas. Grátis, sem cadastro, pronta em 2 minutos.',
      'hero.demo': '▶ Ver uma carta de exemplo',
      's0': 'Carta', 's1': 'Ocasião', 's2': 'Nomes', 's3': 'Mensagens', 's4': 'Música',
      'p0.h': 'Escolha sua carta', 'p0.p': 'As duas começam com o envelope 3D e o selo de cera.',
      'pl.u': 'Universo Mágico', 'pl.u.d': 'Uma viagem pela galáxia com 5 lembranças, mini jogos e o nome em estrelas.',
      'pl.f': 'Flores Amarelas', 'pl.f.d': 'Um jardim de girassóis que cresce e 4 planetas com mensagens escondidas.',
      'p1.h': 'Para qual ocasião?', 'p1.p': 'Damos os textos prontos. Depois você pode mudar.',
      'p2.h': 'Para quem é?', 'p2.p': 'O nome aparece no envelope e no final é escrito com estrelas.',
      'f.para': 'Para (quem recebe)', 'f.de': 'De (seu nome)', 'f.de.a': 'Sua inicial vai no selo de cera.',
      'ph.para': 'Ex: Maria', 'ph.de': 'Ex: João', 'f.l': 'Idioma da carta',
      'p3.h': 'Escreva suas mensagens', 'p3.p': 'O que ficar vazio usa o texto de exemplo (em cinza).',
      'b.ejemplo': '✍️ Copiar o exemplo para editar',
      'u.t': 'Palavra grande do final', 'u.m': 'Mensagem final', 'u.o': 'Assinatura', 'u.h': 'As 5 lembranças (uma por parada)',
      'f.t': 'Título do jardim (e do final)', 'f.m': 'Mensagem final', 'f.o': 'Etiqueta das mensagens', 'f.h': 'Os 4 planetas',
      'h.n': (i, p) => p === 'flores' ? `🪐 Planeta ${i}` : `💫 Lembrança ${i}`, 'h.t': 'Título', 'h.x': 'Texto',
      'p4.h': 'Escolha a música', 'p4.p': 'Começa suave quando o selo se quebra.',
      'a.u': 'Música do Universo', 'a.f': 'Música das Flores', 'a.no': 'Sem música',
      'b.atras': '← Voltar', 'b.sig': 'Próximo →', 'b.crear': '💌 Criar minha carta', 'b.vista': '👀 Pré-visualizar', 'b.recargar': '↻ Ver do começo',
      'r.h': 'Sua carta está pronta!', 'r.p': 'Envie este link. A carta viaja dentro do link: não salvamos nada em servidor.',
      'r.copiar': 'Copiar', 'r.share': 'Compartilhar…', 'r.abrir': 'Abrir carta ↗', 'r.qr': '⬇ QR', 'r.historia': '⬇ Imagem para stories',
      'r.nota': '⚠️ Quem tiver o link pode ver a carta. Se mudar algo, crie um link novo.', 'r.otra': '✏️ Editar ou criar outra',
      'c.h': 'Como funciona',
      'c1.h': 'Um envelope de verdade', 'c1.p': 'Chega voando, tem o nome da pessoa e sua inicial no selo. Ao tocar, o selo quebra e a carta sai.',
      'c2.h': 'Uma experiência 3D', 'c2.p': 'Mini jogos, lembranças em cartas flutuantes e um final com o nome em estrelas.',
      'c3.h': 'Privado e grátis', 'c3.p': 'Sem contas nem banco de dados: a mensagem vai dentro do link que você compartilha.',
      'pie': 'Feito por Akinori796',
      'copiado': 'Link copiado! 📋', 'nocopia': 'Selecione o link e copie manualmente',
      'wa': (para) => para ? `💌 ${para}, te enviei uma carta especial. Abra aqui:` : '💌 Te enviei uma carta especial. Abra aqui:',
      'hist.1': 'Você tem uma carta', 'hist.2': 'Escaneie o código para abrir', 'hist.para': 'Para',
      'falta': 'Escreva para quem é a carta 💌'
    }
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const form = $('#form');
  const GUARDA = 'cartas-virtuales:v2';
  let UI = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'es';
  const t = (k, ...a) => { const v = I18N[UI][k]; return typeof v === 'function' ? v(...a) : (v != null ? v : k); };
  let paso = 0;
  let avisado = false;
  const TOTAL = 5;

  // ---------- estado ----------
  let estado = { p: 'universo', c: 'amor', l: UI, para: '', de: '', a: 'universo', textos: {} };
  try { const g = JSON.parse(localStorage.getItem(GUARDA)); if (g && g.p) estado = Object.assign(estado, g); } catch (e) { /* sin almacenamiento */ }
  const claveTextos = () => `${estado.p}:${estado.c}`;
  const textosActuales = () => estado.textos[claveTextos()] || (estado.textos[claveTextos()] = { t: '', m: '', o: '', h: [] });
  function guardar() { try { localStorage.setItem(GUARDA, JSON.stringify(estado)); } catch (e) { /* nada */ } }

  function datos() {
    const tx = textosActuales();
    return { p: estado.p, c: estado.c, l: estado.l, para: estado.para, de: estado.de, a: estado.a, t: tx.t, m: tx.m, o: tx.o, h: tx.h };
  }

  // ---------- ocasiones ----------
  function pintarOcasiones() {
    const cont = $('#ocasiones');
    cont.textContent = '';
    Carta.OCASIONES.forEach(c => {
      const tema = Carta.TEMAS[c];
      const lbl = document.createElement('label');
      lbl.className = 'ocasion';
      lbl.style.setProperty('--a', tema.a); lbl.style.setProperty('--b', tema.b);
      const inp = document.createElement('input');
      inp.type = 'radio'; inp.name = 'c'; inp.value = c; inp.checked = estado.c === c;
      const ico = document.createElement('span'); ico.className = 'o-ico'; ico.textContent = tema.emoji;
      const nom = document.createElement('span'); nom.className = 'o-nom'; nom.textContent = Carta.textos(c, UI).nombre;
      const ej = document.createElement('span'); ej.className = 'o-ej'; ej.textContent = '“' + Carta.textos(c, estado.l).t + '”';
      lbl.append(inp, ico, nom, ej);
      cont.appendChild(lbl);
    });
  }

  // ---------- mensajes ----------
  function pintarMensajes() {
    const base = Carta.textos(estado.c, estado.l);
    const tx = textosActuales();
    const pre = estado.p === 'flores' ? 'f' : 'u';
    $('#lbl-t').textContent = t(`${pre}.t`);
    $('#lbl-m').textContent = t(`${pre}.m`);
    $('#lbl-o').textContent = t(`${pre}.o`);
    $('#lbl-h').textContent = t(`${pre}.h`);
    form.t.placeholder = base.t; form.m.placeholder = base.m; form.o.placeholder = base.o;
    form.t.value = tx.t; form.m.value = tx.m; form.o.value = tx.o;
    const lista = $('#lista-h');
    lista.textContent = '';
    const n = Carta.PLANTILLAS[estado.p];
    for (let i = 0; i < n; i++) {
      const caja = document.createElement('div');
      caja.className = 'item-h';
      const tit = document.createElement('div'); tit.className = 'item-n'; tit.textContent = t('h.n', i + 1, estado.p);
      const inT = document.createElement('input');
      inT.name = `ht${i}`; inT.maxLength = Carta.LIMITES.ht; inT.placeholder = base.h[i][0];
      inT.value = (tx.h[i] && tx.h[i].t) || '';
      inT.setAttribute('aria-label', `${t('h.n', i + 1, estado.p)} · ${t('h.t')}`);
      const inX = document.createElement('textarea');
      inX.name = `hx${i}`; inX.maxLength = Carta.LIMITES.hx; inX.rows = 2; inX.placeholder = base.h[i][1];
      inX.value = (tx.h[i] && tx.h[i].x) || '';
      inX.setAttribute('aria-label', `${t('h.n', i + 1, estado.p)} · ${t('h.x')}`);
      caja.append(tit, inT, inX);
      lista.appendChild(caja);
    }
    contador();
  }
  function leerMensajes() {
    const tx = textosActuales();
    tx.t = form.t.value; tx.m = form.m.value; tx.o = form.o.value;
    tx.h = $$('#lista-h .item-h').map(c => ({ t: c.querySelector('input').value, x: c.querySelector('textarea').value }));
  }
  function contador() { $('.contador[data-for="m"]').textContent = `${form.m.value.length} / ${Carta.LIMITES.m}`; }

  // ---------- pasos ----------
  function irA(n) {
    if (paso === 3) leerMensajes();
    if (paso === 2 && n > 2 && !estado.para.trim() && !avisado) { avisado = true; aviso(t('falta')); form.para.focus(); return; }
    paso = Math.max(0, Math.min(5, n));
    $$('.paso').forEach(s => { s.hidden = Number(s.dataset.paso) !== paso; });
    $$('.pasos button').forEach((b, i) => {
      b.classList.toggle('activo', i === paso);
      b.classList.toggle('hecho', i < paso);
      b.setAttribute('aria-current', i === paso ? 'step' : 'false');
    });
    $('.pasos').hidden = paso === 5;
    $('#nav').hidden = paso === 5;
    $('#btn-atras').style.visibility = paso === 0 ? 'hidden' : 'visible';
    $('#btn-sig').textContent = paso === TOTAL - 1 ? t('b.crear') : t('b.sig');
    if (paso === 1) pintarOcasiones();
    if (paso === 3) pintarMensajes();
    if (paso === 5) mostrarListo();
    guardar();
    previa();
    const top = form.getBoundingClientRect().top + scrollY - 10;
    if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
  }

  // ---------- links ----------
  async function crearLink(vista) {
    const codigo = await Carta.codificar(datos());
    const u = new URL('ver/', location.href);
    u.search = vista ? '?vista' : '';
    u.hash = codigo;
    return u.toString();
  }

  // ---------- vista previa ----------
  const escritorio = () => matchMedia('(min-width: 1000px)').matches;
  let tPrevia = null, ultimaPrevia = '';
  function previa(forzar) {
    if (!escritorio()) return;
    clearTimeout(tPrevia);
    tPrevia = setTimeout(async () => {
      const link = await crearLink(true);
      if (link === ultimaPrevia && !forzar) return;
      ultimaPrevia = link;
      $('#frame').src = link;
    }, forzar ? 0 : 900);
  }

  // ---------- resultado ----------
  async function mostrarListo() {
    const link = await crearLink(false);
    const para = estado.para.trim();
    $('#link').value = link;
    $('#btn-abrir').href = link;
    $('#btn-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${t('wa', para)}\n${link}`);
    const sh = $('#btn-share');
    sh.hidden = !navigator.share;
    sh.onclick = () => navigator.share({ title: '💌', text: t('wa', para), url: link }).catch(() => {});
    const qrCanvas = pintarQR(link, $('#qr'));
    if (qrCanvas) $('#btn-qr').href = qrCanvas.toDataURL('image/png');
    await dibujarHistoria(link);
  }

  function hacerQR(link) {
    try { const q = qrcode(0, 'L'); q.addData(link, 'Byte'); q.make(); return q; } catch (e) { return null; }
  }
  function pintarQR(link, cont) {
    cont.textContent = '';
    const q = hacerQR(link);
    if (!q) { cont.textContent = '—'; return null; }
    const n = q.getModuleCount(), m = 4, esc = Math.max(4, Math.floor(640 / (n + m * 2))), lado = (n + m * 2) * esc;
    const c = document.createElement('canvas');
    c.width = c.height = lado;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, lado, lado);
    g.fillStyle = '#1a0b2e';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + m) * esc, (y + m) * esc, esc, esc);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'QR');
    cont.appendChild(c);
    return c;
  }

  // imagen 1080x1920 para historias de Instagram / WhatsApp
  async function dibujarHistoria(link) {
    try { await Promise.race([document.fonts.load('120px "Great Vibes"'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* nada */ }
    const c = $('#historia'), g = c.getContext('2d');
    const W = 1080, H = 1920, tema = Carta.TEMAS[estado.c];
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#0b0716'); gr.addColorStop(.55, '#2a0f4d'); gr.addColorStop(1, tema.c);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 260; i++) { g.globalAlpha = .3 + rnd() * .7; g.fillStyle = rnd() < .2 ? tema.b : '#fff'; g.beginPath(); g.arc(rnd() * W, rnd() * H, rnd() * 2.6 + .5, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    const brillo = g.createRadialGradient(W / 2, 560, 0, W / 2, 560, 420);
    brillo.addColorStop(0, tema.a + 'aa'); brillo.addColorStop(1, 'transparent');
    g.fillStyle = brillo; g.fillRect(0, 0, W, H);
    // sobre
    const sx = W / 2 - 260, sy = 380, sw = 520, shh = 340;
    g.fillStyle = '#f3e3c7'; roundRect(g, sx, sy, sw, shh, 18); g.fill();
    g.fillStyle = '#e8d3ae'; g.beginPath(); g.moveTo(sx, sy + 8); g.lineTo(W / 2, sy + 190); g.lineTo(sx + sw, sy + 8); g.closePath(); g.fill();
    g.fillStyle = tema.a; g.beginPath(); g.arc(W / 2, sy + 190, 52, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,220,.8)'; g.font = '64px "Great Vibes", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText((estado.de || estado.para || '♥').trim().charAt(0).toUpperCase() || '♥', W / 2, sy + 196);
    g.fillStyle = '#fff'; g.font = '600 54px Poppins, sans-serif';
    g.fillText(t('hist.1') + ' ' + tema.emoji, W / 2, 230);
    g.fillStyle = tema.b; g.font = '120px "Great Vibes", cursive';
    const nombre = estado.para.trim() ? `${t('hist.para')} ${estado.para.trim()}` : '💌';
    g.fillText(nombre.length > 18 ? nombre.slice(0, 18) + '…' : nombre, W / 2, 860);
    // QR
    const q = hacerQR(link);
    if (q) {
      const n = q.getModuleCount(), lado = 560, esc = lado / (n + 8);
      const qx = W / 2 - lado / 2, qy = 1010;
      g.fillStyle = '#fff'; roundRect(g, qx - 20, qy - 20, lado + 40, lado + 40, 36); g.fill();
      g.fillStyle = '#1a0b2e';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect(qx + (x + 4) * esc, qy + (y + 4) * esc, Math.ceil(esc), Math.ceil(esc));
    }
    g.fillStyle = '#fff'; g.font = '500 44px Poppins, sans-serif';
    g.fillText(t('hist.2'), W / 2, 1690);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '36px Poppins, sans-serif';
    g.fillText((location.host + location.pathname.replace(/\/[^/]*$/, '')) || 'akinori796.com.br/cartas', W / 2, 1800);
    $('#btn-historia').href = c.toDataURL('image/png');
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // ---------- avisos ----------
  let tAviso = null;
  function aviso(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove('ver'), 2400); }

  // ---------- idioma ----------
  function aplicarIdioma(lang) {
    UI = lang;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'es';
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
    $$('.idioma button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.title = lang === 'pt' ? 'Cartas Virtuais 💌 · Crie uma carta 3D grátis' : 'Cartas Virtuales 💌 · Crea una carta 3D gratis';
    $('#btn-sig').textContent = paso === TOTAL - 1 ? t('b.crear') : t('b.sig');
  }

  // ---------- tarjetas 3D ----------
  function tarjetas3D() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('.tarjeta').forEach(tar => {
      const el = $('.tarjeta-3d', tar);
      tar.addEventListener('pointermove', e => {
        const r = tar.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${(.5 - y) * 18}deg`); el.style.setProperty('--ry', `${(x - .5) * 22}deg`);
        el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
      });
      tar.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
    // en celular: se inclinan con el giroscopio
    addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;
      $$('.tarjeta-3d').forEach(el => {
        el.style.setProperty('--ry', `${Math.max(-12, Math.min(12, e.gamma / 3))}deg`);
        el.style.setProperty('--rx', `${Math.max(-10, Math.min(10, (e.beta - 45) / 4))}deg`);
      });
    });
  }

  // ---------- música de prueba ----------
  const prueba = new Audio();
  let botonSonando = null;
  function probar(btn) {
    if (botonSonando === btn) { prueba.pause(); btn.textContent = '▶'; botonSonando = null; return; }
    if (botonSonando) botonSonando.textContent = '▶';
    prueba.src = btn.dataset.src; prueba.currentTime = 0; prueba.volume = .6;
    prueba.play().catch(() => {});
    btn.textContent = '⏸'; botonSonando = btn;
  }
  prueba.addEventListener('ended', () => { if (botonSonando) botonSonando.textContent = '▶'; botonSonando = null; });

  // ---------- eventos ----------
  form.addEventListener('change', e => {
    const n = e.target.name;
    if (n === 'p') {
      leerMensajes();
      estado.p = e.target.value;
      if (!estado._aElegida) estado.a = estado.p;
      if (estado.p === 'flores' && estado.c === 'amor' && !estado._cElegida) estado.c = 'amistad';
      marcarSeleccion();
    } else if (n === 'c') { estado.c = e.target.value; estado._cElegida = true; marcarSeleccion(); }
    else if (n === 'a') { estado.a = e.target.value; estado._aElegida = true; }
    else if (n === 'l') { estado.l = e.target.value; }
    guardar(); previa();
  });
  form.addEventListener('input', e => {
    const n = e.target.name;
    if (n === 'para' || n === 'de') estado[n] = e.target.value;
    else if (paso === 3) { leerMensajes(); contador(); }
    guardar(); previa();
  });
  form.addEventListener('submit', e => { e.preventDefault(); });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#btn-sig').click(); } });

  $('#btn-sig').addEventListener('click', () => irA(paso + 1));
  $('#btn-atras').addEventListener('click', () => irA(paso - 1));
  $$('.pasos button').forEach(b => b.addEventListener('click', () => irA(Number(b.dataset.ir))));
  $('#btn-otra').addEventListener('click', () => irA(3));
  $('#btn-ejemplo').addEventListener('click', () => {
    const base = Carta.textos(estado.c, estado.l), tx = textosActuales();
    tx.t = tx.t || base.t; tx.m = tx.m || base.m; tx.o = tx.o || base.o;
    tx.h = base.h.slice(0, Carta.PLANTILLAS[estado.p]).map((b, i) => ({ t: (tx.h[i] && tx.h[i].t) || b[0], x: (tx.h[i] && tx.h[i].x) || b[1] }));
    pintarMensajes(); guardar(); previa();
  });
  $$('.m-play').forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); probar(b); }));
  $('#btn-recargar').addEventListener('click', () => previa(true));
  $('#btn-vista').addEventListener('click', async () => {
    leerSiHaceFalta();
    $('#frame-movil').src = await crearLink(true);
    $('#dlg-vista').showModal();
  });
  function leerSiHaceFalta() { if (paso === 3) leerMensajes(); }
  $('#dlg-vista').addEventListener('click', e => { if (e.target.hasAttribute('data-cerrar') || e.target.id === 'dlg-vista') $('#dlg-vista').close(); });
  $('#dlg-vista').addEventListener('close', () => { $('#frame-movil').src = 'about:blank'; });
  $('#btn-copiar').addEventListener('click', async () => {
    const inp = $('#link');
    try { await navigator.clipboard.writeText(inp.value); aviso(t('copiado')); }
    catch (e) { inp.select(); try { document.execCommand('copy'); aviso(t('copiado')); } catch (e2) { aviso(t('nocopia')); } }
  });
  $$('.idioma button').forEach(b => b.addEventListener('click', () => {
    aplicarIdioma(b.dataset.lang);
    try { localStorage.setItem('cartas-virtuales:ui', b.dataset.lang); } catch (e) { /* nada */ }
    if (paso === 1) pintarOcasiones();
    if (paso === 3) pintarMensajes();
    if (paso === 5) mostrarListo();
  }));

  function marcarSeleccion() {
    form.p.value = estado.p;
    $$('.tarjeta').forEach(el => el.classList.toggle('activa', el.dataset.plantilla === estado.p));
    $$('input[name=c]').forEach(i => { i.checked = i.value === estado.c; });
    $$('input[name=a]').forEach(i => { i.checked = i.value === estado.a; });
  }

  // ---------- inicio ----------
  try { const u = localStorage.getItem('cartas-virtuales:ui'); if (u === 'es' || u === 'pt') UI = u; } catch (e) { /* nada */ }
  aplicarIdioma(UI);
  form.para.value = estado.para; form.de.value = estado.de; form.l.value = estado.l;
  marcarSeleccion();
  tarjetas3D();
  irA(0);
})();
