/* ==========================================================
   Cartas Virtuales · Akinori796
   Utilidades compartidas: guardar la carta dentro del link,
   leerla, límites de texto e idioma (es / pt).
   La carta viaja en el "#" del link: nunca llega al servidor.
   ========================================================== */
(function () {
  'use strict';

  const LIMITES = { para: 40, de: 40, t: 40, o: 80, m: 400, ht: 60, hx: 240 };

  // ---------- base64url ----------
  function bytesAB64u(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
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

  async function transformar(bytes, Stream) {
    const s = new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }

  // ---------- limpiar datos ----------
  function txt(v, max) {
    if (typeof v !== 'string') return '';
    // quita caracteres de control (deja saltos de línea)
    return v.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim().slice(0, max);
  }

  function limpiar(d) {
    d = d && typeof d === 'object' ? d : {};
    const p = d.p === 'flores' ? 'flores' : 'universo';
    const h = Array.isArray(d.h) ? d.h.slice(0, 5).map(x => ({
      t: txt(x && x.t, LIMITES.ht),
      x: txt(x && x.x, LIMITES.hx)
    })) : [];
    return {
      p,
      l: d.l === 'pt' ? 'pt' : 'es',
      para: txt(d.para, LIMITES.para),
      de: txt(d.de, LIMITES.de),
      t: txt(d.t, LIMITES.t),
      o: txt(d.o, LIMITES.o),
      m: txt(d.m, LIMITES.m),
      a: ['universo', 'flores', 'no'].includes(d.a) ? d.a : p,
      h
    };
  }

  // ---------- codificar / decodificar ----------
  async function codificar(datos) {
    const json = new TextEncoder().encode(JSON.stringify(limpiar(datos)));
    if (window.CompressionStream) {
      try { return 'z.' + bytesAB64u(await transformar(json, CompressionStream)); } catch (e) { /* sigue */ }
    }
    return 'j.' + bytesAB64u(json);
  }

  async function decodificar(hash) {
    try {
      const h = String(hash || '').replace(/^#/, '');
      if (!h) return null;
      const tipo = h.slice(0, 2), cuerpo = h.slice(2);
      let bytes = b64uABytes(cuerpo);
      if (tipo === 'z.') {
        if (!window.DecompressionStream) return null;
        const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        bytes = new Uint8Array(await new Response(s).arrayBuffer());
      } else if (tipo !== 'j.') {
        return null;
      }
      return limpiar(JSON.parse(new TextDecoder().decode(bytes)));
    } catch (e) {
      console.warn('No se pudo leer la carta:', e);
      return null;
    }
  }

  // ---------- textos por defecto de cada plantilla ----------
  const DEFECTO = {
    universo: {
      es: {
        t: 'Te Quiero',
        o: 'Feliz Día del Amor y la Amistad ❤️',
        m: 'Gracias por ser la persona más especial en mi universo entero.',
        h: [
          { t: 'El día que te conocí', x: 'Desde ese momento algo cambió en mí. Tu sonrisa fue el comienzo de todo.' },
          { t: 'Nuestro primer momento', x: 'Cada segundo a tu lado se volvió un recuerdo que guardo con todo mi corazón.' },
          { t: 'Aventuras juntos', x: 'No importa el lugar, contigo todo se convierte en una historia bonita.' },
          { t: 'Momentos que atesoro', x: 'Gracias por cada risa, cada abrazo y cada instante compartido.' },
          { t: 'Y esto es solo el comienzo...', x: 'Te quiero más de lo que las palabras pueden decir.' }
        ]
      },
      pt: {
        t: 'Te Amo',
        o: 'Feliz Dia dos Namorados ❤️',
        m: 'Obrigado por ser a pessoa mais especial do meu universo inteiro.',
        h: [
          { t: 'O dia em que te conheci', x: 'Desde aquele momento algo mudou em mim. Seu sorriso foi o começo de tudo.' },
          { t: 'Nosso primeiro momento', x: 'Cada segundo ao seu lado virou uma lembrança que guardo com todo o coração.' },
          { t: 'Aventuras juntos', x: 'Não importa o lugar, com você tudo vira uma história bonita.' },
          { t: 'Momentos que guardo', x: 'Obrigado por cada risada, cada abraço e cada instante compartilhado.' },
          { t: 'E isso é só o começo...', x: 'Te amo mais do que as palavras conseguem dizer.' }
        ]
      }
    },
    flores: {
      es: {
        t: 'Feliz Día del Amor y la Amistad',
        o: 'Mensaje de Amistad',
        m: 'Te regalo este universo entero, lleno de flores amarillas y estrellas, porque alguien tan especial como tú merece algo infinito.',
        h: [
          { t: 'Amarillo como el Sol', x: 'Gracias por iluminar mis días con tu amistad.' },
          { t: 'Azul como el Cielo', x: 'Nuestra amistad es tan grande e infinita como el universo.' },
          { t: 'Rosa como una Flor', x: 'Eres una persona única y especial. ¡Sonríe siempre!' },
          { t: 'Verde como la Vida', x: 'Gracias por traer tanta energía positiva a mi vida.' }
        ]
      },
      pt: {
        t: 'Feliz Dia da Amizade',
        o: 'Mensagem de Amizade',
        m: 'Te dou este universo inteiro, cheio de flores amarelas e estrelas, porque alguém tão especial como você merece algo infinito.',
        h: [
          { t: 'Amarelo como o Sol', x: 'Obrigado por iluminar meus dias com a sua amizade.' },
          { t: 'Azul como o Céu', x: 'Nossa amizade é tão grande e infinita quanto o universo.' },
          { t: 'Rosa como uma Flor', x: 'Você é uma pessoa única e especial. Sorria sempre!' },
          { t: 'Verde como a Vida', x: 'Obrigado por trazer tanta energia positiva para a minha vida.' }
        ]
      }
    }
  };

  // Mezcla lo que escribió la persona con los textos por defecto
  function completar(d) {
    d = limpiar(d);
    const base = DEFECTO[d.p][d.l];
    const n = d.p === 'flores' ? 4 : 5;
    const h = [];
    for (let i = 0; i < n; i++) {
      const u = d.h[i] || {};
      h.push({ t: u.t || base.h[i].t, x: u.x || base.h[i].x });
    }
    return Object.assign({}, d, {
      t: d.t || base.t,
      o: d.o || base.o,
      m: d.m || base.m,
      h
    });
  }

  window.Carta = { LIMITES, DEFECTO, limpiar, completar, codificar, decodificar };
})();
