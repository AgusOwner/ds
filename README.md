# Los juegos de Antonia

50 juegos en una sola web, sin instalar nada. Azul, sin servidor, hecha con HTML, CSS y JavaScript.

## Cómo verla
Activa GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / `(root)`**.
La web quedará en `https://TU-USUARIO.github.io/ds/`.

## Cambiar el nombre
En `js/core.js`, busca la línea `nombre: 'Antonia'` y escribe el nombre que quieras.

## Estructura
- `index.html`: página principal
- `css/style.css`: estilos
- `js/core.js`, `js/app.js`: núcleo y pantalla principal
- `js/games/*.js`: los juegos, agrupados por tipo

Los récords se guardan en el navegador de cada dispositivo.
