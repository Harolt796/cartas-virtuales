# 💌 Cartas Virtuales · Akinori796

Sitio para crear **cartas virtuales animadas** y compartirlas con un link (WhatsApp, QR o copiar).
Junta y mejora los proyectos anteriores **Regalo** y **Día del Amor y la Amistad**.

## Cómo funciona
1. La persona elige una plantilla, escribe los nombres y los mensajes, y elige la música.
2. La página arma un link. **Todo el contenido va dentro del link** (después del `#`, comprimido),
   así que no hay base de datos ni servidor que guarde nada.
3. Quien abre el link ve la carta con sus textos.

## Plantillas
| Carpeta | Plantilla | Origen |
|---|---|---|
| `public/universo/` | **Universo Mágico**: juego 3D de 5 niveles (Three.js) que termina en un corazón de estrellas | repo `Regalo` (sin las fotos; con el GIF y la música) |
| `public/flores/` | **Flores Amarillas**: planetas que giran, cada uno con un mensaje | repo `Dia-amor-y-amistad` |

## Estructura
```
public/
├── index.html          ← página para crear la carta
├── css/creador.css
├── js/carta.js         ← guardar/leer la carta en el link, textos por defecto, idiomas
├── js/creador.js       ← formulario, vista previa, compartir, QR
├── js/qrcode.js        ← librería de QR (qrcode-generator, licencia MIT)
├── universo/           ← plantilla Universo Mágico
├── flores/             ← plantilla Flores Amarillas
├── assets/             ← GIF, músicas, logo, imagen para compartir (og.jpg)
└── _headers            ← cabeceras de seguridad para Cloudflare Pages
```

## Agregar o cambiar textos por defecto
En `public/js/carta.js`, objeto `DEFECTO` (español `es` y portugués `pt`).

## Publicar en Cloudflare Pages
- **Framework preset:** None
- **Build command:** (vacío)
- **Build output directory:** `public`
- Dominio sugerido: `cartas.akinori796.com.br`

Para probar en tu PC: `python -m http.server 8000 -d public` y abre http://localhost:8000
