import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceBattle, createBattle } from '../src/battle.js';
import { fighters } from '../../assets/personagens/elenco.js';

function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test('both fighters start at base and unlock forms in order during a duel', () => {
  const battle = createBattle(fighters[0], fighters[1], seeded(3));
  assert.deepEqual(battle.combatants.map(({ hp, level }) => [hp, level]), [[100, 0], [100, 0]]);
  const events = advanceBattle(battle, 72);
  for (const index of [0, 1]) {
    const evolutions = events.filter((event) => event.type === 'evolve' && event.index === index);
    assert.deepEqual(evolutions.map(({ level }) => level), [1, 2]);
  }
  assert.ok(events.some(({ type }) => type === 'clash'));
  assert.ok(events.some(({ special }) => special));
  assert.equal(events.at(-1).type, 'finish');
  assert.equal(battle.status, 'finished');
});

test('all matchups terminate and keep hit points and evolution charge bounded', () => {
  for (const [index, attacker] of fighters.entries()) {
    for (const defender of fighters) {
      if (attacker === defender) continue;
      const battle = createBattle(attacker, defender, seeded(index + 4));
      for (let second = 0; second < 72; second++) {
        advanceBattle(battle, 1);
        for (const { hp, energy, level } of battle.combatants) {
          assert.ok(hp >= 0 && hp <= 100);
          assert.ok(energy >= 0 && energy <= 100);
          assert.ok(level >= 0 && level <= 2);
        }
      }
      const [left, right] = battle.combatants;
      const expected = left.hp === right.hp ? null : left.hp > right.hp ? 0 : 1;
      assert.equal(battle.status, 'finished');
      assert.equal(battle.winner, expected);
      const endTime = battle.time;
      assert.deepEqual(advanceBattle(battle, 8), []);
      assert.equal(battle.time, endTime);
    }
  }
});

test('changing the size of elapsed time updates preserves the outcome', () => {
  const play = (chunk) => {
    const battle = createBattle(fighters[2], fighters[3], seeded(9));
    const events = [];
    while (battle.status === 'running') events.push(...advanceBattle(battle, chunk));
    return { events, time: battle.time, winner: battle.winner, combatants: battle.combatants };
  };
  assert.deepEqual(play(0.05), play(3));
});
