# 4ware OS

Portfolio de [4ware1](https://github.com/4ware1) con apariencia de escritorio Linux. Permite explorar los writeups de TryHackMe como archivos, buscarlos por máquina o técnica y abrirlos desde una terminal interactiva.

## Contenido

- [13 writeups organizados](Machines/README.md) en `Machines/tryhackme/<máquina>/README.md`.
- [`Machines/catalog.json`](Machines/catalog.json) contiene títulos, descripciones y etiquetas del explorador.
- Las rutas antiguas de `Machines/` conservan un enlace hacia la ubicación nueva.
- Las imágenes locales de VulnNet v1 se incluyen en el sitio. Las imágenes externas de GitHub se conservan en sus writeups.

El directorio **Hack The Box** está preparado en la interfaz, pero todavía no contiene writeups en este repositorio.

## Desarrollo local

Necesitás Node.js 22 o posterior.

```bash
npm ci
npm run build
npm run check
python3 -m http.server 8000 -d dist
```

Abrí `http://localhost:8000` en el navegador. La salida estática se genera en `dist/`.

## Terminal del portfolio

La terminal es una interfaz de navegación dentro del sitio. Probá `help`, `ls`, `cd writeups`, `cd tryhackme`, `search lfi` y `cat smol.md`.

## Publicación en GitHub Pages

El workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) construye y publica el sitio cuando los cambios llegan a `main`. Para activarlo, elegí **GitHub Actions** como fuente en **Settings → Pages** del repositorio. El sitio usa rutas relativas y funciona en la URL de proyecto de GitHub Pages.

No se ejecuta una shell real ni se ofrece acceso a las máquinas; la interfaz presenta los writeups existentes.
