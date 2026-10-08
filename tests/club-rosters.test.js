import test from 'node:test';
import assert from 'node:assert/strict';
import { clubRosters, fitRosterLineup } from '../src/club-rosters.js';

const formations = {
  '3-4-3': [1, 3, 4, 3],
  '4-3-3': [1, 4, 3, 3],
  '4-4-2': [1, 4, 4, 2],
};
const slotsFor = counts => counts.flatMap((count, index) => Array.from({ length: count }, () => ({ role: ['POR', 'DFC', 'MED', 'DEL'][index] })));

test('each club can field eleven distinct players in their positions in all formations', () => {
  assert.equal(Object.keys(clubRosters).length, 16);
  for (const [club, roster] of Object.entries(clubRosters)) {
    assert.equal(roster.season, 2026);
    assert.equal(new Set(roster.players.map(player => player.id)).size, roster.players.length, club);
    for (const counts of Object.values(formations)) {
      const slots = slotsFor(counts);
      const lineup = fitRosterLineup([], slots, roster.players);
      assert.equal(lineup.length, 11, club);
      assert.equal(new Set(lineup).size, 11, club);
      lineup.forEach((id, index) => assert.equal(roster.players.find(player => player.id === id)?.role, slots[index].role, club));
    }
  }
});

test('formation changes retain compatible selections and draw replacements from the same club', () => {
  for (const roster of Object.values(clubRosters)) {
    const original = fitRosterLineup([], slotsFor(formations['3-4-3']), roster.players);
    const next = fitRosterLineup([...original, original[0], 'foreign-player'], slotsFor(formations['4-4-2']), roster.players);
    assert.equal(new Set(next).size, 11);
    assert(next.every(id => roster.players.some(player => player.id === id)));
    assert(next.filter(id => original.includes(id)).length >= 10);
    next.forEach((id, index) => assert.equal(roster.players.find(player => player.id === id).role, slotsFor(formations['4-4-2'])[index].role));
  }
});

test('missing, invalid and incomplete saved lineups recover from the club roster', () => {
  const players = clubRosters.audax.players;
  for (const draft of [null, {}, ['invalid'], [players[0].id, players[0].id]]) {
    const lineup = fitRosterLineup(draft, slotsFor(formations['4-3-3']), players);
    assert.equal(new Set(lineup).size, 11);
    assert(lineup.every(id => players.some(player => player.id === id)));
  }
});
