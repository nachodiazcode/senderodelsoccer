import test from 'node:test';
import assert from 'node:assert/strict';
import { clubDestination, getClubRoute, selectVariedStories } from '../src/navigation.js';

const teams = [
  { id: 'u-de-chile', name: 'Universidad de Chile' },
  { id: 'deportes-concepcion', name: 'Deportes Concepción' },
];

test('direct club URLs retain their club when opening news, history, or tactics', () => {
  for (const team of teams) {
    const home = getClubRoute(`/equipo/${team.id}`, teams);
    assert.equal(home.team, team);
    assert.equal(home.section, '/');

    for (const [target, section] of [['/actualidad', 'noticias'], ['/memoria', 'club'], ['/soy-dt', 'soy-dt']]) {
      const destination = clubDestination(target, home.team.id);
      assert.equal(destination, `/equipo/${team.id}/${section}`);
      const nextRoute = getClubRoute(destination, teams);
      assert.equal(nextRoute.team, team);
      assert.equal(nextRoute.section, target);
    }
  }
});

test('general home and the team directory stay outside club scope', () => {
  for (const team of teams) {
    assert.equal(clubDestination('/', team.id), '/');
    assert.equal(clubDestination('/equipos', team.id), '/equipos');
  }
  assert.equal(getClubRoute('/', teams), null);
  assert.equal(getClubRoute('/equipos', teams), null);
  assert.equal(clubDestination('/actualidad', undefined), '/actualidad');
});

test('links to an explicit different club are preserved', () => {
  const destination = clubDestination('/equipo/deportes-concepcion/noticias', 'u-de-chile');
  assert.equal(destination, '/equipo/deportes-concepcion/noticias');
  assert.equal(getClubRoute(destination, teams).team.id, 'deportes-concepcion');
});

test('unknown clubs, sections, and malformed club URLs are rejected', () => {
  for (const route of [
    '/equipo/unknown-club',
    '/equipo/unknown-club/noticias',
    '/equipo/u-de-chile/unknown-section',
    '/equipo/u-de-chile/noticias/extra',
    '/equipo/',
  ]) assert.equal(getClubRoute(route, teams), null, route);
  assert.equal(getClubRoute('/equipo/u-de-chile/noticias/', teams).section, '/actualidad');
});

const stories = [
  { id: 'u-first', clubIds: ['u-de-chile'] },
  { id: 'u-second', clubIds: ['u-de-chile'] },
  { id: 'concepcion-first', clubIds: ['deportes-concepcion'] },
  { id: 'u-third', clubIds: ['u-de-chile'] },
  { id: 'everton-first', clubIds: ['everton'] },
];

test('general headlines give distinct clubs their first place before repeated coverage', () => {
  assert.deepEqual(selectVariedStories(stories, 3).map((item) => item.id), ['u-first', 'concepcion-first', 'everton-first']);
  assert.deepEqual(selectVariedStories(stories, 4).map((item) => item.id), ['u-first', 'concepcion-first', 'everton-first', 'u-second']);
  assert.deepEqual(stories.map((item) => item.id), ['u-first', 'u-second', 'concepcion-first', 'u-third', 'everton-first']);
});

test('varied selection honors small limits and fills remaining slots in input order', () => {
  assert.deepEqual(selectVariedStories(stories, 1), [stories[0]]);
  assert.deepEqual(selectVariedStories(stories, 2), [stories[0], stories[2]]);
  assert.deepEqual(selectVariedStories(stories, 10), [stories[0], stories[2], stories[4], stories[1], stories[3]]);
  assert.deepEqual(selectVariedStories([], 6), []);
});

test('a story perspective counts as its represented club', () => {
  const perspectives = [
    { id: 'u-perspective', clubIds: ['u-de-chile', 'everton'], perspectiveClubId: 'u-de-chile' },
    { id: 'everton-perspective', clubIds: ['u-de-chile', 'everton'], perspectiveClubId: 'everton' },
    { id: 'u-follow-up', clubIds: ['u-de-chile'] },
  ];
  assert.deepEqual(selectVariedStories(perspectives, 2), perspectives.slice(0, 2));
});
