# El Sendero del Soccer

Sitio editorial de fútbol chileno con personalización por club, noticias, datos de competición y el modo de juego Soy DT. Está construido con React y Vite.

> ¿Quieres entender cómo está armado? Parte por la [Guía del proyecto](docs/GUIA_DEL_PROYECTO.md): explica el recorrido desde que abres la página hasta que aparecen los datos, las imágenes, el tema del club y el acceso de Soy DT.
>
> Prefer English? Read the [English project guide](docs/PROJECT_GUIDE.en.md).

## Funcionalidades

- Inicio general con noticias de distintos clubes, resultados, próximos partidos y tabla.
- Directorio de 16 equipos con búsqueda y portadas propias.
- Equipo favorito opcional: la portada general conserva su identidad al volver desde un club.
- Radar de titulares externos alimentado por una API ligera.
- Buscador en vivo y filtros por categoría.
- Ticker de noticias y módulo del próximo partido.
- Tabla de posiciones de demostración.
- Soy DT 2.1 para todos los clubes: cartas de jugadores, banca con búsqueda y filtros, esquemas 3–4–3, 4–3–3 y 4–4–2, y once guardado por equipo.
- Secciones de videos, historia e identidad del club, con plantel de temporada por posición.
- Bloque visual de newsletter y recursos gráficos locales.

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
GET /api/news?topic=Agenda
GET /api/news?q=Libertadores
```

En local la sirve un middleware de Vite y en producción una Netlify Function. El acceso de Soy DT usa Firebase Authentication (email/contraseña y Google); Firebase emite y renueva el ID token JWT y mantiene la sesión en el SDK. Las cuentas no dependen de la memoria de una función serverless. El once sigue guardándose en el navegador actual; todavía no se sincroniza entre dispositivos.

### Configurar Firebase Authentication

1. Copia `.env.example` a `.env.local` y completa las seis variables `VITE_FIREBASE_*` desde la configuración de tu app web en Firebase.
2. En Firebase Console → Authentication → Proveedores, activa **Correo electrónico/contraseña** y **Google**.
3. En Authentication → Configuración → Dominios autorizados, incluye `localhost` y `elsenderodelsoccer.netlify.app` (más el dominio propio si lo conectas).
4. Agrega esas mismas seis variables como variables de entorno del sitio en Netlify y vuelve a desplegar.

La configuración web de Firebase se incluye en el cliente y no es una clave privada. No agregues credenciales de Admin SDK ni secretos JWT propios a variables `VITE_*`. Correo/contraseña y Google están disponibles en el plan Spark sin costo, sujetos a los límites vigentes de Firebase.

## Compilación y vista previa

```bash
npm run build
npm run preview
```

La compilación genera el directorio `dist/`, listo para un hosting estático. `npm run preview` permite revisar esa compilación localmente.

## Estructura

```text
public/assets/   Imágenes y recursos gráficos
src/main.jsx     Navegación, componentes y páginas de club
src/GeneralHomePage.jsx Inicio general y directorio de equipos
src/GeneralNewsPage.jsx Noticias de todos los clubes con filtros
src/navigation.js Rutas de club y selección editorial de la portada
src/general-home.css Estilos de la portada general y directorio
src/news-feed.js Catálogo y filtros del radar informativo
src/club-rosters.js Planteles 2026 y selección de once por formación
src/firebase.js  Inicio de Firebase Authentication
src/styles.css   Estilos y diseño responsive
netlify/functions/news.js  Endpoint de noticias para producción
index.html       Documento de entrada
vite.config.js   Configuración de Vite
```

## Alcance

Los artículos, resultados, posiciones y fixture de Copa Chile son datos editoriales versionados, con sus fuentes y fecha de corte señaladas en la interfaz. La API incluida entrega el catálogo versionado: no extrae contenido automáticamente de Google ni de los medios. Para actualizaciones automáticas se requiere conectar un proveedor autorizado o un CMS.

## Planteles de Soy DT

Los 16 catálogos de temporada de `src/club-rosters.js` se consultaron en ESPN el 8 de octubre de 2026. Incluyen juveniles y no equivalen a una convocatoria oficial. Los 15 clubes distintos de la U usan su catálogo completo en el juego de cartas; la U conserva sus cartas y alineaciones anteriores. Cada ficha de El Club muestra nombres, dorsales, posiciones y enlaces a la fuente. Las valoraciones de los nuevos catálogos son parámetros uniformes del juego, no estadísticas reales.

Las alineaciones se guardan por club. Las preferencias de la pizarra anterior se recuperan cuando sus jugadores siguen en el catálogo. Los cambios de formación mantienen selecciones compatibles y completan posiciones desde la banca, sin duplicar jugadores ni mezclar clubes.

Ejecuta `npm test` para validar los catálogos, la recuperación de alineaciones, las rutas de club y la conservación de las fotos en el radar general.

### Recorrido de la portada

- `#/` abre el inicio general sin exigir un equipo favorito.
- `#/equipos` permite buscar y abrir cualquiera de los 16 clubes.
- `#/equipo/deportes-concepcion` y `#/equipo/u-de-chile` abren sus portadas.
- Las secciones de cada club conservan su contexto: `#/equipo/deportes-concepcion/noticias`, `#/equipo/deportes-concepcion/club` y `#/equipo/deportes-concepcion/soy-dt`.
- `#/actualidad` reúne todas las noticias con un filtro opcional por equipo.
- Elegir un favorito desde el selector guarda la preferencia. Recorrer otras portadas no la reemplaza.

## Despliegue en Netlify

Sitio publicado: https://elsenderodelsoccer.netlify.app

La configuración de compilación está en `netlify.toml`. Para publicar una actualización con la CLI de Netlify autenticada y el proyecto vinculado:

```bash
npm ci
npm run build
netlify deploy --prod --dir dist --no-build
```

El despliegue se puede realizar desde la CLI; un push a GitHub sólo dispara despliegue automático si la integración del repositorio está activada en Netlify.
