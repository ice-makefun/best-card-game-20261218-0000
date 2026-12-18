// Battle engine: three lantern lanes, ember curve, keyword combat, warden AI.
// Pure rules — no DOM, no canvas — so the self-test can drive whole battles.
// Every mutating call returns a list of events the renderer turns into motion.

import { CARD_BY_ID, SUIT_KEYS } from './cards.js';

export const LANES = 3;
export const HAND_LIMIT = 7;
export const EMBER_CAP = 10;

export function createRandom(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let nextUid = 1;
function instance(defId) {
  const def = CARD_BY_ID[defId];
  return {
    uid: nextUid++, def, power: def.power, health: def.health, maxHealth: def.health,
    shield: def.kw.includes('shield'), frozen: false, sick: true, kindled: false,
  };
}

function makeSide(deckIds, hp, startEmber, rng) {
  const deck = deckIds.map(instance);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return {
    hp, maxHp: hp, ember: startEmber, maxEmber: startEmber,
    deck, hand: [], board: [null, null, null], fatigue: 0,
  };
}

export function createBattle({ playerDeck, warden, seed }) {
  const rng = createRandom(seed);
  const battle = {
    rng, round: 1, phase: 'player', winner: null,
    laneSuits: [SUIT_KEYS[seed % 4], SUIT_KEYS[(seed + 1) % 4], SUIT_KEYS[(seed + 2) % 4]],
    player: makeSide(playerDeck, 24, 1, rng),
    enemy: makeSide(warden.deck, warden.hp, warden.startEmber, rng),
    warden, log: [`${warden.name} lights the far shore.`],
    stats: { played: 0, damageDealt: 0, damageTaken: 0, spiritsLost: 0 },
  };
  drawCards(battle, 'player', 4, []);
  drawCards(battle, 'enemy', 4, []);
  return battle;
}

function other(side) { return side === 'player' ? 'enemy' : 'player'; }
function say(battle, text) {
  battle.log.push(text);
  if (battle.log.length > 6) battle.log.shift();
}

export function drawCards(battle, side, n, events) {
  const s = battle[side];
  for (let i = 0; i < n; i++) {
    if (s.deck.length === 0) {
      s.fatigue += 1;
      s.hp -= s.fatigue;
      say(battle, `${side === 'player' ? 'You' : battle.warden.name} draw from an empty deck — ${s.fatigue} fatigue.`);
      events.push({ type: 'heroDamage', side, amount: s.fatigue, fatigue: true });
      checkWinner(battle, events);
      continue;
    }
    const card = s.deck.pop();
    if (s.hand.length >= HAND_LIMIT) {
      say(battle, `${card.def.name} drifts away — hand full.`);
      events.push({ type: 'burn', side, card });
    } else {
      s.hand.push(card);
      events.push({ type: 'draw', side, card });
    }
  }
}

function damageSpirit(battle, side, lane, amount, venom, events) {
  const s = battle[side];
  const c = s.board[lane];
  if (!c || amount <= 0) return;
  if (c.shield) {
    c.shield = false;
    events.push({ type: 'shieldPop', side, lane, card: c });
    say(battle, `${c.def.name}'s shield shatters.`);
    return;
  }
  c.health -= amount;
  events.push({ type: 'damage', side, lane, amount, card: c });
  if (venom && c.health > 0) c.health = 0;
  if (c.health <= 0) {
    s.board[lane] = null;
    if (side === 'player') battle.stats.spiritsLost += 1;
    events.push({ type: 'death', side, lane, card: c });
    say(battle, `${c.def.name} goes out like a candle.`);
  }
}

function damageHero(battle, side, amount, events) {
  const s = battle[side];
  s.hp -= amount;
  if (side === 'enemy') battle.stats.damageDealt += amount;
  else battle.stats.damageTaken += amount;
  events.push({ type: 'heroDamage', side, amount });
  checkWinner(battle, events);
}

function checkWinner(battle, events) {
  if (battle.winner) return;
  if (battle.enemy.hp <= 0) battle.winner = 'player';
  else if (battle.player.hp <= 0) battle.winner = 'enemy';
  if (battle.winner) {
    battle.phase = 'over';
    events.push({ type: 'gameOver', winner: battle.winner });
    say(battle, battle.winner === 'player' ? 'The far shore goes dark. You win!' : 'Your lanterns gutter out…');
  }
}

export function canPlay(battle, side, handIndex, lane) {
  const s = battle[side];
  const card = s.hand[handIndex];
  return Boolean(card) && !battle.winner && s.ember >= card.def.cost && !s.board[lane];
}

export function playCard(battle, side, handIndex, lane) {
  const events = [];
  if (!canPlay(battle, side, handIndex, lane)) return events;
  const s = battle[side];
  const foe = battle[other(side)];
  const [card] = s.hand.splice(handIndex, 1);
  s.ember -= card.def.cost;
  card.sick = !card.def.kw.includes('rush');
  // Kindled: a spirit played under its own suit's lantern burns brighter.
  if (battle.laneSuits[lane] === card.def.suit) {
    card.kindled = true;
    card.power += 1; card.health += 1; card.maxHealth += 1;
  }
  s.board[lane] = card;
  if (side === 'player') battle.stats.played += 1;
  events.push({ type: 'play', side, lane, card });
  say(battle, `${side === 'player' ? 'You play' : battle.warden.name + ' plays'} ${card.def.name}${card.kindled ? ' — kindled +1/+1!' : '.'}`);

  switch (card.def.fx) {
    case 'draw': drawCards(battle, side, 1, events); break;
    case 'drawHeal':
      drawCards(battle, side, 1, events);
      s.hp = Math.min(s.maxHp, s.hp + 2);
      events.push({ type: 'heal', side, amount: 2 });
      break;
    case 'heal3':
      s.hp = Math.min(s.maxHp, s.hp + 3);
      events.push({ type: 'heal', side, amount: 3 });
      say(battle, `${side === 'player' ? 'Your' : 'The warden’s'} hero heals 3.`);
      break;
    case 'dmgHero2': damageHero(battle, other(side), 2, events); break;
    case 'splash1':
      for (let l = 0; l < LANES; l++) damageSpirit(battle, other(side), l, 1, false, events);
      break;
    case 'buffAll':
      for (let l = 0; l < LANES; l++) {
        const ally = s.board[l];
        if (ally && ally !== card) { ally.power += 1; events.push({ type: 'buff', side, lane: l, card: ally }); }
      }
      break;
    case 'freeze': {
      // Freeze the strongest opposing spirit that could attack next.
      let best = -1;
      for (let l = 0; l < LANES; l++) {
        const c = foe.board[l];
        if (c && !c.frozen && (best === -1 || c.power > foe.board[best].power)) best = l;
      }
      if (best >= 0) {
        foe.board[best].frozen = true;
        events.push({ type: 'freeze', side: other(side), lane: best, card: foe.board[best] });
        say(battle, `${foe.board[best].def.name} is frozen in mist.`);
      }
      break;
    }
    default: break;
  }
  checkWinner(battle, events);
  return events;
}

// All ready spirits of `side` attack, lane by lane. A Guard in the lane must
// be fought first; otherwise the opposing spirit, otherwise the hero.
export function resolveAttacks(battle, side) {
  const events = [];
  const s = battle[side];
  const foeSide = other(side);
  const foe = battle[foeSide];
  for (let lane = 0; lane < LANES && !battle.winner; lane++) {
    const attacker = s.board[lane];
    if (!attacker || attacker.sick) continue;
    if (attacker.frozen) {
      attacker.frozen = false;
      events.push({ type: 'thaw', side, lane, card: attacker });
      say(battle, `${attacker.def.name} thaws out and misses its attack.`);
      continue;
    }
    const defender = foe.board[lane];
    events.push({ type: 'attack', side, lane, card: attacker, target: defender ? 'spirit' : 'hero' });
    if (defender) {
      const venomA = attacker.def.kw.includes('venom');
      const venomD = defender.def.kw.includes('venom');
      const atkPower = attacker.power;
      const defPower = defender.power;
      say(battle, `${attacker.def.name} clashes with ${defender.def.name}.`);
      damageSpirit(battle, foeSide, lane, atkPower, venomA, events);
      damageSpirit(battle, side, lane, defPower, venomD, events);
    } else {
      say(battle, `${attacker.def.name} strikes ${foeSide === 'player' ? 'you' : battle.warden.name} for ${attacker.power}.`);
      damageHero(battle, foeSide, attacker.power, events);
    }
  }
  return events;
}

function startTurn(battle, side, events) {
  const s = battle[side];
  s.maxEmber = Math.min(EMBER_CAP, s.maxEmber + 1);
  s.ember = s.maxEmber;
  for (const c of s.board) if (c) c.sick = false;
  drawCards(battle, side, 1, events);
}

// Warden AI: spend ember on the strongest affordable spirits, prefer lanes
// that block a big attacker or match the lantern suit, then attack.
export function wardenTurn(battle) {
  const events = [];
  if (battle.winner) return events;
  battle.phase = 'enemy';
  events.push({ type: 'banner', text: `${battle.warden.name}’s turn` });
  startTurn(battle, 'enemy', events);
  const s = battle.enemy;
  let guard = 0;
  while (!battle.winner && guard++ < 8) {
    let bestIdx = -1;
    for (let i = 0; i < s.hand.length; i++) {
      const c = s.hand[i];
      if (c.def.cost > s.ember) continue;
      if (bestIdx === -1 || c.def.cost > s.hand[bestIdx].def.cost ||
          (c.def.cost === s.hand[bestIdx].def.cost && c.power > s.hand[bestIdx].power)) bestIdx = i;
    }
    if (bestIdx === -1) break;
    const card = s.hand[bestIdx];
    let bestLane = -1;
    let bestScore = -Infinity;
    for (let lane = 0; lane < LANES; lane++) {
      if (s.board[lane]) continue;
      let score = battle.rng() * 0.5;
      const threat = battle.player.board[lane];
      if (threat) score += threat.power * 1.4;            // block the biggest attacker
      else score += 2.2;                                    // open lane = face damage
      if (battle.laneSuits[lane] === card.def.suit) score += 2.5; // kindle bonus
      if (card.def.kw.includes('guard') && threat) score += 1.5;
      if (score > bestScore) { bestScore = score; bestLane = lane; }
    }
    if (bestLane === -1) break;
    events.push(...playCard(battle, 'enemy', bestIdx, bestLane));
  }
  if (!battle.winner) events.push(...resolveAttacks(battle, 'enemy'));
  if (!battle.winner) {
    battle.round += 1;
    battle.phase = 'player';
    startTurn(battle, 'player', events);
    events.push({ type: 'banner', text: `Round ${battle.round} — your turn` });
    say(battle, `Round ${battle.round}. Your lanterns flare.`);
  }
  return events;
}

export function endPlayerTurn(battle) {
  const events = [];
  if (battle.phase !== 'player' || battle.winner) return events;
  battle.phase = 'anim';
  events.push({ type: 'banner', text: 'Your spirits attack!' });
  events.push(...resolveAttacks(battle, 'player'));
  if (!battle.winner) events.push(...wardenTurn(battle));
  return events;
}
