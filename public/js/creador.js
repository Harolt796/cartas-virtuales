/* ==========================================================
   Cartas Virtuales · Akinori796 — galería y editor
   ========================================================== */
(function () {
  'use strict';

  // ---------- plantillas ----------
  // estado: 'pronto' aparece como "Próximamente"
  const INFO = [
    { id: 'rosa', e: '🌹', grande: true, oc: ['amor', 'aniversario', 'perdon'], fondo: 'radial-gradient(circle at 50% 45%,#7a0f2b,#1a040c 70%)', capas: [['🌹', 'latir c'], ['✨', 'flotar a'], ['🫧', 'subir b']],
      n: { es: 'Rosa Eterna', pt: 'Rosa Eterna' }, d: { es: 'Una rosa bajo una cúpula de cristal. Gírala y toca los pétalos que flotan: cada uno guarda un mensaje. Al final la cúpula se abre y florece.', pt: 'Uma rosa sob uma redoma de vidro. Gire e toque nas pétalas que flutuam: cada uma guarda uma mensagem. No final a redoma se abre e ela floresce.' },
      t: { es: ['👆 Tocar pétalos', '🔄 Girar', '🌸 Florece'], pt: ['👆 Tocar pétalas', '🔄 Girar', '🌸 Floresce'] }, nuevo: true },
    { id: 'universo', e: '🌌', grande: true, oc: ['amor', 'aniversario', 'amistad'], fondo: 'radial-gradient(circle at 50% 50%,#5b2a86,#0b0420 72%)', capas: [['💫', 'girar c'], ['⭐', 'flotar a'], ['🌙', 'flotar b']],
      n: { es: 'Universo Mágico', pt: 'Universo Mágico' }, d: { es: 'Un viaje por una galaxia con 5 paradas y mini juegos. Cada recuerdo aparece en una carta flotante y al final su nombre se escribe con estrellas.', pt: 'Uma viagem por uma galáxia com 5 paradas e mini jogos. Cada lembrança aparece numa carta flutuante e no final o nome é escrito com estrelas.' },
      t: { es: ['🎮 5 mini juegos', '✨ Partículas', '🎆 Fuegos'], pt: ['🎮 5 mini jogos', '✨ Partículas', '🎆 Fogos'] } },
    { id: 'pastel', e: '🎂', oc: ['cumple'], fondo: 'linear-gradient(180deg,#2a1036,#140a1c)', capas: [['🎂', 'latir c'], ['🎈', 'subir a'], ['🕯️', 'flotar b']],
      n: { es: 'Pastel de Cumpleaños', pt: 'Bolo de Aniversário' }, d: { es: 'Enciende las velas una por una, pide un deseo y sopla de verdad al micrófono. Después revienta los globos para leer los deseos.', pt: 'Acenda as velas uma por uma, faça um pedido e assopre de verdade no microfone. Depois estoure os balões para ler os desejos.' },
      t: { es: ['🕯️ Encender', '🎤 Soplar', '🎈 Reventar'], pt: ['🕯️ Acender', '🎤 Assoprar', '🎈 Estourar'] }, nuevo: true },
    { id: 'regalo', e: '🎁', oc: ['cumple', 'gracias', 'amistad', 'amor'], fondo: 'linear-gradient(160deg,#16205a,#0a0f24)', capas: [['🎁', 'latir c'], ['🎀', 'flotar a'], ['✨', 'subir b']],
      n: { es: 'Caja de Regalo', pt: 'Caixa de Presente' }, d: { es: 'Jala el lazo hacia arriba hasta que se desate. La tapa sale volando, sale un rayo de luz y aparecen sorpresas con tus mensajes.', pt: 'Puxe o laço para cima até ele desatar. A tampa sai voando, sai um raio de luz e aparecem surpresas com suas mensagens.' },
      t: { es: ['🎀 Jalar el lazo', '✨ Sorpresas', '🎉 Confeti'], pt: ['🎀 Puxar o laço', '✨ Surpresas', '🎉 Confete'] }, nuevo: true },
    { id: 'flores', e: '🌻', oc: ['amistad', 'gracias', 'amor'], fondo: 'linear-gradient(180deg,#160a3a 0%,#3a1a6b 50%,#ff8a3d 74%,#1f3d17 75%)', capas: [['🌻', 'latir c'], ['🪐', 'girar a'], ['🌻', 'flotar b']],
      n: { es: 'Flores Amarillas', pt: 'Flores Amarelas' }, d: { es: 'Un jardín de girasoles que crece bajo la luna y 4 planetas con mensajes escondidos. Al final, un girasol gigante y lluvia de pétalos.', pt: 'Um jardim de girassóis que cresce sob a lua e 4 planetas com mensagens escondidas. No final, um girassol gigante e chuva de pétalas.' },
      t: { es: ['🪐 Visitar planetas', '🌻 Jardín 3D'], pt: ['🪐 Visitar planetas', '🌻 Jardim 3D'] } },
    { id: 'globos', e: '🎈', oc: ['cumple', 'amistad'], fondo: 'linear-gradient(180deg,#ff9a62,#7b2ff7)', capas: [['🎈', 'subir c'], ['🎈', 'subir a'], ['🏙️', 'b']],
      n: { es: 'Globos al Atardecer', pt: 'Balões no Pôr do Sol' }, d: { es: 'Globos que suben sobre una ciudad al atardecer. Revienta cada uno para soltar su mensaje.', pt: 'Balões subindo sobre uma cidade no pôr do sol. Estoure cada um para soltar sua mensagem.' }, t: { es: ['🎈 Reventar'], pt: ['🎈 Estourar'] }, nuevo: true },
    { id: 'linternas', e: '🏮', oc: ['amor', 'gracias', 'perdon'], fondo: 'linear-gradient(180deg,#0b1a3a,#1d0f2e)', capas: [['🏮', 'subir c'], ['🏮', 'subir a'], ['✨', 'flotar b']],
      n: { es: 'Linternas Flotantes', pt: 'Lanternas Flutuantes' }, d: { es: 'Suelta linternas sobre un lago de noche. Al final, cientos de linternas escriben su nombre.', pt: 'Solte lanternas sobre um lago à noite. No final, centenas de lanternas escrevem o nome.' }, t: { es: ['🏮 Soltar'], pt: ['🏮 Soltar'] }, nuevo: true },
    { id: 'estrellas', e: '✨', oc: ['amor', 'amistad', 'aniversario'], fondo: 'radial-gradient(circle at 30% 30%,#1b2a6b,#05061a 70%)', capas: [['⭐', 'flotar c'], ['✨', 'flotar a'], ['🌠', 'caer b']],
      n: { es: 'Constelaciones', pt: 'Constelações' }, d: { es: 'Dibuja con el dedo uniendo estrellas para formar constelaciones con sus iniciales.', pt: 'Desenhe com o dedo ligando estrelas para formar constelações com as iniciais.' }, t: { es: ['✍️ Dibujar'], pt: ['✍️ Desenhar'] }, nuevo: true },
    { id: 'cuento', e: '📚', grande: true, oc: ['amor', 'amistad', 'aniversario', 'cumple'], fondo: 'linear-gradient(160deg,#2d5c8f,#3a1747)', capas: [['📚', 'latir c'], ['🧸', 'flotar a'], ['⛵', 'subir b']],
      n: { es: 'Cuento Animado', pt: 'Conto Animado' }, d: { es: 'Un libro de cuentos mágico: en cada página la escena se levanta en 3D y ustedes dos son los protagonistas. Saluda, navega, pide deseos y enciende su hogar.', pt: 'Um livro de contos mágico: em cada página a cena se levanta em 3D e vocês dois são os protagonistas. Cumprimente, navegue, faça pedidos e acenda o lar.' }, t: { es: ['📄 Pasar páginas', '👆 Tocar'], pt: ['📄 Virar páginas', '👆 Tocar'] }, nuevo: true },
    { id: 'libro', e: '📖', oc: ['amor', 'aniversario', 'gracias'], fondo: 'linear-gradient(160deg,#3b2414,#140b06)', capas: [['📖', 'latir c'], ['🏰', 'flotar a'], ['✨', 'subir b']],
      n: { es: 'Libro Pop-up', pt: 'Livro Pop-up' }, d: { es: 'Un libro 3D: pasa las páginas y las figuras de papel se levantan con cada recuerdo.', pt: 'Um livro 3D: vire as páginas e as figuras de papel se levantam com cada lembrança.' }, t: { es: ['📄 Pasar páginas'], pt: ['📄 Virar páginas'] }, nuevo: true },
    { id: 'botella', e: '🍾', oc: ['amor', 'perdon', 'amistad'], fondo: 'linear-gradient(180deg,#ffb36b 0%,#ff6f91 40%,#1e5a8a 62%,#0c2f4e)', capas: [['🍾', 'flotar c'], ['🌊', 'flotar a'], ['☀️', 'b']],
      n: { es: 'Botella en el Mar', pt: 'Garrafa no Mar' }, d: { es: 'Una botella llega con las olas. Destápala y desenrolla el pergamino.', pt: 'Uma garrafa chega com as ondas. Abra e desenrole o pergaminho.' }, t: { es: ['🌊 Olas', '📜 Pergamino'], pt: ['🌊 Ondas', '📜 Pergaminho'] }, nuevo: true },
    { id: 'arbol', e: '🌸', oc: ['aniversario', 'gracias', 'amor'], fondo: 'linear-gradient(180deg,#ffd6e8,#7a4b8c 70%,#2a1838)', capas: [['🌸', 'caer c'], ['🌳', 'latir a'], ['🌸', 'caer b']],
      n: { es: 'Árbol de Recuerdos', pt: 'Árvore de Lembranças' }, d: { es: 'Riega el árbol para que crezca y toca sus frutos para leer cada recuerdo. Al final florece como un cerezo.', pt: 'Regue a árvore para ela crescer e toque nos frutos para ler cada lembrança. No final floresce como uma cerejeira.' }, t: { es: ['💧 Regar', '🍎 Frutos'], pt: ['💧 Regar', '🍎 Frutos'] }, nuevo: true },
    { id: 'arcade', e: '🕹️', oc: ['amistad', 'cumple', 'amor'], fondo: 'linear-gradient(180deg,#1a1a2e,#0f0f1a)', capas: [['👾', 'flotar c'], ['💖', 'latir a'], ['🕹️', 'b']],
      n: { es: 'Arcade Retro', pt: 'Arcade Retrô' }, d: { es: 'Un mini juego pixel art: junta corazones, pasa 3 niveles y gana para ver el mensaje.', pt: 'Um mini jogo em pixel art: junte corações, passe 3 fases e ganhe para ver a mensagem.' }, t: { es: ['🎮 Jugar'], pt: ['🎮 Jogar'] }, nuevo: true }
  ];
  const EMOJIS = ['💌', '❤️', '🌹', '🌻', '🎂', '🎁', '✨', '🦋', '🌙', '🐻', '🎉', '💍', '🕊️', '🍀', '🎮', '🌸'];
  // canciones originales (generadas en el navegador por js/musica.js) + las 2 canciones en mp3
  const DUR = { estelar: '3:02', girasoles: '2:20', vals: '1:55', fiesta: '1:54', sorpresa: '2:09', atardecer: '2:44', linternas: '3:12', noche: '3:30', papel: '2:29', brisa: '1:55', primavera: '2:14', arcade: '2:05', cuento: '2:00' };
  const MUSICAS = Object.keys(DUR).map(id => ({ id, gen: true }))
    .concat([
      { id: 'universo', e: '🎧', es: 'Universo (canción)', pt: 'Universo (canção)', src: 'assets/musica-universo.mp3' },
      { id: 'flores', e: '🎧', es: 'Flores (canción)', pt: 'Flores (canção)', src: 'assets/musica-flores.mp3' },
      { id: 'no', e: '🔇', es: 'Sin música', pt: 'Sem música' }
    ]);
  function infoMusica(m) {
    if (!m.gen) return m;
    const st = window.MusicaCartas && window.MusicaCartas.ESTILOS[m.id];
    return Object.assign({}, m, { e: st ? st.e : '🎵', es: st ? st.es : m.id, pt: st ? st.pt : m.id, d: { es: 'Original · ' + DUR[m.id] + ' min', pt: 'Original · ' + DUR[m.id] + ' min' } });
  }

  const I18N = {
    es: {
      'marca': 'Cartas Virtuales', 'nav.gal': 'Plantillas', 'nav.como': 'Cómo funciona',
      'hero.chip': '✨ Experiencias 3D · gratis', 'hero.a': 'Regala una carta', 'hero.b': 'que se vive',
      'hero.p': 'Elige una experiencia, escribe tus mensajes y comparte un link. Quien la abra tocará, soplará y jugará hasta descubrir su nombre escrito con estrellas.',
      'hero.cta': 'Elegir mi carta ↓', 'hero.demo': '▶ Ver un ejemplo', 'hero.d1': 'para crearla', 'hero.d2': 'registros', 'hero.d3': 'privada', 'hero.para': 'Para ti',
      'g.h': 'Elige tu experiencia', 'g.p': 'Toca una para verla en vivo. Todas empiezan con el sobre 3D y terminan con su nombre en estrellas.',
      'todas': 'Todas', 'nuevo': 'NUEVO', 'pronto': 'Próximamente', 'ver': 'Ver en vivo',
      'd.usar': '💌 Usar esta carta', 'd.full': '⛶ Pantalla completa',
      'e.cambiar': 'Cambiar plantilla',
      's1': 'Ocasión', 's2': 'Nombres', 's3': 'Mensajes', 's4': 'Estilo',
      'p1.h': '¿Para qué ocasión?', 'p1.p': 'Te damos los textos listos y los colores. Después puedes cambiarlos.',
      'p2.h': '¿Para quién es?', 'p2.p': 'Su nombre aparece en el sobre y al final se escribe con estrellas.',
      'g.f': '👩 Mujer', 'g.m': '👨 Hombre', 'g.a': 'Así los personajes y las frases de la historia se adaptan.', 'f.para': 'Para (quien la recibe)', 'f.de': 'De (tu nombre)', 'f.de.a': 'Tu inicial va en el sello de cera.', 'ph.para': 'Ej: María', 'ph.de': 'Ej: Juan', 'f.l': 'Idioma de la carta',
      'p3.h': 'Escribe tus mensajes', 'p3.p': 'Lo que dejes vacío usa el texto de ejemplo (en gris).', 'b.ejemplo': '✍️ Copiar el ejemplo para editarlo',
      'f.t': 'Título grande del final', 'f.m': 'Mensaje final', 'f.o': 'Firma', 'h.h': (n) => `Los ${n} mensajes escondidos`, 'h.n': (i) => `Mensaje ${i}`, 'h.t': 'Título', 'h.x': 'Texto',
      'p4.h': 'Dale tu estilo', 'p4.p': 'Color, un emoji y la música que suena al abrirla.', 'f.k': 'Color', 'f.e': 'Emoji de la carta', 'f.a': 'Música', 'k.auto': 'Según la ocasión',
      'b.atras': '← Atrás', 'b.sig': 'Siguiente →', 'b.crear': '💌 Crear mi carta', 'b.vista': '👀 Ver', 'b.recargar': '↻ Ver desde el inicio',
      'r.h': '¡Tu carta está lista!', 'r.p': 'Envía este link. La carta viaja dentro del link: no guardamos nada en ningún servidor.',
      'r.copiar': 'Copiar', 'r.share': 'Compartir…', 'r.abrir': 'Abrir carta ↗', 'r.qr': '⬇ QR', 'r.historia': '⬇ Imagen para historias',
      'r.nota': '⚠️ Quien tenga el link puede ver la carta. Si cambias algo, crea un link nuevo.', 'r.otra': '✏️ Editar mensajes',
      'c.h': 'Cómo funciona', 'c1.h': 'Un sobre de verdad', 'c1.p': 'Llega volando con su nombre y tu inicial en un sello de cera. Al tocarlo se rompe y empieza la magia.',
      'c2.h': 'Se juega', 'c2.p': 'Tocar, arrastrar, soplar, girar: cada carta tiene su propia forma de descubrir los mensajes.',
      'c3.h': 'Privada', 'c3.p': 'Sin cuentas ni base de datos: el mensaje va dentro del link.',
      'c4.h': 'En cualquier celular', 'c4.p': 'Se adapta sola: en celulares sencillos baja los efectos para que vaya fluida.',
      'pie': 'Hecho por Akinori796', 'copiado': '¡Link copiado! 📋', 'nocopia': 'Selecciona el link y cópialo a mano',
      'wa': (para) => para ? `💌 ${para}, te envié una carta especial. Ábrela aquí:` : '💌 Te envié una carta especial. Ábrela aquí:',
      'hist.1': 'Tienes una carta', 'hist.2': 'Escanea el código para abrirla', 'hist.para': 'Para', 'falta': 'Escribe para quién es la carta 💌'
    },
    pt: {
      'marca': 'Cartas Virtuais', 'nav.gal': 'Modelos', 'nav.como': 'Como funciona',
      'hero.chip': '✨ Experiências 3D · grátis', 'hero.a': 'Dê de presente uma carta', 'hero.b': 'que se vive',
      'hero.p': 'Escolha uma experiência, escreva suas mensagens e compartilhe um link. Quem abrir vai tocar, assoprar e jogar até descobrir o próprio nome escrito com estrelas.',
      'hero.cta': 'Escolher minha carta ↓', 'hero.demo': '▶ Ver um exemplo', 'hero.d1': 'para criar', 'hero.d2': 'cadastros', 'hero.d3': 'privada', 'hero.para': 'Para você',
      'g.h': 'Escolha sua experiência', 'g.p': 'Toque em uma para ver ao vivo. Todas começam com o envelope 3D e terminam com o nome em estrelas.',
      'todas': 'Todas', 'nuevo': 'NOVO', 'pronto': 'Em breve', 'ver': 'Ver ao vivo',
      'd.usar': '💌 Usar esta carta', 'd.full': '⛶ Tela cheia',
      'e.cambiar': 'Trocar modelo',
      's1': 'Ocasião', 's2': 'Nomes', 's3': 'Mensagens', 's4': 'Estilo',
      'p1.h': 'Para qual ocasião?', 'p1.p': 'Damos os textos prontos e as cores. Depois você pode mudar.',
      'p2.h': 'Para quem é?', 'p2.p': 'O nome aparece no envelope e no final é escrito com estrelas.',
      'g.f': '👩 Mulher', 'g.m': '👨 Homem', 'g.a': 'Assim os personagens e as frases da história se adaptam.', 'f.para': 'Para (quem recebe)', 'f.de': 'De (seu nome)', 'f.de.a': 'Sua inicial vai no selo de cera.', 'ph.para': 'Ex: Maria', 'ph.de': 'Ex: João', 'f.l': 'Idioma da carta',
      'p3.h': 'Escreva suas mensagens', 'p3.p': 'O que ficar vazio usa o texto de exemplo (em cinza).', 'b.ejemplo': '✍️ Copiar o exemplo para editar',
      'f.t': 'Título grande do final', 'f.m': 'Mensagem final', 'f.o': 'Assinatura', 'h.h': (n) => `As ${n} mensagens escondidas`, 'h.n': (i) => `Mensagem ${i}`, 'h.t': 'Título', 'h.x': 'Texto',
      'p4.h': 'Dê o seu estilo', 'p4.p': 'Cor, um emoji e a música que toca ao abrir.', 'f.k': 'Cor', 'f.e': 'Emoji da carta', 'f.a': 'Música', 'k.auto': 'Pela ocasião',
      'b.atras': '← Voltar', 'b.sig': 'Próximo →', 'b.crear': '💌 Criar minha carta', 'b.vista': '👀 Ver', 'b.recargar': '↻ Ver do começo',
      'r.h': 'Sua carta está pronta!', 'r.p': 'Envie este link. A carta viaja dentro do link: não salvamos nada em servidor.',
      'r.copiar': 'Copiar', 'r.share': 'Compartilhar…', 'r.abrir': 'Abrir carta ↗', 'r.qr': '⬇ QR', 'r.historia': '⬇ Imagem para stories',
      'r.nota': '⚠️ Quem tiver o link pode ver a carta. Se mudar algo, crie um link novo.', 'r.otra': '✏️ Editar mensagens',
      'c.h': 'Como funciona', 'c1.h': 'Um envelope de verdade', 'c1.p': 'Chega voando com o nome da pessoa e sua inicial num selo de cera. Ao tocar, ele quebra e começa a mágica.',
      'c2.h': 'Dá para jogar', 'c2.p': 'Tocar, arrastar, assoprar, girar: cada carta tem seu jeito de revelar as mensagens.',
      'c3.h': 'Privada', 'c3.p': 'Sem contas nem banco de dados: a mensagem vai dentro do link.',
      'c4.h': 'Em qualquer celular', 'c4.p': 'Se adapta sozinha: em celulares simples reduz os efeitos para ficar fluida.',
      'pie': 'Feito por Akinori796', 'copiado': 'Link copiado! 📋', 'nocopia': 'Selecione o link e copie manualmente',
      'wa': (para) => para ? `💌 ${para}, te enviei uma carta especial. Abra aqui:` : '💌 Te enviei uma carta especial. Abra aqui:',
      'hist.1': 'Você tem uma carta', 'hist.2': 'Escaneie o código para abrir', 'hist.para': 'Para', 'falta': 'Escreva para quem é a carta 💌'
    }
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const form = $('#form');
  const GUARDA = 'cartas-virtuales:v3';
  let UI = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'es';
  const t = (k, ...a) => { const v = I18N[UI][k]; return typeof v === 'function' ? v(...a) : (v != null ? v : k); };
  const info = id => INFO.find(i => i.id === id);
  let paso = 0, filtro = 'todas', avisado = false;

  // ---------- micro sonidos de la interfaz ----------
  let actx = null;
  function sonido(tipo) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), n = actx.currentTime;
      const f = { click: [900, .05, .04], elegir: [660, .14, .06], listo: [880, .3, .07] }[tipo] || [700, .08, .04];
      o.type = 'triangle'; o.frequency.setValueAtTime(f[0], n); o.frequency.exponentialRampToValueAtTime(f[0] * 1.5, n + f[1]);
      g.gain.setValueAtTime(f[2], n); g.gain.exponentialRampToValueAtTime(.0001, n + f[1]);
      o.connect(g); g.connect(actx.destination); o.start(n); o.stop(n + f[1] + .02);
      if (tipo === 'listo') setTimeout(() => sonido('elegir'), 120);
    } catch (e) { /* sin audio */ }
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) { /* nada */ }
  }

  // ---------- estado ----------
  let estado = { p: 'rosa', c: 'amor', l: UI, para: '', de: '', gp: '', gd: '', a: '', k: '', e: '', textos: {} };
  try { const g = JSON.parse(localStorage.getItem(GUARDA)); if (g && g.p) estado = Object.assign(estado, g); } catch (e) { /* nada */ }
  const clave = () => `${estado.p}:${estado.c}`;
  const textos = () => estado.textos[clave()] || (estado.textos[clave()] = { t: '', m: '', o: '', h: [] });
  const guardar = () => { try { localStorage.setItem(GUARDA, JSON.stringify(estado)); } catch (e) { /* nada */ } };
  const musica = () => estado.a || Carta.MUSICA_DEF[estado.p];
  function datos() {
    const x = textos();
    return { p: estado.p, c: estado.c, l: estado.l, para: estado.para, de: estado.de, gp: estado.gp || '', gd: estado.gd || '', a: musica(), k: estado.k, e: estado.e, t: x.t, m: x.m, o: x.o, h: x.h };
  }

  // ---------- galería ----------
  function pintarFiltros() {
    const cont = $('#filtros'); cont.textContent = '';
    ['todas', ...Carta.OCASIONES].forEach(c => {
      const b = el('button', 'filtro' + (filtro === c ? ' activo' : ''), c === 'todas' ? '✨ ' + t('todas') : `${Carta.TEMAS[c].emoji} ${Carta.textos(c, UI).nombre}`);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(filtro === c));
      b.addEventListener('click', () => { filtro = c; sonido('click'); pintarFiltros(); pintarGaleria(); });
      cont.appendChild(b);
    });
  }
  function miniEscena(i) {
    const m = el('div', 'mini');
    m.style.background = i.fondo;
    m.appendChild(el('div', 'mini-estrellas'));
    i.capas.forEach(([e, cls]) => m.appendChild(el('span', 'capa ' + cls, e)));
    return m;
  }
  function pintarGaleria() {
    const cont = $('#bento'); cont.textContent = '';
    INFO.filter(i => filtro === 'todas' || i.oc.includes(filtro)).forEach((i, n) => {
      const pronto = i.estado === 'pronto';
      const card = el('button', 'tpl' + (i.grande ? ' grande' : '') + (pronto ? ' pronto' : ''));
      card.type = 'button';
      card.style.setProperty('--d', n * 40 + 'ms');
      card.appendChild(miniEscena(i));
      const txt = el('div', 'tpl-txt');
      txt.appendChild(el('h3', null, `${i.e} ${i.n[UI]}`));
      txt.appendChild(el('p', null, i.d[UI]));
      const tags = el('div', 'tpl-tags');
      i.t[UI].forEach(x => tags.appendChild(el('span', null, x)));
      txt.appendChild(tags);
      card.appendChild(txt);
      if (i.nuevo) card.appendChild(el('span', 'tpl-badge', t('nuevo')));
      if (pronto) card.appendChild(el('span', 'tpl-badge gris', t('pronto')));
      else card.appendChild(el('span', 'tpl-ver', '▶ ' + t('ver')));
      card.disabled = pronto;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 8}deg`);
        card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
        card.style.setProperty('--mx', `${(e.clientX - r.left) / r.width * 100}%`);
        card.style.setProperty('--my', `${(e.clientY - r.top) / r.height * 100}%`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
      if (!pronto) card.addEventListener('click', () => abrirDetalle(i));
      cont.appendChild(card);
    });
  }
  function abrirDetalle(i) {
    sonido('elegir');
    $('#det-emoji').textContent = i.e;
    $('#det-nombre').textContent = i.n[UI];
    $('#det-desc').textContent = i.d[UI];
    const tags = $('#det-tags'); tags.textContent = '';
    i.t[UI].forEach(x => tags.appendChild(el('li', null, x)));
    $('#frame-det').src = `ver/?demo=${i.id}&vista`;
    $('#det-full').href = `ver/?demo=${i.id}`;
    $('#det-usar').onclick = () => { $('#dlg-detalle').close(); usar(i.id); };
    $('#dlg-detalle').showModal();
  }
  function usar(id) {
    sonido('listo');
    if (estado.p !== id) {
      estado.p = id;
      const def = Carta.OCASION_DEF[id];
      if (def && !estado._cElegida) estado.c = def;
    }
    guardar();
    $('#editor').hidden = false;
    pintarCabecera();
    irA(0);
    $('#editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function pintarCabecera() {
    const i = info(estado.p);
    const c = $('#ed-plantilla'); c.textContent = '';
    c.append(el('span', 'ed-e', i.e), el('b', null, i.n[UI]));
  }

  // ---------- editor: ocasiones ----------
  function pintarOcasiones() {
    const cont = $('#ocasiones'); cont.textContent = '';
    const recomendadas = info(estado.p).oc;
    Carta.OCASIONES.forEach(c => {
      const tema = Carta.TEMAS[c];
      const lbl = el('label', 'ocasion');
      lbl.style.setProperty('--a', tema.a); lbl.style.setProperty('--b', tema.b);
      const inp = el('input'); inp.type = 'radio'; inp.name = 'c'; inp.value = c; inp.checked = estado.c === c;
      lbl.append(inp, el('span', 'o-ico', tema.emoji), el('span', 'o-nom', Carta.textos(c, UI).nombre), el('span', 'o-ej', '“' + Carta.textos(c, estado.l).t + '”'));
      if (recomendadas.includes(c)) lbl.appendChild(el('span', 'o-rec', '★'));
      cont.appendChild(lbl);
    });
  }

  // ---------- editor: mensajes ----------
  function pintarMensajes() {
    const base = Carta.textos(estado.c, estado.l), x = textos();
    form.t.placeholder = base.t; form.m.placeholder = base.m; form.o.placeholder = base.o;
    form.t.value = x.t; form.m.value = x.m; form.o.value = x.o;
    const n = Carta.PLANTILLAS[estado.p];
    $('#lbl-h').textContent = t('h.h', n);
    const lista = $('#lista-h'); lista.textContent = '';
    for (let i = 0; i < n; i++) {
      const caja = el('div', 'item-h');
      caja.appendChild(el('div', 'item-n', `${info(estado.p).e} ${t('h.n', i + 1)}`));
      const a = el('input'); a.name = `ht${i}`; a.maxLength = Carta.LIMITES.ht; a.placeholder = base.h[i][0]; a.value = (x.h[i] && x.h[i].t) || '';
      a.setAttribute('aria-label', `${t('h.n', i + 1)} · ${t('h.t')}`);
      const b = el('textarea'); b.name = `hx${i}`; b.maxLength = Carta.LIMITES.hx; b.rows = 2; b.placeholder = base.h[i][1]; b.value = (x.h[i] && x.h[i].x) || '';
      b.setAttribute('aria-label', `${t('h.n', i + 1)} · ${t('h.x')}`);
      [a, b].forEach(inp => {
        inp.addEventListener('focus', () => mostrarMock(i));
        inp.addEventListener('input', () => mostrarMock(i));
        inp.addEventListener('blur', () => setTimeout(() => { const f = document.activeElement; if (!f || !/^h[tx]/.test(f.name || '')) $('#msg-mock').hidden = true; }, 50));
      });
      caja.append(a, b);
      lista.appendChild(caja);
    }
    contador();
  }
  function leerMensajes() {
    const x = textos();
    x.t = form.t.value; x.m = form.m.value; x.o = form.o.value;
    x.h = $$('#lista-h .item-h').map(c => ({ t: c.querySelector('input').value, x: c.querySelector('textarea').value }));
  }
  const contador = () => { $('.contador[data-for="m"]').textContent = `${form.m.value.length} / ${Carta.LIMITES.m}`; };
  // la vista previa muestra el mensaje que estás escribiendo
  function mostrarMock(i) {
    const base = Carta.textos(estado.c, estado.l);
    const a = form[`ht${i}`], b = form[`hx${i}`];
    const mock = $('#msg-mock');
    mock.style.setProperty('--a', Carta.completar(datos()).tema.a);
    $('.mm-et', mock).textContent = `${info(estado.p).e} ${i + 1} / ${Carta.PLANTILLAS[estado.p]}`;
    $('.mm-h', mock).textContent = a.value || base.h[i][0];
    $('.mm-p', mock).textContent = b.value || base.h[i][1];
    mock.hidden = false;
  }

  // ---------- editor: estilo ----------
  function pintarEstilo() {
    const cc = $('#colores'); cc.textContent = '';
    const auto = el('button', 'color auto' + (estado.k === '' ? ' activo' : ''), t('k.auto'));
    auto.type = 'button'; auto.style.setProperty('--c', Carta.TEMAS[estado.c].a);
    auto.addEventListener('click', () => { estado.k = ''; sonido('click'); cambio(); pintarEstilo(); });
    cc.appendChild(auto);
    Carta.COLORES.forEach((col, i) => {
      const b = el('button', 'color' + (estado.k === String(i) ? ' activo' : ''));
      b.type = 'button'; b.style.setProperty('--c', col); b.setAttribute('aria-label', col);
      b.addEventListener('click', () => { estado.k = String(i); sonido('click'); cambio(); pintarEstilo(); });
      cc.appendChild(b);
    });
    const ce = $('#emojis'); ce.textContent = '';
    [''].concat(EMOJIS).forEach(e => {
      const b = el('button', 'emoji' + (estado.e === e ? ' activo' : ''), e || Carta.TEMAS[estado.c].emoji);
      b.type = 'button';
      if (!e) b.title = t('k.auto');
      b.addEventListener('click', () => { estado.e = e; sonido('click'); cambio(); pintarEstilo(); });
      ce.appendChild(b);
    });
    const cm = $('#musicas'); cm.textContent = '';
    const propia = Carta.MUSICA_DEF[estado.p];
    const lista = MUSICAS.map(infoMusica).sort((x, y) => (y.id === propia) - (x.id === propia));
    lista.forEach(m => {
      const lbl = el('label', 'musica' + (musica() === m.id ? ' activo' : '') + (m.id === propia ? ' propia' : ''));
      const inp = el('input'); inp.type = 'radio'; inp.name = 'a'; inp.value = m.id; inp.checked = musica() === m.id;
      const txt = el('span', 'm-txt'); txt.appendChild(el('b', null, m[UI]));
      if (m.d) txt.appendChild(el('small', null, (m.id === propia ? (UI === 'pt' ? '★ Deste modelo · ' : '★ De esta plantilla · ') : '') + m.d[UI]));
      lbl.append(inp, el('span', 'm-ico', m.e), txt);
      if (m.id !== 'no') {
        const play = el('button', 'm-play', '▶'); play.type = 'button'; play.setAttribute('aria-label', '▶ ' + m[UI]);
        play.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); probarMusica(m, play); });
        lbl.appendChild(play);
      }
      cm.appendChild(lbl);
    });
  }

  // prueba de música (archivo o generada)
  let prueba = null, botonPrueba = null;
  function pararPrueba() {
    if (!prueba) return;
    try { prueba.stop ? prueba.stop() : prueba.pause(); } catch (e) { /* nada */ }
    if (botonPrueba) botonPrueba.textContent = '▶';
    prueba = null; botonPrueba = null;
  }
  function probarMusica(m, btn) {
    if (botonPrueba === btn) { pararPrueba(); return; }
    pararPrueba();
    botonPrueba = btn; btn.textContent = '⏸';
    if (m.src) { prueba = new Audio(m.src); prueba.volume = .6; prueba.play().catch(() => {}); return; }
    if (!window.MusicaCartas) return;
    window.MusicaCartas.probar(m.id);
    prueba = { stop: () => window.MusicaCartas.parar() };
  }

  // ---------- pasos ----------
  function irA(n) {
    if (paso === 2) leerMensajes();
    if (paso === 1 && n > 1 && !estado.para.trim() && !avisado) { avisado = true; aviso(t('falta')); form.para.focus(); return; }
    pararPrueba();
    paso = Math.max(0, Math.min(4, n));
    $$('.paso').forEach(s => { s.hidden = Number(s.dataset.paso) !== paso; });
    $$('.pasos button').forEach((b, i) => {
      b.classList.toggle('activo', i === paso); b.classList.toggle('hecho', i < paso);
      b.setAttribute('aria-current', i === paso ? 'step' : 'false');
    });
    $('.pasos').hidden = paso === 4;
    $('#nav').hidden = paso === 4;
    $('#btn-atras').style.visibility = paso === 0 ? 'hidden' : 'visible';
    $('#btn-sig').textContent = paso === 3 ? t('b.crear') : t('b.sig');
    $('#msg-mock').hidden = true;
    if (paso === 0) pintarOcasiones();
    if (paso === 2) pintarMensajes();
    if (paso === 3) pintarEstilo();
    if (paso === 4) { sonido('listo'); mostrarListo(); }
    guardar();
    previa();
    const top = $('#editor').getBoundingClientRect().top + scrollY - 10;
    if (scrollY > top + 40) scrollTo({ top, behavior: 'smooth' });
  }

  // ---------- links y vista previa ----------
  async function crearLink(vista) {
    const u = new URL('ver/', location.href);
    u.search = vista ? '?vista' : '';
    u.hash = await Carta.codificar(datos());
    return u.toString();
  }
  const escritorio = () => matchMedia('(min-width: 1000px)').matches;
  let tPrevia = null, ultima = '';
  function previa(forzar) {
    if (!escritorio() || $('#editor').hidden) return;
    clearTimeout(tPrevia);
    tPrevia = setTimeout(async () => {
      const link = await crearLink(true);
      if (link === ultima && !forzar) return;
      ultima = link;
      $('#frame').src = link;
    }, forzar ? 0 : 1000);
  }
  function cambio() { guardar(); previa(); }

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
    const qr = pintarQR(link, $('#qr'));
    if (qr) $('#btn-qr').href = qr.toDataURL('image/png');
    await dibujarHistoria(link);
  }
  function hacerQR(link) { try { const q = qrcode(0, 'L'); q.addData(link, 'Byte'); q.make(); return q; } catch (e) { return null; } }
  function pintarQR(link, cont) {
    cont.textContent = '';
    const q = hacerQR(link);
    if (!q) { cont.textContent = '—'; return null; }
    const n = q.getModuleCount(), m = 4, esc = Math.max(4, Math.floor(640 / (n + m * 2))), lado = (n + m * 2) * esc;
    const c = el('canvas'); c.width = c.height = lado;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, lado, lado); g.fillStyle = '#1a0b2e';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + m) * esc, (y + m) * esc, esc, esc);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'QR');
    cont.appendChild(c);
    return c;
  }
  async function dibujarHistoria(link) {
    try { await Promise.race([document.fonts.load('120px "Great Vibes"'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* nada */ }
    const c = $('#historia'), g = c.getContext('2d');
    const W = 1080, H = 1920, tema = Carta.completar(datos()).tema, i = info(estado.p);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#0b0716'); gr.addColorStop(.55, '#2a0f4d'); gr.addColorStop(1, tema.c);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 260; k++) { g.globalAlpha = .3 + rnd() * .7; g.fillStyle = rnd() < .2 ? tema.b : '#fff'; g.beginPath(); g.arc(rnd() * W, rnd() * H, rnd() * 2.6 + .5, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    const br = g.createRadialGradient(W / 2, 560, 0, W / 2, 560, 420); br.addColorStop(0, tema.a + 'aa'); br.addColorStop(1, 'transparent');
    g.fillStyle = br; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '260px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.fillText(i.e, W / 2, 560);
    g.fillStyle = '#fff'; g.font = '600 54px Poppins, sans-serif';
    g.fillText(t('hist.1') + ' ' + tema.emoji, W / 2, 230);
    g.fillStyle = tema.b; g.font = '120px "Great Vibes", cursive';
    const nombre = estado.para.trim() ? `${t('hist.para')} ${estado.para.trim()}` : '💌';
    g.fillText(nombre.length > 18 ? nombre.slice(0, 18) + '…' : nombre, W / 2, 860);
    const q = hacerQR(link);
    if (q) {
      const n = q.getModuleCount(), lado = 560, esc = lado / (n + 8), qx = W / 2 - lado / 2, qy = 1010;
      g.fillStyle = '#fff'; redondo(g, qx - 20, qy - 20, lado + 40, lado + 40, 36); g.fill();
      g.fillStyle = '#1a0b2e';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect(qx + (x + 4) * esc, qy + (y + 4) * esc, Math.ceil(esc), Math.ceil(esc));
    }
    g.fillStyle = '#fff'; g.font = '500 44px Poppins, sans-serif'; g.fillText(t('hist.2'), W / 2, 1690);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '36px Poppins, sans-serif';
    g.fillText((location.host + location.pathname.replace(/\/[^/]*$/, '')) || 'akinori796.com.br/cartas', W / 2, 1800);
    $('#btn-historia').href = c.toDataURL('image/png');
  }
  function redondo(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  let tAviso = null;
  function aviso(msg) { const e = $('#toast'); e.textContent = msg; e.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => e.classList.remove('ver'), 2400); }

  // ---------- idioma ----------
  function aplicarIdioma(lang) {
    UI = lang;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'es';
    $$('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    $$('[data-ph]').forEach(e => { e.placeholder = t(e.dataset.ph); });
    $$('.idioma button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.title = lang === 'pt' ? 'Cartas Virtuais 💌 · Crie uma carta 3D interativa grátis' : 'Cartas Virtuales 💌 · Crea una carta 3D interactiva gratis';
    $('#btn-sig').textContent = paso === 3 ? t('b.crear') : t('b.sig');
    pintarFiltros(); pintarGaleria();
    if (!$('#editor').hidden) { pintarCabecera(); if (paso === 0) pintarOcasiones(); if (paso === 2) pintarMensajes(); if (paso === 3) pintarEstilo(); }
  }

  // ---------- sobre 3D de la portada ----------
  function sobrePortada() {
    const s = $('#hero-sobre');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { s.classList.add('abierto'); return; }
    const mover = (x, y) => { s.style.setProperty('--rx', `${y * -14}deg`); s.style.setProperty('--ry', `${x * 18}deg`); };
    addEventListener('pointermove', e => mover(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5));
    addEventListener('deviceorientation', e => { if (e.gamma != null) mover(Math.max(-.5, Math.min(.5, e.gamma / 45)), Math.max(-.5, Math.min(.5, (e.beta - 45) / 60))); });
    s.addEventListener('click', () => { s.classList.toggle('abierto'); sonido('elegir'); });
    setTimeout(() => s.classList.add('abierto'), 1400);
  }

  // ---------- eventos ----------
  form.addEventListener('change', e => {
    const n = e.target.name;
    if (n === 'c') { estado.c = e.target.value; estado._cElegida = true; sonido('click'); }
    else if (n === 'a') { estado.a = e.target.value; sonido('click'); pintarEstilo(); }
    else if (n === 'l') estado.l = e.target.value;
    else if (n === 'gp' || n === 'gd') { estado[n] = e.target.value; sonido('click'); }
    cambio();
  });
  form.addEventListener('input', e => {
    const n = e.target.name;
    if (n === 'para' || n === 'de') estado[n] = e.target.value;
    else if (paso === 2) { leerMensajes(); contador(); }
    cambio();
  });
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#btn-sig').click(); } });
  $('#btn-sig').addEventListener('click', () => { sonido('click'); irA(paso + 1); });
  $('#btn-atras').addEventListener('click', () => { sonido('click'); irA(paso - 1); });
  $$('.pasos button').forEach(b => b.addEventListener('click', () => irA(Number(b.dataset.ir))));
  $('#btn-otra').addEventListener('click', () => irA(2));
  $('#btn-cambiar').addEventListener('click', () => { $('#galeria').scrollIntoView({ behavior: 'smooth' }); });
  $('#btn-ejemplo').addEventListener('click', () => {
    const base = Carta.textos(estado.c, estado.l), x = textos();
    x.t = x.t || base.t; x.m = x.m || base.m; x.o = x.o || base.o;
    x.h = base.h.slice(0, Carta.PLANTILLAS[estado.p]).map((b, i) => ({ t: (x.h[i] && x.h[i].t) || b[0], x: (x.h[i] && x.h[i].x) || b[1] }));
    pintarMensajes(); cambio();
  });
  $('#btn-recargar').addEventListener('click', () => previa(true));
  $('#btn-vista').addEventListener('click', async () => {
    if (paso === 2) leerMensajes();
    $('#frame-movil').src = await crearLink(true);
    $('#dlg-vista').showModal();
  });
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.hasAttribute('data-cerrar')) d.close(); });
    d.addEventListener('close', () => { const f = d.querySelector('iframe'); if (f) f.src = 'about:blank'; });
  });
  $('#btn-copiar').addEventListener('click', async () => {
    const inp = $('#link');
    try { await navigator.clipboard.writeText(inp.value); aviso(t('copiado')); }
    catch (e) { inp.select(); try { document.execCommand('copy'); aviso(t('copiado')); } catch (e2) { aviso(t('nocopia')); } }
    sonido('elegir');
  });
  $$('.idioma button').forEach(b => b.addEventListener('click', () => {
    aplicarIdioma(b.dataset.lang);
    try { localStorage.setItem('cartas-virtuales:ui', b.dataset.lang); } catch (e) { /* nada */ }
  }));

  // ---------- inicio ----------
  try { const u = localStorage.getItem('cartas-virtuales:ui'); if (u === 'es' || u === 'pt') UI = u; } catch (e) { /* nada */ }
  form.para.value = estado.para; form.de.value = estado.de; form.gp.value = estado.gp || ''; form.gd.value = estado.gd || ''; form.l.value = estado.l || UI;
  aplicarIdioma(UI);
  sobrePortada();
  // ?p=rosa abre el editor con esa plantilla
  const pedida = new URLSearchParams(location.search).get('p');
  if (pedida && info(pedida) && info(pedida).estado !== 'pronto') usar(pedida);
})();
