# 4ware OS

Portfolio de [4ware1](https://github.com/4ware1) con apariencia de escritorio Linux. Explorá 13 fichas de TryHackMe con hallazgos y aprendizajes desde el explorador de archivos o la terminal.

**[Abrir 4ware OS](https://4ware1.github.io/Tryhackme/)**

## Contenido

- [13 writeups organizados](Machines/README.md) en `Machines/tryhackme/<máquina>/README.md`.
- [`Machines/catalog.json`](Machines/catalog.json) contiene títulos, descripciones y etiquetas del explorador.
- Las rutas antiguas de `Machines/` conservan un enlace hacia la ubicación nueva.
- El sitio se genera a partir de las fichas del catálogo. Las notas y sus imágenes se guardan junto a cada máquina en el repositorio.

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

El workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) construye y publica el sitio cuando los cambios llegan a `main`. El repositorio se configura con **GitHub Actions** como fuente en **Settings → Pages**. El sitio usa rutas relativas y funciona en la URL de proyecto de GitHub Pages.
