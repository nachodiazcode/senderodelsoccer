# Guía para entender El Sendero del Chuncho

Esta guía cuenta cómo está armado el proyecto de **Universidad de Chile** y dónde mirar para cambiarlo. No necesitas memorizar React: puedes usarla como mapa y avanzar de a poco.

**English version:** [Project guide](PROJECT_GUIDE.en.md).

## La idea en simple

La web se construye en el navegador. React toma componentes, datos e imágenes y los convierte en páginas. Vite ayuda a desarrollar y compilar. Netlify publica la versión compilada. Firebase Authentication se ocupa del acceso a Soy DT y entrega los tokens de sesión (JWT).

```text
Tus datos y textos ──┐
Imágenes en public/ ──┼─> React (src/main.jsx) ─> sitio visible
Estilos CSS ─────────┘
                              │
Noticias versionadas ─> /api/news (Vite local o Netlify Function)
Acceso de Soy DT ──────> Firebase Authentication ─> sesión JWT
```

El sitio es principalmente estático: posiciones, noticias y partidos de la U se guardan como datos dentro del repositorio. Eso permite controlar lo que se publica, pero significa que la información no se actualiza sola.

## Mapa de archivos

| Archivo o carpeta | Para qué sirve |
| --- | --- |
| `src/main.jsx` | Entrada de React y páginas del sitio: portada, El Club, noticias, partidos y tabla, Tribuna, guías y Soy DT. |
| `src/content.js` | Artículos completos sobre Universidad de Chile: título, bajada, texto, fecha, imágenes y atribución de fuentes. |
| `src/news-feed.js` | Catálogo del radar de titulares azules y filtro/búsqueda que alimenta `/api/news`. |
| `src/club-rosters.js` | Plantel 2026 de Universidad de Chile y función `fitRosterLineup` para ajustar formaciones. |
| `src/navigation.js` | Rutas del sitio y compatibilidad con enlaces antiguos `#/equipo/u-de-chile/...`. |
| `src/firebase.js` | Conecta Firebase Authentication y exporta las funciones de registro, acceso, recuperación de contraseña y cierre de sesión. |
| `src/styles.css` | Diseño, paleta azul y roja, adaptación móvil y animaciones. |
| `public/assets/` | Imágenes de Universidad de Chile: escudo en `clubs/u-de-chile.svg`, retratos en `players/`, archivo en `club-media/` y fotos de octubre en `news-oct2026/`. |
| `netlify/functions/news.js` | Endpoint de noticias en producción. Lee el catálogo de `src/news-feed.js`; no realiza scraping. |
| `vite.config.js` | Configura el servidor local y la copia local de `/api/news`. |
| `netlify.toml` | Comando de compilación, carpeta publicada y redirección de `/api/news` a la función de Netlify. |
| `firebase.json` | Configuración de proveedores y dominios de Firebase Authentication. |
| `index.html` | Documento inicial del navegador, metadatos y elemento donde React monta la aplicación. |

## Qué ocurre cuando alguien abre la web

1. El navegador carga `index.html` y los archivos compilados por Vite.
2. `src/main.jsx` inicia React, aplica la paleta azul de Universidad de Chile y resuelve la ruta del hash (`#/`, `#/actualidad`, `#/datos`, `#/memoria`, `#/soy-dt`, etc.) con `src/navigation.js`.
3. La portada y Noticias consultan `/api/news`. En desarrollo responde Vite; en producción responde `netlify/functions/news.js`. Si la solicitud falla, la interfaz usa el catálogo local como respaldo.
4. Soy DT observa el inicio de sesión con Firebase y guarda la formación y el once de la U en `localStorage`.

## Cómo cambiar contenido sin perderse

### Cambiar una noticia del radar

Abre `src/news-feed.js`. Cada noticia tiene identificador, fuente y enlace, título, resumen, categoría, fecha e imagen opcional dentro de `public/assets/`. Cambia `feedUpdatedAt` al actualizar el catálogo.

### Cambiar un artículo

Abre `src/content.js`. `body` es una lista de párrafos. `image` apunta a una ruta dentro de `public`, por ejemplo `/assets/hinchada.png`. Completa fuente y crédito para mantener la atribución clara.

### Cambiar tabla o partidos de la U

En `src/main.jsx`, `uPrimeraFixtures` define los últimos resultados de Universidad de Chile en Liga de Primera, `leagueStandings2026` define la tabla de referencia y `uCopaChileFixtures` guarda las llaves azules de Copa Chile. Al corregir datos, actualiza también la fecha de corte y la nota de fuentes.

### Cambiar el plantel o las cartas de Soy DT

- El listado completo de temporada mostrado en **El Club** vive en `src/club-rosters.js` (`uDeChileRoster`).
- Las cartas con retrato oficial de la pizarra **Soy DT** viven en `dtPlayers` dentro de `src/main.jsx`, con retratos en `public/assets/players/`.

## Ejecutar y publicar

Necesitas Node.js 22.12 o superior y npm:

```bash
npm ci
npm test
npm run dev
```

Para revisar la compilación de producción localmente:

```bash
npm run build
npm run preview
```

Si Vite termina sin errores, `dist/` queda lista para publicar en Netlify. Antes de subir cambios, revisa `git status` para confirmar que `.env.local` no aparezca.
