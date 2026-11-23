import test from 'node:test';
import assert from 'node:assert/strict';
import { clubRosters, uDeChileRoster, fitRosterLineup } from '../src/club-rosters.js';

const formations = {
  '3-4-3': [1, 3, 4, 3],
  '4-3-3': [1, 4, 3, 3],
  '4-4-2': [1, 4, 4, 2],
  '4-5-1': [1, 4, 5, 1],
};
const slotsFor = (counts) => counts.flatMap((count, index) => Array.from({ length: count }, () => ({ role: ['POR', 'DFC', 'MED', 'DEL'][index] })));

test('only Universidad de Chile roster is present and can field eleven distinct players in all formations', () => {
  assert.deepEqual(Object.keys(clubRosters), ['u-de-chile']);
  assert.equal(uDeChileRoster.season, 2026);
  assert.equal(new Set(uDeChileRoster.players.map((player) => player.id)).size, uDeChileRoster.players.length);
  for (const [name, counts] of Object.entries(formations)) {
    const slots = slotsFor(counts);
    const lineup = fitRosterLineup([], slots, uDeChileRoster.players);
    assert.equal(lineup.length, 11, name);
    assert.equal(new Set(lineup).size, 11, name);
    lineup.forEach((id, index) => {
      assert.equal(uDeChileRoster.players.find((player) => player.id === id)?.role, slots[index].role, name);
    });
  }
});

test('formation changes retain compatible selections and draw replacements from Universidad de Chile', () => {
  const original = fitRosterLineup([], slotsFor(formations['3-4-3']), uDeChileRoster.players);
  const next = fitRosterLineup([...original, original[0], 'foreign-player'], slotsFor(formations['4-4-2']), uDeChileRoster.players);
  assert.equal(new Set(next).size, 11);
  assert(next.every((id) => uDeChileRoster.players.some((player) => player.id === id)));
  assert(next.filter((id) => original.includes(id)).length >= 10);
  next.forEach((id, index) => {
    assert.equal(uDeChileRoster.players.find((player) => player.id === id).role, slotsFor(formations['4-4-2'])[index].role);
  });
});

test('missing, invalid and incomplete saved lineups recover from Universidad de Chile roster', () => {
  const { players } = uDeChileRoster;
  for (const draft of [null, {}, ['invalid'], [players[0].id, players[0].id]]) {
    const lineup = fitRosterLineup(draft, slotsFor(formations['4-3-3']), players);
    assert.equal(new Set(lineup).size, 11);
    assert(lineup.every((id) => players.some((player) => player.id === id)));
  }
});
