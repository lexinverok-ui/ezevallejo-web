# ezevallejo.com

Sitio oficial de **Eze Vallejo**, DJ y productor musical (Tucumán, Argentina).

Sitio estático (HTML, CSS y JS sin dependencias) servido por Cloudflare Workers con *static assets*.

## Estructura

```
public/              ← todo lo que se publica
  index.html         ← página principal
  404.html
  assets/css/style.css
  assets/js/main.js
  assets/img/        ← fotos optimizadas (WebP), logo, imagen para redes
  assets/video/      ← video en loop (MP4 H.264, sin audio)
src/worker.js        ← redirección www → dominio principal
wrangler.jsonc       ← configuración de Cloudflare
```

## Publicación

Cada `git push` a `main` dispara un deploy automático en Cloudflare (Workers Builds).

## Editar contenido

- Textos, enlaces y secciones: `public/index.html`
- Colores y estilos: variables al inicio de `public/assets/css/style.css`
- Para agregar fotos: subirlas a `public/assets/img/` (idealmente WebP, ≤ 1600 px de ancho) y sumarlas a la sección `#fotos`.

## Probar en local

```
npx wrangler dev
```
