# 💌 Cartas Virtuales 2.0 · Akinori796

Generador de **cartas virtuales en 3D** que se comparten con un link (WhatsApp, QR o imagen para historias).
Reemplaza y mejora los proyectos **Regalo** y **Día del Amor y la Amistad**.

## La experiencia
1. **Sobre 3D**: llega volando entre estrellas, con el nombre de quien la recibe y la inicial de quien la envía en un **sello de cera**. Al tocarlo, el sello se rompe, la solapa se abre y sale la carta.
2. **Plantilla elegida**:
   - **🌌 Universo Mágico**: viaje por una galaxia de partículas con 5 paradas. Cada una tiene un mini desafío (orbe, corazones, estrellas, constelación y cargar energía) y un recuerdo en una carta flotante. Final: miles de partículas forman un corazón y después **el nombre de la persona**, con fuegos artificiales.
   - **🌻 Flores Amarillas**: jardín de girasoles 3D que crecen, luciérnagas y 4 planetas con mensajes. Final: un girasol gigante, lluvia de pétalos y el nombre en luciérnagas.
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
