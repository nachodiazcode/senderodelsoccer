import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveChunchoRoute } from '../src/navigation.js';

test('canonical Universidad de Chile routes resolve directly', () => {
  for (const path of ['/', '/actualidad', '/memoria', '/datos', '/comunidad', '/soy-dt', '/escuelas', '/abonos', '/tienda', '/en-vivo', '/en-vivo/pantalla', '/en-vivo/claves']) {
    assert.deepEqual(resolveChunchoRoute(path), { route: path, articleId: null });
    assert.deepEqual(resolveChunchoRoute(`${path}/`), { route: path, articleId: null });
  }
});

test('article routes extract the article identifier', () => {
  assert.deepEqual(
    resolveChunchoRoute('/articulo/goleada-u-nublense-fecha24'),
    { route: '/articulo/goleada-u-nublense-fecha24', articleId: 'goleada-u-nublense-fecha24' },
  );
  assert.equal(resolveChunchoRoute('/articulo/'), null);
  assert.equal(resolveChunchoRoute('/articulo/a/b'), null);
});

test('legacy Universidad de Chile /equipo/u-de-chile bookmarks map to canonical routes', () => {
  assert.deepEqual(resolveChunchoRoute('/equipo/u-de-chile'), { route: '/', articleId: null });
  assert.deepEqual(resolveChunchoRoute('/equipo/u-de-chile/noticias'), { route: '/actualidad', articleId: null });
  assert.deepEqual(resolveChunchoRoute('/equipo/u-de-chile/club'), { route: '/memoria', articleId: null });
  assert.deepEqual(resolveChunchoRoute('/equipo/u-de-chile/partidos'), { route: '/datos', articleId: null });
  assert.deepEqual(resolveChunchoRoute('/equipo/u-de-chile/soy-dt'), { route: '/soy-dt', articleId: null });
  assert.equal(resolveChunchoRoute('/equipo/u-de-chile/unknown'), null);
});

test('team directory and other clubs routes are rejected', () => {
  for (const route of [
    '/equipos',
    '/equipo/',
    '/equipo/colo-colo',
    '/equipo/colo-colo/noticias',
    '/equipo/u-catolica',
    '/equipo/deportes-concepcion',
    '/equipo/everton/soy-dt',
  ]) {
    assert.equal(resolveChunchoRoute(route), null, route);
  }
});
