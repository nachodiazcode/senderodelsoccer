import test from 'node:test';
import assert from 'node:assert/strict';
import { bookedPlayers, liveKeys, liveMatch, liveTeams } from '../src/live-lineup.js';
import { uDeChileRoster } from '../src/club-rosters.js';

test('each live lineup has eleven players, one goalkeeper and unique shirt numbers', () => {
  for (const side of ['home', 'away']) {
    const { players, formation } = liveTeams[side];
    assert.equal(players.length, 11, side);
    assert.equal(players.filter((player) => player.role === 'POR').length, 1, side);
    assert.equal(new Set(players.map((player) => player.number)).size, 11, side);
    const outfield = formation.split('-').map(Number).reduce((sum, count) => sum + count, 0);
    assert.equal(outfield, 10, `${side} formation ${formation}`);
  }
});

test('players stay inside their own half of the horizontal pitch', () => {
  for (const player of liveTeams.home.players) assert.ok(player.x > 0 && player.x < 50 && player.y > 0 && player.y < 100, player.name);
  for (const player of liveTeams.away.players) assert.ok(player.x > 50 && player.x < 100 && player.y > 0 && player.y < 100, player.name);
});

test('Universidad de Chile starters match the 2026 roster names and numbers', () => {
  for (const player of liveTeams.away.players) {
    const rosterPlayer = uDeChileRoster.players.find((candidate) => candidate.name === player.name);
    if (rosterPlayer) assert.equal(rosterPlayer.number, String(player.number), player.name);
    else assert.ok(['Agustín Arce'].includes(player.name), `${player.name} is not in the roster`);
  }
});

test('live match state lists the booked players', () => {
  assert.deepEqual(bookedPlayers().map((player) => `${player.team} ${player.number}`), ['OHI 6', 'U. DE CHILE 3']);
  assert.equal(liveMatch.substitutions, 0);
});

test('analysis duels point to real starters and their counts match the chips', () => {
  const has = (team, number) => team.players.some((player) => player.number === number);
  for (const duel of liveKeys.duels) {
    for (const number of duel.u) assert.ok(has(liveTeams.away, number), `U ${number} in ${duel.zone}`);
    for (const number of duel.rival) assert.ok(has(liveTeams.home, number), `OHI ${number} in ${duel.zone}`);
    assert.equal(duel.count, `${duel.u.length} vs ${duel.rival.length}`, duel.zone);
  }
  const outfield = (team) => team.players.filter((player) => player.role !== 'POR').length;
  assert.equal(new Set(liveKeys.duels.flatMap((duel) => duel.u)).size, outfield(liveTeams.away));
  assert.equal(new Set(liveKeys.duels.flatMap((duel) => duel.rival)).size, outfield(liveTeams.home));
});

test('suggested changes use roster numbers and take off a current starter', () => {
  for (const change of liveKeys.changes) {
    const incoming = uDeChileRoster.players.find((player) => player.name.endsWith(change.on.short));
    assert.equal(incoming?.number, String(change.on.number), change.on.short);
    assert.ok(liveTeams.away.players.some((player) => player.number === change.off.number && player.short === change.off.short), change.off.short);
  }
});
