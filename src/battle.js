import { evolutionThresholds } from './data.js';

const maxTime = 72;
const round = (amount) => Math.round(amount);

export function createBattle(first, second, random = Math.random) {
  const combatants = [first, second].map((fighter, index) => ({
    fighter, hp: 100, energy: 0, level: 0, attacks: 0, specials: 0,
    defended: 0, nextHit: 0.7 + 0.23 * index,
  }));

  return { combatants, time: 0, random, nextClash: 13 + random() * 4, status: 'running', winner: null };
}

function evolve(combatant, index, events) {
  const next = combatant.level + 1;
  if (combatant.hp <= 0 || next >= evolutionThresholds.length ||
      combatant.energy < evolutionThresholds[next]) return;
  combatant.level = next;
  combatant.hp = Math.min(100, combatant.hp + 6);
  events.push({ type: 'evolve', index, level: next });
}

function hit(battle, index, events) {
  const { combatants, random } = battle;
  const source = combatants[index];
  const target = combatants[1 - index];
  const special = source.attacks % 5 === 4 || (source.level === 2 && source.attacks % 5 === 2);
  const deflect = random() < target.fighter.guard / 570;
  const dodge = !deflect && random() < target.fighter.speed / 790;
  const critical = !dodge && !deflect && random() < 0.13;
  const base = 2.3 + source.fighter.power * 0.026 + random() * 2 + source.level * 1.2;
  const amount = dodge ? 0 : Math.max(1, round(base * (special ? 1.85 : 1) *
    (deflect ? 0.36 : 1) * (critical ? 1.48 : 1)));
  const damage = Math.min(target.hp, amount);
  target.hp -= damage;
  source.attacks++;
  if (special) source.specials++;
  if (deflect || dodge) target.defended++;
  source.energy = Math.min(100, source.energy + (special ? 10 : 5) + Number(critical) * 3);
  target.energy = Math.min(100, target.energy + (deflect || dodge ? 8 : 3 + damage * 0.46));
  source.nextHit = battle.time + 2.05 - source.fighter.speed / 170 + random() * 0.85;
  events.push({ type: 'hit', index, damage, special, deflect, dodge, critical });
  evolve(source, index, events);
  evolve(target, 1 - index, events);
}

function clash(battle, events) {
  const { combatants, random } = battle;
  const strengths = combatants.map(({ fighter, level }) => fighter.power + level * 12 + random() * 46);
  const index = strengths[0] >= strengths[1] ? 0 : 1;
  const winner = combatants[index];
  const target = combatants[1 - index];
  const damage = Math.min(target.hp, 8 + winner.level * 2);
  target.hp -= damage;
  events.push({ type: 'clash', index, damage });
  combatants.forEach((combatant, side) => {
    combatant.nextHit = battle.time + 1.65 + side * 0.35;
    combatant.energy = Math.min(100, combatant.energy + 10);
    evolve(combatant, side, events);
  });
  battle.nextClash = battle.time + 13 + random() * 5;
}

export function advanceBattle(battle, seconds) {
  if (battle.status !== 'running' || !Number.isFinite(seconds) || seconds <= 0) return [];
  const end = Math.min(maxTime, battle.time + seconds);
  const [first, second] = battle.combatants;
  const events = [];

  while (battle.status === 'running') {
    const next = Math.min(first.nextHit, second.nextHit, battle.nextClash, maxTime);
    if (next > end) {
      battle.time = end;
      break;
    }
    battle.time = next;

    if (next === battle.nextClash) clash(battle, events);
    else if (next < maxTime) hit(battle, next === first.nextHit ? 0 : 1, events);

    if (first.hp === 0 || second.hp === 0 || next === maxTime) {
      battle.status = 'finished';
      battle.winner = first.hp === second.hp ? null : first.hp > second.hp ? 0 : 1;
      events.push({ type: 'finish', winner: battle.winner });
    }
  }
  return events;
}
