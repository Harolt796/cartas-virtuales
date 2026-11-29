// ============================================
// CARTAS VIRTUALES · Plantilla "Flores Amarillas" · Akinori796
// ============================================
(async function () {
    'use strict';

    const PT = {
        'Para': 'Para',
        'De': 'De',
        'Toca para explorar ✨': 'Toque para explorar ✨',
        'Gira el universo y toca cada planeta 🪐': 'Gire o universo e toque em cada planeta 🪐',
        'Crea tu propia carta': 'Crie a sua própria carta',
        'Cerrar': 'Fechar',
        'Esta es una carta de ejemplo': 'Esta é uma carta de exemplo',
        '¡Leíste todos los mensajes! 💛': 'Você leu todas as mensagens! 💛'
    };

    // ---------- 0. LEER LA CARTA DEL LINK ----------
    const datos = await Carta.decodificar(location.hash);
    const esEjemplo = !datos;
    const CARTA = Carta.completar(datos || { p: 'flores', l: (navigator.language || '').startsWith('pt') ? 'pt' : 'es' });
    const IDIOMA = CARTA.l;
    const T = (t) => IDIOMA === 'pt' ? (PT[t] || t) : t;
    document.documentElement.lang = IDIOMA === 'pt' ? 'pt-BR' : 'es';

    const $ = (id) => document.getElementById(id);
    const startScreen = $('start-screen');
    const sistemaSolar = $('sistema-solar');
    const orbita = $('orbita');
    const capaEstrellas = $('capa-estrellas');
    const capaAmbiente = $('capa-ambiente');
    const modal = $('modal-planeta');
    const musicaFondo = $('musicaFondo');
    const btnMusica = $('btn-musica');
    const pista = $('pista');
    const crearPropia = $('crear-propia');

    // textos (siempre con textContent: nada del link se interpreta como HTML)
    $('txt-para').textContent = CARTA.para ? `${T('Para')} ${CARTA.para}` : '';
    $('txt-titulo').textContent = CARTA.t;
    $('txt-mensaje').textContent = CARTA.m;
    $('txt-de').textContent = CARTA.de ? `— ${CARTA.de} 💛` : '';
    $('btn-explorar').textContent = T('Toca para explorar ✨');
    pista.textContent = T('Gira el universo y toca cada planeta 🪐');
    crearPropia.querySelector('span').textContent = T('Crea tu propia carta');
    modal.querySelector('.cerrar').setAttribute('aria-label', T('Cerrar'));
    if (CARTA.para) document.title = `${T('Para')} ${CARTA.para} 🌻`;
    if (esEjemplo) {
        $('txt-para').textContent = T('Esta es una carta de ejemplo');
        crearPropia.classList.add('visible');
    }

    // ---------- MÚSICA ----------
    let musicaIniciada = false;
    if (CARTA.a !== 'no') {
        musicaFondo.src = `../assets/musica-${CARTA.a}.mp3`;
        btnMusica.hidden = false;
    }
    function iniciarMusica() {
        if (musicaIniciada || CARTA.a === 'no') return;
        musicaFondo.volume = 0.5;
        musicaFondo.play().then(() => { musicaIniciada = true; }).catch(() => {});
    }
    btnMusica.addEventListener('click', (e) => {
        e.stopPropagation();
        musicaFondo.muted = !musicaFondo.muted;
        if (!musicaFondo.muted) iniciarMusica();
        btnMusica.textContent = musicaFondo.muted ? '🔇' : '🔊';
    });
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && musicaIniciada && musicaFondo.paused) musicaFondo.play().catch(() => {});
    });

    // ---------- 1. ESTRELLAS ----------
    const nEstrellas = window.innerWidth < 600 ? 90 : 150;
    for (let i = 0; i < nEstrellas; i++) {
        const e = document.createElement('div');
        e.className = 'estrella';
        e.style.left = `${Math.random() * 100}vw`;
        e.style.top = `${Math.random() * 100}vh`;
        const size = Math.random() * 3 + 1;
        e.style.width = e.style.height = `${size}px`;
        e.style.animationDelay = `${Math.random() * 3}s`;
        capaEstrellas.appendChild(e);
    }

    // ---------- 2. PLANETAS 3D ----------
    const ESTILOS = [
        { color: '#ffcc00', ring: false },
        { color: '#00ccff', ring: true },
        { color: '#ff66cc', ring: false },
        { color: '#00ff88', ring: true }
    ];
    const leidos = new Set();

    // tamaño según la pantalla (antes era fijo y en celular se salía)
    function medidas() {
        const w = window.innerWidth;
        return {
            radio: Math.max(150, Math.min(400, w * 0.42)),
            planeta: Math.max(78, Math.min(180, w * 0.21))
        };
    }
    let M = medidas();
    document.documentElement.style.setProperty('--planeta', M.planeta + 'px');

    CARTA.h.forEach((msg, index) => {
        const est = ESTILOS[index % ESTILOS.length];
        const planeta = document.createElement('button');
        planeta.type = 'button';
        planeta.className = 'planeta-3d';
        planeta.dataset.indice = index;
        planeta.dataset.angulo = index * (360 / CARTA.h.length);
        planeta.setAttribute('aria-label', `${index + 1}. ${msg.t}`);

        const sup = document.createElement('div');
        sup.className = 'superficie';
        sup.style.background = `radial-gradient(circle at 30% 30%, ${est.color}, #000000)`;
        planeta.appendChild(sup);

        const atm = document.createElement('div');
        atm.className = 'atmosfera';
        atm.style.boxShadow = `0 0 40px ${est.color}`;
        planeta.appendChild(atm);

        if (est.ring) {
            const anillo = document.createElement('div');
            anillo.className = 'anillo';
            anillo.style.borderColor = est.color;
            planeta.appendChild(anillo);
        }

        const num = document.createElement('span');
        num.className = 'planeta-num';
        num.textContent = '💌';
        planeta.appendChild(num);

        orbita.appendChild(planeta);
    });

    const planetas = Array.from(document.querySelectorAll('.planeta-3d'));

    function posicionar(planeta, rot) {
        const ang = parseFloat(planeta.dataset.angulo) + rot;
        planeta.style.transform = `rotateY(${ang}deg) translateZ(${M.radio}px) rotateY(${-ang}deg)`;
    }

    // ---------- 3. ARRASTRE (mouse y dedo con los mismos eventos) ----------
    let arrastrando = false, movido = false;
    let startX = 0, rotacion = 0, rotInicio = 0;
    let autoRotar = true;
    const velocidad = 0.2;

    sistemaSolar.addEventListener('pointerdown', (e) => {
        arrastrando = true; movido = false; autoRotar = false;
        startX = e.clientX; rotInicio = rotacion;
        orbita.style.transition = 'none';
    });
    window.addEventListener('pointermove', (e) => {
        if (!arrastrando) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 6) movido = true;
        rotacion = rotInicio + dx * 0.5;
        actualizar();
    });
    window.addEventListener('pointerup', () => {
        arrastrando = false; autoRotar = true;
        orbita.style.transition = 'transform 0.1s linear';
    });

    function actualizar() {
        orbita.style.transform = `rotateY(${rotacion}deg)`;
        planetas.forEach(p => posicionar(p, rotacion));
    }
    function animar() {
        if (autoRotar && !modal.classList.contains('mostrar')) {
            rotacion += velocidad;
            actualizar();
        }
        requestAnimationFrame(animar);
    }
    actualizar();
    animar();

    window.addEventListener('resize', () => {
        M = medidas();
        document.documentElement.style.setProperty('--planeta', M.planeta + 'px');
        actualizar();
    });

    // ---------- 4. MENSAJES DE CADA PLANETA ----------
    let ultimoFoco = null;
    planetas.forEach(planeta => {
        planeta.addEventListener('click', (e) => {
            e.stopPropagation();
            if (movido) return; // fue un arrastre, no un toque
            const i = Number(planeta.dataset.indice);
            const msg = CARTA.h[i];
            $('modal-etiqueta').textContent = CARTA.o;
            $('modal-titulo').textContent = msg.t;
            $('modal-mensaje').textContent = msg.x;
            $('modal-firma').textContent = CARTA.de ? `— ${CARTA.de}` : '';
            ultimoFoco = planeta;
            modal.classList.add('mostrar');
            modal.querySelector('.cerrar').focus();
            planeta.classList.add('leido');
            leidos.add(i);
            pista.classList.add('oculta');
        });
    });

    function cerrarModal() {
        if (!modal.classList.contains('mostrar')) return;
        modal.classList.remove('mostrar');
        if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
        if (leidos.size === CARTA.h.length) {
            pista.textContent = T('¡Leíste todos los mensajes! 💛');
            pista.classList.remove('oculta');
            lluviaDeFlores();
            setTimeout(() => crearPropia.classList.add('visible'), 2500);
        }
    }
    modal.querySelector('.cerrar').addEventListener('click', cerrarModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) cerrarModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModal(); });

    // ---------- 5. AMBIENTE ----------
    const emojisFlores = ['🌻', '🌼', '🌟', '✨', '💛'];
    function crearFlor(x, y, dur) {
        const flor = document.createElement('div');
        flor.className = 'flor-flotante';
        flor.textContent = emojisFlores[Math.floor(Math.random() * emojisFlores.length)];
        flor.style.left = x;
        flor.style.top = y;
        flor.style.fontSize = `${1.5 + Math.random() * 2}rem`;
        flor.style.animationDuration = `${dur}s`;
        capaAmbiente.appendChild(flor);
        setTimeout(() => flor.remove(), dur * 1000 + 4000);
    }
    function crearAmbiente() {
        if (document.hidden) return;
        crearFlor(`${Math.random() * 100}vw`, `${Math.random() * 100}vh`, 6 + Math.random() * 6);
        if (Math.random() > 0.7) {
            const cometa = document.createElement('div');
            cometa.className = 'cometa';
            cometa.textContent = '☄️';
            cometa.style.top = `${Math.random() * 50}vh`;
            capaAmbiente.appendChild(cometa);
            const d = 2 + Math.random() * 3;
            cometa.animate([
                { transform: 'translate(0, 0) rotate(45deg)' },
                { transform: 'translate(120vw, 50vh) rotate(45deg)' }
            ], { duration: d * 1000, easing: 'linear' });
            setTimeout(() => cometa.remove(), d * 1000);
        }
    }
    function lluviaDeFlores() {
        for (let i = 0; i < 30; i++) {
            setTimeout(() => {
                const flor = document.createElement('div');
                flor.className = 'flor-lluvia';
                flor.textContent = emojisFlores[i % emojisFlores.length];
                flor.style.left = `${Math.random() * 100}vw`;
                flor.style.animationDuration = `${3 + Math.random() * 3}s`;
                capaAmbiente.appendChild(flor);
                setTimeout(() => flor.remove(), 7000);
            }, i * 120);
        }
    }
    setInterval(crearAmbiente, 2000);
    for (let i = 0; i < 10; i++) crearAmbiente();

    // ---------- 6. EMPEZAR ----------
    $('btn-explorar').addEventListener('click', () => {
        startScreen.classList.add('oculto');
        iniciarMusica();
        setTimeout(() => pista.classList.add('visible'), 900);
    });
    document.body.addEventListener('click', iniciarMusica);
})();
