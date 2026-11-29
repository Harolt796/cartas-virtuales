/* ==========================================================
   Cartas Virtuales · Akinori796
   Datos compartidos: guardar la carta dentro del link, leerla,
   límites de texto, ocasiones con textos listos (es / pt).
   La carta viaja en el "#" del link: nunca llega al servidor.
   ========================================================== */
(function () {
  'use strict';

  const LIMITES = { para: 40, de: 40, t: 40, o: 80, m: 400, ht: 60, hx: 240 };
  // plantilla → cuántos mensajes usa
  const PLANTILLAS = { universo: 5, flores: 4, rosa: 5, pastel: 3, regalo: 3, globos: 5, linternas: 4, estrellas: 3, libro: 4, botella: 3, arbol: 4, arcade: 3, cuento: 5 };
  // música y ocasión por defecto de cada plantilla
  // cada plantilla tiene su propia canción (generada por el compositor)
  const MUSICA_DEF = { universo: 'estelar', flores: 'girasoles', rosa: 'vals', pastel: 'fiesta', regalo: 'sorpresa', globos: 'atardecer', linternas: 'linternas', estrellas: 'noche', libro: 'papel', botella: 'brisa', arbol: 'primavera', arcade: 'arcade', cuento: 'cuento' };
  const OCASION_DEF = { flores: 'amistad', pastel: 'cumple', globos: 'cumple', arcade: 'amistad' };
  // colores que la persona puede elegir para su carta
  const COLORES = ['#ff4d6d', '#ffcc00', '#ff7a00', '#00d1b2', '#3a86ff', '#a78bfa', '#f72585', '#7cff6b'];
  const OCASIONES = ['amor', 'amistad', 'cumple', 'aniversario', 'gracias', 'perdon'];
  const MUSICAS = ['estelar', 'girasoles', 'vals', 'fiesta', 'sorpresa', 'atardecer', 'linternas', 'noche', 'papel', 'brisa', 'primavera', 'arcade', 'cuento', 'universo', 'flores', 'no'];
  const MUSICA_VIEJA = { cajita: null, chip: 'arcade' };

  // Colores de cada ocasión (los usan las escenas 3D)
  const TEMAS = {
    amor:        { emoji: '❤️', a: '#ff4d6d', b: '#ffd36b', c: '#b5179e' },
    amistad:     { emoji: '🌻', a: '#ffcc00', b: '#00c2ff', c: '#ff66cc' },
    cumple:      { emoji: '🎂', a: '#ff7a00', b: '#7cff6b', c: '#3a86ff' },
    aniversario: { emoji: '💍', a: '#ff2e63', b: '#ffd700', c: '#8338ec' },
    gracias:     { emoji: '🙏', a: '#00d1b2', b: '#ffd36b', c: '#4361ee' },
    perdon:      { emoji: '🕊️', a: '#a78bfa', b: '#bde0fe', c: '#f72585' }
  };

  // ---------- textos listos por ocasión ----------
  const T = {
    es: {
      amor: {
        nombre: 'Amor', t: 'Te Quiero', o: 'Con todo mi amor ❤️',
        m: 'Gracias por ser la persona más especial de mi universo entero. Cada día contigo es mi recuerdo favorito.',
        h: [
          ['El día que te conocí', 'Desde ese momento algo cambió en mí. Tu sonrisa fue el comienzo de todo.'],
          ['Nuestro primer momento', 'Cada segundo a tu lado se volvió un recuerdo que guardo con todo mi corazón.'],
          ['Aventuras juntos', 'No importa el lugar: contigo todo se convierte en una historia bonita.'],
          ['Lo que más me gusta de ti', 'Tu forma de mirar, de reír y de hacer que todo esté bien.'],
          ['Y esto es solo el comienzo', 'Te quiero más de lo que las palabras pueden decir.']
        ]
      },
      amistad: {
        nombre: 'Amistad', t: 'Gracias, amig@', o: 'Feliz Día del Amor y la Amistad 🌻',
        m: 'Te regalo este universo entero, lleno de flores amarillas y estrellas, porque alguien tan especial como tú merece algo infinito.',
        h: [
          ['Amarillo como el Sol', 'Gracias por iluminar mis días con tu amistad.'],
          ['Azul como el Cielo', 'Nuestra amistad es tan grande e infinita como el universo.'],
          ['Rosa como una Flor', 'Eres una persona única y especial. ¡Sonríe siempre!'],
          ['Verde como la Vida', 'Gracias por traer tanta energía positiva a mi vida.'],
          ['Para siempre', 'Pase lo que pase, aquí voy a estar para ti.']
        ]
      },
      cumple: {
        nombre: 'Cumpleaños', t: '¡Feliz Cumple!', o: '¡Que cumplas muchos más! 🎂',
        m: 'Hoy el universo entero celebra que existes. Que este nuevo año te traiga todo lo que sueñas y mucho más.',
        h: [
          ['Un año más brillando', 'Cada año que pasa te vuelves más increíble.'],
          ['Mis deseos para ti', 'Salud, risas, aventuras y gente bonita a tu alrededor.'],
          ['Lo que te hace único', 'Tu forma de ser hace que el mundo sea un lugar mejor.'],
          ['Recuerdos contigo', 'Gracias por cada momento que compartimos.'],
          ['¡Hoy es tu día!', 'Celébralo en grande, te lo mereces todo.']
        ]
      },
      aniversario: {
        nombre: 'Aniversario', t: 'Feliz Aniversario', o: 'Por muchos años más juntos 💍',
        m: 'Otro año a tu lado y sigo eligiéndote todos los días. Gracias por construir esta historia conmigo.',
        h: [
          ['Donde empezó todo', 'Nunca imaginé que ese día iba a cambiar mi vida para siempre.'],
          ['Lo que hemos vivido', 'Risas, viajes, abrazos y también días difíciles que superamos juntos.'],
          ['Lo que aprendí contigo', 'Que el amor se cuida, se riega y crece cada día.'],
          ['Mi lugar favorito', 'Es cualquier lugar donde estés tú.'],
          ['Lo que viene', 'Todavía nos quedan muchísimas páginas por escribir.']
        ]
      },
      gracias: {
        nombre: 'Gracias', t: 'Gracias', o: 'Con cariño y gratitud 🙏',
        m: 'Hay personas que hacen la vida más bonita solo por estar. Tú eres una de ellas. Gracias de corazón.',
        h: [
          ['Por estar', 'Cuando más lo necesitaba, estuviste ahí.'],
          ['Por tu tiempo', 'Sé lo valioso que es, y me lo diste sin pedir nada.'],
          ['Por enseñarme', 'Aprendí mucho de ti, más de lo que te imaginas.'],
          ['Por tu paciencia', 'Gracias por entenderme y acompañarme.'],
          ['Por ser tú', 'El mundo es mejor contigo en él.']
        ]
      },
      perdon: {
        nombre: 'Perdón', t: 'Perdóname', o: 'Con el corazón en la mano 🕊️',
        m: 'Sé que me equivoqué y lo siento de verdad. Lo que tenemos es muy importante para mí y quiero cuidarlo.',
        h: [
          ['Lo reconozco', 'Me equivoqué y no busco excusas.'],
          ['Lo que siento', 'Me duele haberte lastimado.'],
          ['Lo que aprendí', 'Voy a escuchar más y a hablar mejor.'],
          ['Lo que eres para mí', 'Una de las personas más importantes de mi vida.'],
          ['Lo que te pido', 'Una oportunidad para demostrarte que puedo hacerlo mejor.']
        ]
      }
    },
    pt: {
      amor: {
        nombre: 'Amor', t: 'Te Amo', o: 'Com todo o meu amor ❤️',
        m: 'Obrigado por ser a pessoa mais especial do meu universo inteiro. Cada dia com você é minha lembrança favorita.',
        h: [
          ['O dia em que te conheci', 'Desde aquele momento algo mudou em mim. Seu sorriso foi o começo de tudo.'],
          ['Nosso primeiro momento', 'Cada segundo ao seu lado virou uma lembrança que guardo com todo o coração.'],
          ['Aventuras juntos', 'Não importa o lugar: com você tudo vira uma história bonita.'],
          ['O que mais amo em você', 'Seu jeito de olhar, de rir e de fazer tudo ficar bem.'],
          ['E isso é só o começo', 'Te amo mais do que as palavras conseguem dizer.']
        ]
      },
      amistad: {
        nombre: 'Amizade', t: 'Obrigado, amig@', o: 'Feliz Dia da Amizade 🌻',
        m: 'Te dou este universo inteiro, cheio de flores amarelas e estrelas, porque alguém tão especial como você merece algo infinito.',
        h: [
          ['Amarelo como o Sol', 'Obrigado por iluminar meus dias com a sua amizade.'],
          ['Azul como o Céu', 'Nossa amizade é tão grande e infinita quanto o universo.'],
          ['Rosa como uma Flor', 'Você é uma pessoa única e especial. Sorria sempre!'],
          ['Verde como a Vida', 'Obrigado por trazer tanta energia positiva para a minha vida.'],
          ['Para sempre', 'Aconteça o que acontecer, vou estar aqui por você.']
        ]
      },
      cumple: {
        nombre: 'Aniversário', t: 'Parabéns!', o: 'Muitos anos de vida! 🎂',
        m: 'Hoje o universo inteiro comemora que você existe. Que este novo ano traga tudo o que você sonha e muito mais.',
        h: [
          ['Mais um ano brilhando', 'A cada ano você fica ainda mais incrível.'],
          ['Meus desejos para você', 'Saúde, risadas, aventuras e gente bonita ao seu redor.'],
          ['O que te faz único', 'Seu jeito de ser deixa o mundo um lugar melhor.'],
          ['Lembranças com você', 'Obrigado por cada momento que compartilhamos.'],
          ['Hoje é o seu dia!', 'Comemore muito, você merece tudo.']
        ]
      },
      aniversario: {
        nombre: 'Bodas / Namoro', t: 'Feliz Aniversário de Namoro', o: 'Por muitos anos mais juntos 💍',
        m: 'Mais um ano ao seu lado e continuo te escolhendo todos os dias. Obrigado por construir essa história comigo.',
        h: [
          ['Onde tudo começou', 'Nunca imaginei que aquele dia mudaria minha vida para sempre.'],
          ['O que já vivemos', 'Risadas, viagens, abraços e também dias difíceis que superamos juntos.'],
          ['O que aprendi com você', 'Que o amor se cuida, se rega e cresce a cada dia.'],
          ['Meu lugar favorito', 'É qualquer lugar onde você esteja.'],
          ['O que vem por aí', 'Ainda temos muitas páginas para escrever.']
        ]
      },
      gracias: {
        nombre: 'Obrigado', t: 'Obrigado', o: 'Com carinho e gratidão 🙏',
        m: 'Tem pessoas que deixam a vida mais bonita só por existirem. Você é uma delas. Obrigado de coração.',
        h: [
          ['Por estar presente', 'Quando eu mais precisei, você estava lá.'],
          ['Pelo seu tempo', 'Sei o quanto ele vale, e você me deu sem pedir nada.'],
          ['Por me ensinar', 'Aprendi muito com você, mais do que imagina.'],
          ['Pela sua paciência', 'Obrigado por me entender e me acompanhar.'],
          ['Por ser você', 'O mundo é melhor com você nele.']
        ]
      },
      perdon: {
        nombre: 'Desculpa', t: 'Me Perdoa', o: 'Com o coração na mão 🕊️',
        m: 'Sei que errei e sinto muito de verdade. O que temos é muito importante para mim e quero cuidar disso.',
        h: [
          ['Eu reconheço', 'Errei e não procuro desculpas.'],
          ['O que eu sinto', 'Me dói ter te magoado.'],
          ['O que aprendi', 'Vou escutar mais e falar melhor.'],
          ['O que você é para mim', 'Uma das pessoas mais importantes da minha vida.'],
          ['O que te peço', 'Uma chance para mostrar que posso fazer melhor.']
        ]
      }
    }
  };

  // ---------- base64url ----------
  function bytesAB64u(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64uABytes(txt) {
    let b = txt.replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    const bin = atob(b);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function pasarPor(bytes, stream) {
    const s = new Blob([bytes]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(s).arrayBuffer());
  }

  // ---------- limpiar ----------
  function txt(v, max) {
    if (typeof v !== 'string') return '';
    return v.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim().slice(0, max);
  }
  function limpiar(d) {
    d = d && typeof d === 'object' ? d : {};
    const p = PLANTILLAS[d.p] ? d.p : 'universo';
    const c = OCASIONES.includes(d.c) ? d.c : (OCASION_DEF[p] || 'amor');
    const h = Array.isArray(d.h) ? d.h.slice(0, 5).map(x => ({ t: txt(x && x.t, LIMITES.ht), x: txt(x && x.x, LIMITES.hx) })) : [];
    while (h.length && !h[h.length - 1].t && !h[h.length - 1].x) h.pop(); // link más corto
    return {
      p, c,
      l: d.l === 'pt' ? 'pt' : 'es',
      para: txt(d.para, LIMITES.para),
      de: txt(d.de, LIMITES.de),
      gp: d.gp === 'f' || d.gp === 'm' ? d.gp : '',
      gd: d.gd === 'f' || d.gd === 'm' ? d.gd : '',
      t: txt(d.t, LIMITES.t),
      o: txt(d.o, LIMITES.o),
      m: txt(d.m, LIMITES.m),
      a: MUSICAS.includes(d.a) ? d.a : (MUSICA_VIEJA[d.a] || MUSICA_DEF[p]),
      k: /^[0-7]$/.test(String(d.k)) ? String(d.k) : '',
      e: txt(d.e, 8),
      h
    };
  }
  function compacto(d) {
    const o = {};
    Object.keys(d).forEach(k => {
      const v = d[k];
      if (v === '' || (Array.isArray(v) && !v.length)) return;
      o[k] = Array.isArray(v) ? v.map(x => (x.t || x.x) ? x : {}) : v;
    });
    return o;
  }

  function sinEjemplo(d) {
    const base = textos(d.c, d.l);
    ['t', 'm', 'o'].forEach(k => { if (d[k] === base[k]) d[k] = ''; });
    d.h = d.h.map((x, i) => ({ t: base.h[i] && x.t === base.h[i][0] ? '' : x.t, x: base.h[i] && x.x === base.h[i][1] ? '' : x.x }));
    while (d.h.length && !d.h[d.h.length - 1].t && !d.h[d.h.length - 1].x) d.h.pop();
    if (d.a === MUSICA_DEF[d.p]) delete d.a;
    return d;
  }

  async function codificar(datos) {
    const json = new TextEncoder().encode(JSON.stringify(compacto(sinEjemplo(limpiar(datos)))));
    if (window.CompressionStream) {
      try { return 'z.' + bytesAB64u(await pasarPor(json, new CompressionStream('deflate-raw'))); } catch (e) { /* sigue */ }
    }
    return 'j.' + bytesAB64u(json);
  }
  async function decodificar(hash) {
    try {
      const h = String(hash || '').replace(/^#/, '');
      if (!h) return null;
      const tipo = h.slice(0, 2);
      let bytes = b64uABytes(h.slice(2));
      if (tipo === 'z.') {
        if (!window.DecompressionStream) return null;
        bytes = await pasarPor(bytes, new DecompressionStream('deflate-raw'));
      } else if (tipo !== 'j.') return null;
      return limpiar(JSON.parse(new TextDecoder().decode(bytes)));
    } catch (e) {
      console.warn('No se pudo leer la carta:', e);
      return null;
    }
  }

  // adapta palabras según si quien envía / recibe es mujer u hombre
  function genero(s, d) {
    if (!s) return s;
    if (d.gd === 'f') s = s.replace(/\bObrigado\b/g, 'Obrigada').replace(/\bobrigado\b/g, 'obrigada');
    if (d.gp) s = s.replace(/([A-Za-zÀ-ÿ]+)@/g, (x, r) => r + (d.gp === 'f' ? 'a' : 'o'));
    return s;
  }
  function textos(c, l) { return T[l === 'pt' ? 'pt' : 'es'][OCASIONES.includes(c) ? c : 'amor']; }

  // Mezcla lo que escribió la persona con los textos de la ocasión
  function completar(d) {
    d = limpiar(d);
    const base = textos(d.c, d.l);
    const n = PLANTILLAS[d.p];
    const h = [];
    for (let i = 0; i < n; i++) {
      const u = d.h[i] || {};
      h.push({ t: u.t || genero(base.h[i][0], d), x: u.x || genero(base.h[i][1], d) });
    }
    const tema = Object.assign({}, TEMAS[d.c]);
    if (d.k !== '') tema.a = COLORES[Number(d.k)];
    if (d.e) tema.emoji = d.e;
    return Object.assign({}, d, { t: d.t || genero(base.t, d), o: d.o || genero(base.o, d), m: d.m || genero(base.m, d), h, tema });
  }

  window.Carta = { LIMITES, PLANTILLAS, MUSICA_DEF, OCASION_DEF, COLORES, OCASIONES, MUSICAS, TEMAS, textos, limpiar, completar, codificar, decodificar };
})();
