# 💌 Cartas Virtuales 2.0 · Akinori796

Generador de **cartas virtuales en 3D** que se comparten con un link (WhatsApp, QR o imagen para historias).
Reemplaza y mejora los proyectos **Regalo** y **Día del Amor y la Amistad**.

## La experiencia
1. **Sobre 3D**: llega volando entre estrellas, con el nombre de quien la recibe y la inicial de quien la envía en un **sello de cera**. Al tocarlo, el sello se rompe, la solapa se abre y sale la carta.
2. **12 plantillas**, cada una con su propia interacción (en `src/ver/plantillas/`):
   | Plantilla | Interacción |
   |---|---|
   | 🌌 Universo Mágico | 5 mini juegos en una galaxia |
   | 🌻 Flores Amarillas | jardín de girasoles y planetas con mensajes |
   | 🌹 Rosa Eterna | girar la cúpula y tocar pétalos; la rosa florece |
   | 🎂 Pastel de Cumpleaños | encender velas, soplar al micrófono, reventar globos |
   | 🎁 Caja de Regalo | jalar el lazo, la caja se abre y salen sorpresas |
   | 🎈 Globos al Atardecer | reventar globos sobre una ciudad; forman un corazón |
   | 🏮 Linternas Flotantes | soltar linternas en un lago; escriben el nombre |
   | ✨ Constelaciones | dibujar con el dedo uniendo estrellas |
   | 📖 Libro Pop-up | pasar páginas y las figuras de papel se levantan |
   | 🍾 Botella en el Mar | destapar la botella y desenrollar el pergamino |
   | 🌸 Árbol de Recuerdos | regar el árbol y tocar sus frutos |
   | 🕹️ Arcade Retro | mini juego pixel art de 3 niveles |
3. **Ocasiones con textos listos**: Amor, Amistad, Cumpleaños, Aniversario, Gracias y Perdón (en español y portugués).

## Cómo funciona por dentro
- Todo el contenido va **dentro del link** (después del `#`, comprimido). No hay base de datos ni servidor que guarde nada.
- Los textos que no cambian respecto al ejemplo no se guardan en el link, así queda corto.
- Calidad automática: en celulares baja la cantidad de partículas, y si va lento reduce la resolución y el brillo solo.

## Estructura
```
public/                 ← lo que se publica (Cloudflare Pages)
├── index.html          ← página para crear (paso a paso)
├── css/creador.css
├── js/carta.js         ← datos compartidos: link, ocasiones, textos es/pt
├── js/creador.js       ← pasos, vista previa, compartir, QR, imagen para historias
├── js/qrcode.js        ← librería de QR (MIT)
├── ver/                ← visor de la carta
│   ├── index.html
│   ├── ver.css
│   └── app.js          ← generado por `npm run build` (no editar a mano)
└── assets/             ← GIF, músicas, logos, og.jpg
src/ver/                ← código del visor 3D (Three.js)
├── main.js             ← arranque
├── motor.js            ← renderizador, brillo, calidad, toques
├── sobre.js            ← cinemática del sobre
├── universo.js         ← plantilla Universo Mágico
├── flores.js           ← plantilla Flores Amarillas
├── particulas.js       ← partículas que cambian de forma, fuegos, estrellas
├── kit.js              ← base común de las plantillas (escena, cámara, toques, final)
├── sonido.js           ← efectos y músicas generadas (caja musical, 8-bit)
├── plantillas/         ← una plantilla por archivo (se descargan solo al usarse)
├── ui.js               ← textos en pantalla, mensajes, final, música
└── util.js             ← animaciones y formas
```

## Desarrollo
```bash
npm install
npm run build    # compila src/ver → public/ver/app.js
npm run dev      # compila al guardar
npm run serve    # http://localhost:8000
```
Después de cambiar algo en `src/ver/`, ejecuta `npm run build` y sube también `public/ver/app.js`.

## Publicar en Cloudflare Pages
- **Framework preset:** None
- **Build command:** (vacío, `app.js` ya va compilado en el repo)
- **Build output directory:** `public`
- Dominio sugerido: `akinori796.com.br/cartas/`

## Agregar una ocasión
En `public/js/carta.js`: agregar la clave en `OCASIONES`, sus colores en `TEMAS` y los textos en `T.es` y `T.pt`.

## Novedades (v3)
- 📚 **Cuento Animado** (plantilla 13): libro de cuentos con 5 capítulos; en cada página la escena se levanta en 3D con dos personajes (quien envía y quien recibe).
- 🎵 **Compositor propio** (`src/musica/compositor.js`): 13 canciones originales generadas en el navegador, una por plantilla, de 1:55 a 3:30 min con intro, estrofas, estribillo, puente y final (cada vuelta varía). El editor usa `public/js/musica.js` para escucharlas.
- 📱 Textos adaptables a cualquier pantalla (celular, tablet, PC, celular acostado).
