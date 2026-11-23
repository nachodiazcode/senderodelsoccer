# El Sendero del Chuncho

Sitio editorial dedicado exclusivamente a **Universidad de Chile**: noticias, análisis táctico, campaña 2026, historia del club, comunidad y el modo de juego Soy DT. Está construido con React y Vite.

> ¿Quieres entender cómo está armado? Parte por la [Guía del proyecto](docs/GUIA_DEL_PROYECTO.md): explica el recorrido desde que abres la página hasta que aparecen los datos, las imágenes, el plantel 2026 y el acceso de Soy DT.
>
> Prefer English? Read the [English project guide](docs/PROJECT_GUIDE.en.md).

## Funcionalidades

- Portada dedicada a Universidad de Chile con resumen de temporada, último partido, Copa Chile y radar azul.
- Radar de titulares verificados alimentado por una API ligera (`/api/news`).
- Buscador en vivo, filtros por categoría y archivo de historias guardadas en el navegador.
- Campaña de la U en Liga de Primera 2026, tabla de posiciones y llaves de la U en Copa Chile.
- **Soy DT 2.1**: cartas del plantel azul con retratos oficiales, banca con búsqueda y filtros, esquemas `3–4–3`, `4–3–3`, `4–4–2` y `4–5–1`, y guardado del once en el navegador.
- Sección **El Club** con galería visual, plantel 2026 por posición, línea de tiempo histórica y canales oficiales de Universidad de Chile.
- Secciones de **Tribuna**, **Escuelas**, **Abonos** y **Tienda** enfocadas en la U.

## Desarrollo local

Requiere Node.js 22.12 o superior y npm.

```bash
npm ci
npm run dev
```

Abre la dirección que indique Vite en la terminal.

La API de noticias queda disponible durante el desarrollo en:

```text
GET /api/news
GET /api/news?limit=3
GET /api/news?topic=Copa%20Chile
GET /api/news?q=Guerrero
```

En local la sirve un middleware de Vite y en producción una Netlify Function. El acceso de Soy DT usa Firebase Authentication (email/contraseña y Google); Firebase emite y renueva el ID token JWT y mantiene la sesión en el SDK. El once se guarda en el navegador actual.

### Configurar Firebase Authentication

1. Copia `.env.example` a `.env.local` y completa las seis variables `VITE_FIREBASE_*` desde la configuración de tu app web en Firebase.
2. En Firebase Console → Authentication → Proveedores, activa **Correo electrónico/contraseña** y **Google**.
3. En Authentication → Configuración → Dominios autorizados, incluye `localhost` y `senderodelchuncho.netlify.app` (más el dominio propio si lo conectas).
4. Agrega esas mismas seis variables como variables de entorno del sitio en Netlify y vuelve a desplegar.

La configuración web de Firebase se incluye en el cliente y no es una clave privada. No agregues credenciales de Admin SDK ni secretos JWT propios a variables `VITE_*`.

## Compilación y vista previa

```bash
npm run build
npm run preview
```

La compilación genera el directorio `dist/`, listo para hosting estático. Ejecuta `npm test` para validar el plantel de Universidad de Chile, la pizarra de Soy DT, las rutas del sitio y el catálogo de noticias e imágenes.

## Estructura

```text
public/assets/             Imágenes, retratos y escudo de Universidad de Chile
src/main.jsx               Navegación, componentes y páginas del sitio
src/content.js             Crónicas, análisis y textos de memoria azul
src/news-feed.js           Catálogo y filtros del radar informativo de la U
src/club-rosters.js        Plantel 2026 de Universidad de Chile y ajuste por formación
src/navigation.js          Rutas del sitio y compatibilidad con enlaces previos de la U
src/firebase.js            Inicio de Firebase Authentication
src/styles.css             Estilos, tema azul y diseño responsive
netlify/functions/news.js  Endpoint de noticias para producción
index.html                 Documento de entrada
vite.config.js             Configuración de Vite
```

## Alcance

Los artículos, resultados, tabla de Liga de Primera y partidos de Copa Chile son datos editoriales versionados, con sus fuentes y fecha de corte señaladas en la interfaz. La API incluida entrega el catálogo versionado: no extrae contenido automáticamente de Google ni de terceros.

## Rutas principales

- `#/` — Portada de Universidad de Chile
- `#/memoria` — El Club: historia, galería, plantel 2026 y canales oficiales
- `#/actualidad` — Radar de noticias y crónicas propias
- `#/datos` — Últimos partidos de la U, tabla de Liga de Primera 2026 y Copa Chile
- `#/soy-dt` — Pizarra interactiva de Soy DT
- `#/comunidad` — La Tribuna
- `#/escuelas`, `#/abonos`, `#/tienda` — Guías hacia canales oficiales de la U

## Despliegue en Netlify

Sitio publicado: https://senderodelchuncho.netlify.app

La configuración de compilación está en `netlify.toml`. Para publicar una actualización con la CLI de Netlify autenticada y el proyecto vinculado:

```bash
npm ci
npm run build
netlify deploy --prod --dir dist --no-build
```
