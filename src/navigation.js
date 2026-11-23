const legacyClubSections = {
  noticias: '/actualidad',
  club: '/memoria',
  partidos: '/datos',
  comunidad: '/comunidad',
  'soy-dt': '/soy-dt',
  escuelas: '/escuelas',
  abonos: '/abonos',
  tienda: '/tienda',
};

export const canonicalRoutes = new Set([
  '/',
  '/actualidad',
  '/memoria',
  '/datos',
  '/comunidad',
  '/soy-dt',
  '/escuelas',
  '/abonos',
  '/tienda',
  '/en-vivo',
  '/en-vivo/pantalla',
  '/en-vivo/claves',
]);

export function resolveChunchoRoute(rawRoute = '/') {
  const clean = (rawRoute || '/').replace(/\/+$/, '') || '/';
  if (canonicalRoutes.has(clean)) return { route: clean, articleId: null };
  if (clean.startsWith('/articulo/')) {
    const articleId = clean.slice('/articulo/'.length);
    if (articleId && !articleId.includes('/')) return { route: clean, articleId };
    return null;
  }
  const legacyMatch = clean.match(/^\/equipo\/u-de-chile(?:\/([^/]+))?$/);
  if (legacyMatch) {
    if (!legacyMatch[1]) return { route: '/', articleId: null };
    const mapped = legacyClubSections[legacyMatch[1]];
    return mapped ? { route: mapped, articleId: null } : null;
  }
  return null;
}
