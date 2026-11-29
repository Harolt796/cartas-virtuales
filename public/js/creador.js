/* ==========================================================
   Cartas Virtuales · Akinori796 — página para crear cartas
   ========================================================== */
(function () {
  'use strict';

  const I18N = {
    es: {
      'marca': 'Cartas Virtuales',
      'hero.a': 'Crea una carta', 'hero.b': 'que se abre como magia',
      'hero.p': 'Escribe tu mensaje, elige un universo y la música. Te damos un link para enviarla por WhatsApp. Gratis y sin registrarte.',
      'p1': 'Elige tu carta', 'p2': 'Escribe tu mensaje', 'p3': 'Música e idioma',
      'pl.u': 'Universo Mágico', 'pl.u.d': 'Un juego de 5 niveles que termina en un corazón de estrellas',
      'pl.f': 'Flores Amarillas', 'pl.f.d': 'Planetas que giran, cada uno con un mensaje escondido',
      'f.para': 'Para (quien la recibe)', 'f.de': 'De (tu nombre)',
      'ph.para': 'Ej: María', 'ph.de': 'Ej: Juan',
      'h.ayuda': 'Si dejas un campo vacío, se usa el texto de ejemplo que ves en gris.',
      'f.a': 'Música', 'f.l': 'Idioma de la carta',
      'a.u': 'Música del Universo', 'a.f': 'Música de las Flores', 'a.no': 'Sin música',
      'b.vista': '👀 Vista previa', 'b.crear': '💌 Crear mi carta', 'b.recargar': '↻ Actualizar vista previa',
      'r.h': '¡Tu carta está lista! 🎉',
      'r.p': 'Envía este link a quien quieras. La carta se guarda dentro del link: no la guardamos en ningún servidor.',
      'r.copiar': 'Copiar', 'r.share': 'Compartir…', 'r.abrir': 'Abrir carta ↗', 'r.qr': 'Descargar QR',
      'r.nota': '⚠️ Cualquier persona que tenga el link puede ver la carta. Si cambias algo, crea un link nuevo.',
      'pie': 'Hecho por Akinori796',
      'copiado': '¡Link copiado! 📋', 'nocopia': 'Selecciona el link y cópialo a mano',
      'wa': (para) => para ? `💌 ${para}, te envié una carta especial. Ábrela aquí:` : '💌 Te envié una carta especial. Ábrela aquí:',
      'u.t': 'Palabra grande del final', 'u.m': 'Mensaje del final', 'u.o': 'Firma u ocasión', 'u.h': 'Los 5 recuerdos (uno por nivel)',
      'f.t': 'Título de la portada', 'f.m': 'Mensaje de la portada', 'f.o': 'Etiqueta de los mensajes', 'f.h': 'Los 4 planetas (un mensaje en cada uno)',
      'h.n': (i, p) => p === 'flores' ? `Planeta ${i}` : `Nivel ${i}`,
      'h.t': 'Título', 'h.x': 'Texto'
    },
    pt: {
      'marca': 'Cartas Virtuais',
      'hero.a': 'Crie uma carta', 'hero.b': 'que se abre como mágica',
      'hero.p': 'Escreva sua mensagem, escolha um universo e a música. Você recebe um link para enviar pelo WhatsApp. Grátis e sem cadastro.',
      'p1': 'Escolha sua carta', 'p2': 'Escreva sua mensagem', 'p3': 'Música e idioma',
      'pl.u': 'Universo Mágico', 'pl.u.d': 'Um jogo de 5 fases que termina num coração de estrelas',
      'pl.f': 'Flores Amarelas', 'pl.f.d': 'Planetas que giram, cada um com uma mensagem escondida',
      'f.para': 'Para (quem recebe)', 'f.de': 'De (seu nome)',
      'ph.para': 'Ex: Maria', 'ph.de': 'Ex: João',
      'h.ayuda': 'Se deixar um campo vazio, usamos o texto de exemplo em cinza.',
      'f.a': 'Música', 'f.l': 'Idioma da carta',
      'a.u': 'Música do Universo', 'a.f': 'Música das Flores', 'a.no': 'Sem música',
      'b.vista': '👀 Pré-visualizar', 'b.crear': '💌 Criar minha carta', 'b.recargar': '↻ Atualizar prévia',
      'r.h': 'Sua carta está pronta! 🎉',
      'r.p': 'Envie este link para quem quiser. A carta fica guardada dentro do link: não salvamos nada em servidor.',
      'r.copiar': 'Copiar', 'r.share': 'Compartilhar…', 'r.abrir': 'Abrir carta ↗', 'r.qr': 'Baixar QR',
      'r.nota': '⚠️ Qualquer pessoa com o link pode ver a carta. Se mudar algo, crie um link novo.',
      'pie': 'Feito por Akinori796',
      'copiado': 'Link copiado! 📋', 'nocopia': 'Selecione o link e copie manualmente',
      'wa': (para) => para ? `💌 ${para}, te enviei uma carta especial. Abra aqui:` : '💌 Te enviei uma carta especial. Abra aqui:',
      'u.t': 'Palavra grande do final', 'u.m': 'Mensagem do final', 'u.o': 'Assinatura ou ocasião', 'u.h': 'As 5 lembranças (uma por fase)',
      'f.t': 'Título da capa', 'f.m': 'Mensagem da capa', 'f.o': 'Etiqueta das mensagens', 'f.h': 'Os 4 planetas (uma mensagem em cada)',
      'h.n': (i, p) => p === 'flores' ? `Planeta ${i}` : `Fase ${i}`,
      'h.t': 'Título', 'h.x': 'Texto'
    }
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const form = $('#form');
  const frame = $('#frame');
  const BORRADOR = 'cartas-virtuales:borrador';

  let UI = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'es';
  const t = (k, ...a) => { const v = I18N[UI][k]; return typeof v === 'function' ? v(...a) : (v || k); };

  // ---------- leer / escribir el formulario ----------
  function plantilla() { return form.p.value === 'flores' ? 'flores' : 'universo'; }

  function leer() {
    const p = plantilla();
    const n = p === 'flores' ? 4 : 5;
    const h = [];
    for (let i = 0; i < n; i++) {
      h.push({
        t: (form[`ht${i}`] && form[`ht${i}`].value) || '',
        x: (form[`hx${i}`] && form[`hx${i}`].value) || ''
      });
    }
    return {
      p, l: form.l.value,
      para: form.para.value, de: form.de.value,
      t: form.t.value, m: form.m.value, o: form.o.value,
      a: form.a.value, h
    };
  }

  // guarda lo escrito para cada plantilla por separado
  let guardado = { universo: { h: [] }, flores: { h: [] }, comun: {} };
  try { const g = JSON.parse(localStorage.getItem(BORRADOR)); if (g && g.universo) guardado = g; } catch (e) { /* sin almacenamiento */ }

  function guardar() {
    const d = leer();
    guardado.comun = { para: d.para, de: d.de, l: d.l, p: d.p };
    guardado[d.p] = { t: d.t, m: d.m, o: d.o, a: d.a, h: d.h };
    try { localStorage.setItem(BORRADOR, JSON.stringify(guardado)); } catch (e) { /* sin almacenamiento */ }
  }

  // ---------- campos según la plantilla ----------
  function pintarCampos() {
    const p = plantilla();
    const base = Carta.DEFECTO[p][form.l.value];
    const g = guardado[p] || { h: [] };
    const pre = p === 'flores' ? 'f' : 'u';

    $('#lbl-t').textContent = t(`${pre}.t`);
    $('#lbl-m').textContent = t(`${pre}.m`);
    $('#lbl-o').textContent = t(`${pre}.o`);
    $('#lbl-h').textContent = t(`${pre}.h`);

    form.t.placeholder = base.t;
    form.m.placeholder = base.m;
    form.o.placeholder = base.o;
    form.t.value = g.t || '';
    form.m.value = g.m || '';
    form.o.value = g.o || '';
    form.a.value = g.a || p;

    const lista = $('#lista-h');
    lista.textContent = '';
    base.h.forEach((b, i) => {
      const caja = document.createElement('div');
      caja.className = 'item-h';
      const tit = document.createElement('div');
      tit.className = 'item-n';
      tit.textContent = t('h.n', i + 1, p);
      const inT = document.createElement('input');
      inT.name = `ht${i}`; inT.maxLength = Carta.LIMITES.ht;
      inT.placeholder = b.t; inT.value = (g.h[i] && g.h[i].t) || '';
      inT.setAttribute('aria-label', `${t('h.n', i + 1, p)} — ${t('h.t')}`);
      const inX = document.createElement('textarea');
      inX.name = `hx${i}`; inX.maxLength = Carta.LIMITES.hx; inX.rows = 2;
      inX.placeholder = b.x; inX.value = (g.h[i] && g.h[i].x) || '';
      inX.setAttribute('aria-label', `${t('h.n', i + 1, p)} — ${t('h.x')}`);
      caja.append(tit, inT, inX);
      lista.appendChild(caja);
    });

    $$('.tarjeta').forEach(el => el.classList.toggle('activa', el.dataset.plantilla === p));
    contador();
  }

  function contador() {
    const c = $('.contador[data-for="m"]');
    c.textContent = `${form.m.value.length} / ${Carta.LIMITES.m}`;
  }

  // ---------- idioma de la página ----------
  function aplicarIdioma(lang) {
    UI = lang;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'es';
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
    $$('.idioma button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.title = lang === 'pt' ? 'Cartas Virtuais 💌 · Crie uma carta animada grátis' : 'Cartas Virtuales 💌 · Crea una carta animada gratis';
    try { localStorage.setItem('cartas-virtuales:ui', lang); } catch (e) { /* nada */ }
  }

  // ---------- links ----------
  async function crearLink() {
    const d = leer();
    const codigo = await Carta.codificar(d);
    const base = new URL(`${d.p}/`, location.href);
    base.search = '';
    base.hash = codigo;
    return base.toString();
  }

  // ---------- vista previa ----------
  const enEscritorio = () => window.matchMedia('(min-width: 1000px)').matches;
  let tPrevia = null;
  async function actualizarPrevia() {
    if (!enEscritorio()) return;
    frame.src = await crearLink();
  }
  function previaDiferida() {
    clearTimeout(tPrevia);
    tPrevia = setTimeout(actualizarPrevia, 1200);
  }

  // ---------- QR ----------
  function pintarQR(link) {
    const cont = $('#qr');
    cont.textContent = '';
    let qr;
    try {
      qr = qrcode(0, 'L');
      qr.addData(link, 'Byte');
      qr.make();
    } catch (e) {
      cont.textContent = '—';
      $('#btn-qr').hidden = true;
      return;
    }
    const n = qr.getModuleCount();
    const margen = 4;
    const escala = Math.max(3, Math.floor(600 / (n + margen * 2)));
    const lado = (n + margen * 2) * escala;
    const c = document.createElement('canvas');
    c.width = c.height = lado;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, lado, lado);
    g.fillStyle = '#1a0b2e';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) g.fillRect((x + margen) * escala, (y + margen) * escala, escala, escala);
    }
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', 'QR');
    cont.appendChild(c);
    $('#btn-qr').hidden = false;
    $('#btn-qr').href = c.toDataURL('image/png');
  }

  // ---------- avisos ----------
  let tToast = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('ver');
    clearTimeout(tToast);
    tToast = setTimeout(() => el.classList.remove('ver'), 2400);
  }

  // ---------- tarjetas 3D (siguen al mouse / dedo) ----------
  function tarjetas3D() {
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('.tarjeta').forEach(tar => {
      const el = $('.tarjeta-3d', tar);
      if (reducir) return;
      tar.addEventListener('pointermove', (e) => {
        const r = tar.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${(0.5 - y) * 18}deg`);
        el.style.setProperty('--ry', `${(x - 0.5) * 22}deg`);
        el.style.setProperty('--mx', `${x * 100}%`);
        el.style.setProperty('--my', `${y * 100}%`);
      });
      tar.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  // ---------- eventos ----------
  form.addEventListener('change', (e) => {
    if (e.target.name === 'p') {
      // guarda la plantilla anterior antes de cambiar
      const anterior = e.target.value === 'flores' ? 'universo' : 'flores';
      guardado[anterior] = { t: form.t.value, m: form.m.value, o: form.o.value, a: form.a.value,
        h: $$('#lista-h .item-h').map(c => ({ t: c.querySelector('input').value, x: c.querySelector('textarea').value })) };
      pintarCampos();
      guardar();
      actualizarPrevia();
      return;
    }
    if (e.target.name === 'l') { guardar(); pintarCampos(); }
    guardar();
    previaDiferida();
  });
  form.addEventListener('input', () => { contador(); guardar(); previaDiferida(); });

  $$('.idioma button').forEach(b => b.addEventListener('click', () => {
    guardar();
    aplicarIdioma(b.dataset.lang);
    form.l.value = b.dataset.lang;
    pintarCampos();
    guardar();
    previaDiferida();
  }));

  $('#btn-recargar').addEventListener('click', actualizarPrevia);

  $('#btn-vista').addEventListener('click', async () => {
    const link = await crearLink();
    if (enEscritorio()) {
      frame.src = link;
      frame.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    $('#frame-movil').src = link;
    $('#dlg-vista').showModal();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    guardar();
    const link = await crearLink();
    const para = form.para.value.trim();
    $('#link').value = link;
    $('#btn-abrir').href = link;
    $('#btn-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${t('wa', para)}\n${link}`);
    const share = $('#btn-share');
    share.hidden = !navigator.share;
    share.onclick = () => navigator.share({ title: '💌', text: t('wa', para), url: link }).catch(() => {});
    pintarQR(link);
    $('#dlg-listo').showModal();
  });

  $('#btn-copiar').addEventListener('click', async () => {
    const inp = $('#link');
    try {
      await navigator.clipboard.writeText(inp.value);
      toast(t('copiado'));
    } catch (e) {
      inp.select();
      try { document.execCommand('copy'); toast(t('copiado')); } catch (e2) { toast(t('nocopia')); }
    }
  });

  $$('dialog').forEach(d => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.hasAttribute('data-cerrar')) d.close(); });
    d.addEventListener('close', () => { if (d.id === 'dlg-vista') $('#frame-movil').src = 'about:blank'; });
  });

  // ---------- inicio ----------
  try { const u = localStorage.getItem('cartas-virtuales:ui'); if (u === 'es' || u === 'pt') UI = u; } catch (e) { /* nada */ }
  const c = guardado.comun || {};
  if (c.p === 'flores') form.p.value = 'flores';
  form.para.value = c.para || '';
  form.de.value = c.de || '';
  form.l.value = c.l === 'pt' || c.l === 'es' ? c.l : UI;
  aplicarIdioma(UI);
  pintarCampos();
  tarjetas3D();
  if (enEscritorio()) actualizarPrevia();
})();
