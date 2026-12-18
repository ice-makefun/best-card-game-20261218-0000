// Boot, input, campaign flow, event animation, screenshot poses, self-test.

import { CARD_BY_ID, REWARD_POOL, STARTER_DECK, SUITS, WARDENS } from './cards.js';
import { createBattle, createRandom, endPlayerTurn, playCard, resolveAttacks, wardenTurn } from './state.js';
import { BOARD_H, ENEMY_Y, HAND_H, HAND_W, HAND_Y, LANE_X, PLAYER_Y, draw, handX } from './render.js';
import { H, W, text } from './art.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const baseSeed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1e9);

const SAVE_KEY = 'lanterns-ninth-tide-v1';
function loadCampaign() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SAVE_KEY) || 'null');
    if (raw && Array.isArray(raw.deck) && raw.deck.every((id) => CARD_BY_ID[id])) return raw;
  } catch { /* fresh start */ }
  return { cleared: 0, deck: [...STARTER_DECK] };
}
function saveCampaign() {
  try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(view.campaign)); } catch { /* private mode */ }
}

const view = {
  screen: 'title', battle: null, campaign: loadCampaign(), quick: false,
  selected: null, hoverHand: null, previewCard: null, rewards: [],
  buttons: [], mouse: { x: -99, y: -99 }, floaters: [], particles: [], lunges: [],
  banner: null, hint: '', help: false, shake: 0, animating: false,
};

function announce(msg) { status.textContent = msg; }
function banner(textValue, ms = 1300) { view.banner = { text: textValue, until: performance.now() + ms }; }
function floater(x, y, textValue, color, size = 26) {
  view.floaters.push({ x, y, text: textValue, color, size, born: performance.now() });
}
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 130;
    view.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      r: 2 + Math.random() * 3.5, color, born: performance.now(), life: 650 + Math.random() * 450,
    });
  }
}

function startBattle(wardenIndex, quick = false) {
  view.quick = quick;
  view.wardenIndex = wardenIndex;
  view.battle = createBattle({
    playerDeck: view.campaign.deck,
    warden: WARDENS[wardenIndex],
    seed: (baseSeed + wardenIndex * 7919 + Math.floor(Math.random() * 100000)) >>> 0,
  });
  view.screen = 'battle';
  view.selected = null;
  view.previewCard = null;
  banner(`${WARDENS[wardenIndex].name}`, 1500);
  announce(`Battle against ${WARDENS[wardenIndex].name}. Your turn.`);
  sfx.play();
}

function laneCenter(side, lane) {
  return { x: LANE_X[lane], y: (side === 'player' ? PLAYER_Y : ENEMY_Y) + BOARD_H / 2 };
}

// Play engine events back as sound, floaters, lunges and bursts, one beat each.
function animateEvents(events, done) {
  if (!events.length) { done && done(); return; }
  view.animating = true;
  let i = 0;
  const step = () => {
    if (i >= events.length) {
      view.animating = false;
      view.lunges = [];
      done && done();
      return;
    }
    const e = events[i++];
    let delay = 130;
    if (e.type === 'banner') { banner(e.text, 1100); delay = 480; }
    else if (e.type === 'play') {
      const c = laneCenter(e.side, e.lane);
      burst(c.x, c.y, SUITS[e.card.def.suit].color, 14);
      if (e.card.kindled) { floater(c.x, c.y - 70, 'KINDLED +1/+1', '#ffd166', 20); sfx.kindle(); }
      else sfx.play();
      delay = 430;
    } else if (e.type === 'attack') {
      view.lunges = [{ side: e.side, lane: e.lane, f: 0 }];
      const started = performance.now();
      const tick = () => {
        const f = (performance.now() - started) / 360;
        if (view.lunges[0]) view.lunges[0].f = Math.min(1, f);
        if (f < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      sfx.attack();
      delay = 400;
    } else if (e.type === 'damage') {
      const c = laneCenter(e.side, e.lane);
      floater(c.x, c.y - 40, `-${e.amount}`, '#ff8a7a', 30);
      burst(c.x, c.y, '#ff8a7a', 10);
      sfx.hurt();
      delay = 300;
    } else if (e.type === 'death') {
      const c = laneCenter(e.side, e.lane);
      burst(c.x, c.y, '#ffe9b8', 26);
      floater(c.x, c.y, '✦', '#ffe9b8', 34);
      sfx.death();
      delay = 380;
    } else if (e.type === 'heroDamage') {
      const x = 82;
      const y = e.side === 'player' ? 588 : 92;
      floater(x, y - 66, `-${e.amount} HP`, '#ff6b81', 30);
      burst(x, y, '#ff6b81', 18);
      view.shake = e.side === 'player' ? 9 : 5;
      sfx.hurt();
      delay = 420;
    } else if (e.type === 'heal') {
      floater(82, e.side === 'player' ? 522 : 26, `+${e.amount} HP`, '#7ed491', 24);
      sfx.heal();
      delay = 320;
    } else if (e.type === 'freeze') {
      const c = laneCenter(e.side, e.lane);
      floater(c.x, c.y - 60, 'FROZEN', '#aee6ff', 22);
      sfx.freeze();
      delay = 340;
    } else if (e.type === 'shieldPop') {
      const c = laneCenter(e.side, e.lane);
      floater(c.x, c.y - 60, 'SHIELD!', '#aee6ff', 20);
      sfx.shield();
      delay = 300;
    } else if (e.type === 'buff') {
      const c = laneCenter(e.side, e.lane);
      floater(c.x, c.y - 60, '+1 power', '#ffd166', 19);
      delay = 220;
    } else if (e.type === 'draw' && e.side === 'player') {
      sfx.draw();
      delay = 150;
    } else if (e.type === 'gameOver') {
      delay = 650;
    }
    setTimeout(step, delay);
  };
  step();
}

function afterBattleCheck() {
  const battle = view.battle;
  if (!battle || !battle.winner) return;
  if (battle.winner === 'player') {
    sfx.win();
    if (!view.quick && view.wardenIndex === view.campaign.cleared) {
      view.campaign.cleared = Math.min(5, view.campaign.cleared + 1);
      saveCampaign();
    }
    view.screen = 'victory';
    announce('Victory!');
  } else {
    sfx.lose();
    view.screen = 'defeat';
    announce('Defeat.');
  }
}

function tryPlaySelected(lane) {
  const battle = view.battle;
  if (!battle || view.selected === null || view.animating) return;
  const card = battle.player.hand[view.selected];
  if (!card) return;
  if (battle.player.board[lane]) { view.hint = 'That lane is occupied.'; return; }
  if (battle.player.ember < card.def.cost) { view.hint = `Need ${card.def.cost} ember — you have ${battle.player.ember}.`; return; }
  view.hint = '';
  const events = playCard(battle, 'player', view.selected, lane);
  view.selected = null;
  animateEvents(events, afterBattleCheck);
}

function doEndTurn() {
  const battle = view.battle;
  if (!battle || battle.phase !== 'player' || view.animating || battle.winner) return;
  view.selected = null;
  view.hint = '';
  sfx.endTurn();
  const events = endPlayerTurn(battle);
  animateEvents(events, afterBattleCheck);
}

function offerRewards() {
  const rng = createRandom((baseSeed ^ (view.campaign.cleared * 2654435761)) >>> 0);
  const pool = [...REWARD_POOL];
  view.rewards = [];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(rng() * pool.length);
    view.rewards.push(CARD_BY_ID[pool.splice(idx, 1)[0]]);
  }
  view.screen = 'reward';
}

function handleButton(id) {
  sfx.click();
  if (id === 'campaign') {
    if (view.campaign.cleared >= 5) { view.campaign = { cleared: 0, deck: [...STARTER_DECK] }; saveCampaign(); }
    view.screen = 'map';
  } else if (id === 'quick') startBattle(Math.floor(Math.random() * WARDENS.length), true);
  else if (id === 'help') view.help = true;
  else if (id === 'closeHelp') view.help = false;
  else if (id === 'title') view.screen = 'title';
  else if (id === 'map') view.screen = view.quick ? 'title' : 'map';
  else if (id === 'fight') startBattle(Math.min(4, view.campaign.cleared));
  else if (id === 'endTurn') doEndTurn();
  else if (id === 'flee') { view.screen = view.quick ? 'title' : 'map'; view.battle = null; }
  else if (id === 'draft') offerRewards();
  else if (id.startsWith('reward')) {
    const def = view.rewards[Number(id.slice(6))];
    if (def) {
      view.campaign.deck.push(def.id);
      saveCampaign();
      announce(`${def.name} added to your deck.`);
    }
    view.screen = 'map';
  } else if (id === 'retry') startBattle(view.wardenIndex, view.quick);
  else if (id === 'again') {
    view.campaign = { cleared: 0, deck: [...STARTER_DECK] };
    saveCampaign();
    view.screen = 'map';
  }
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}

function handIndexAt(x, y) {
  const battle = view.battle;
  if (!battle) return null;
  const hand = battle.player.hand;
  for (let i = hand.length - 1; i >= 0; i--) {
    const hx = handX(i, hand.length);
    if (x >= hx && x <= hx + HAND_W && y >= HAND_Y - 40 && y <= HAND_Y + HAND_H) return i;
  }
  return null;
}
function laneAt(x, y) {
  for (let lane = 0; lane < 3; lane++) {
    if (Math.abs(x - LANE_X[lane]) <= 74 && y >= PLAYER_Y - 16 && y <= PLAYER_Y + BOARD_H + 10) return lane;
  }
  return null;
}
function boardCardAt(x, y) {
  const battle = view.battle;
  if (!battle) return null;
  for (const side of ['enemy', 'player']) {
    const top = side === 'player' ? PLAYER_Y : ENEMY_Y;
    for (let lane = 0; lane < 3; lane++) {
      const card = battle[side].board[lane];
      if (card && Math.abs(x - LANE_X[lane]) <= 67 && y >= top && y <= top + BOARD_H) return card;
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  view.mouse = toLogical(event);
  if (view.screen === 'battle' && view.battle) {
    view.hoverHand = handIndexAt(view.mouse.x, view.mouse.y);
    const handCard = view.hoverHand !== null ? view.battle.player.hand[view.hoverHand] : null;
    const board = boardCardAt(view.mouse.x, view.mouse.y);
    const shown = handCard || board;
    view.previewCard = shown ? { def: shown.def, inst: shown } : view.previewCard;
  }
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  view.mouse = p;
  if (view.help) {
    const b = view.buttons.find((btn) => btn.id === 'closeHelp' && p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h);
    if (b) handleButton('closeHelp');
    return;
  }
  const btn = [...view.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { handleButton(btn.id); return; }
  if (view.screen !== 'battle' || !view.battle || view.animating) return;
  const hi = handIndexAt(p.x, p.y);
  if (hi !== null) {
    view.selected = view.selected === hi ? null : hi;
    const card = view.battle.player.hand[hi];
    view.previewCard = { def: card.def, inst: card };
    view.hint = view.selected !== null ? `${card.def.name}: now click a glowing lane (Q/W/E).` : '';
    sfx.select();
    return;
  }
  const lane = laneAt(p.x, p.y);
  if (lane !== null && view.selected !== null) tryPlaySelected(lane);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { announce(sfx.toggleMute() ? 'Muted.' : 'Sound on.'); return; }
  if (key === 'h') { view.help = !view.help; return; }
  if (key === 'escape') { view.help = false; view.selected = null; return; }
  if (view.screen === 'title' && (key === 'enter' || key === ' ')) { handleButton('campaign'); return; }
  if (view.screen === 'map' && key === 'enter') { handleButton('fight'); return; }
  if (view.screen !== 'battle' || !view.battle) return;
  if (key >= '1' && key <= '7') {
    const i = Number(key) - 1;
    if (view.battle.player.hand[i]) {
      view.selected = i;
      const card = view.battle.player.hand[i];
      view.previewCard = { def: card.def, inst: card };
      view.hint = `${card.def.name}: press Q, W or E for a lane.`;
      sfx.select();
    }
  } else if (key === 'q') tryPlaySelected(0);
  else if (key === 'w') tryPlaySelected(1);
  else if (key === 'e') tryPlaySelected(2);
  else if (key === ' ') { event.preventDefault(); doEndTurn(); }
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function frame(now) {
  requestAnimationFrame(frame);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.fillStyle = '#0b1026';
  ctx.fillRect(-(canvas.width / scale - W) / 2, -(canvas.height / scale - H) / 2, canvas.width / scale, canvas.height / scale);
  view.shake = Math.max(0, view.shake - 0.55);
  draw(view, ctx, now / 1000);
}

// ---- screenshot poses: real states staged through the engine ----
function stageBattle() {
  view.campaign = { cleared: 2, deck: [...STARTER_DECK, 'astral-kraken', 'grand-lantern'] };
  startBattle(2);
  const b = view.battle;
  const put = (side, lane, id, tweak = {}) => {
    const src = [...b[side].deck, ...b[side].hand].find((c) => c.def.id === id) ||
      { uid: 9000 + lane * 7 + (side === 'enemy' ? 3 : 0), def: CARD_BY_ID[id], power: CARD_BY_ID[id].power, health: CARD_BY_ID[id].health, maxHealth: CARD_BY_ID[id].health, shield: CARD_BY_ID[id].kw.includes('shield'), frozen: false, sick: false, kindled: false };
    src.sick = false;
    Object.assign(src, tweak);
    b[side].board[lane] = src;
    return src;
  };
  b.laneSuits = ['ember', 'tide', 'leaf'];
  put('enemy', 0, 'bramble-stag', { health: 3 });
  put('enemy', 1, 'mist-serpent');
  put('enemy', 2, 'thorn-witch', { frozen: true });
  put('player', 0, 'kiln-golem', { kindled: true, power: 5, health: 6, maxHealth: 6 });
  put('player', 1, 'lanternfish', { health: 4 });
  b.player.hand = ['phoenix-moth', 'moon-fox', 'paper-crane', 'festival-drummer', 'comet-moth', 'tidecaller']
    .map((id, i) => ({ uid: 9500 + i, def: CARD_BY_ID[id], power: CARD_BY_ID[id].power, health: CARD_BY_ID[id].health, maxHealth: CARD_BY_ID[id].health, shield: CARD_BY_ID[id].kw.includes('shield'), frozen: false, sick: false, kindled: false }));
  b.enemy.hand = b.enemy.hand.slice(0, 5);
  b.round = 6;
  b.player.hp = 17; b.enemy.hp = 13;
  b.player.ember = 6; b.player.maxEmber = 6;
  b.enemy.ember = 0; b.enemy.maxEmber = 6;
  b.log = ['Sister Wren plays Thorn Witch.', 'Mist Serpent freezes your Lanternfish… no — it thaws!',
    'You play Kiln Golem — kindled +1/+1!', 'Round 6. Your lanterns flare.'];
  view.selected = 1;
  view.previewCard = { def: CARD_BY_ID['moon-fox'], inst: b.player.hand[1] };
  view.hint = 'Moon Fox: now click a glowing lane (Q/W/E).';
  view.banner = null;
  return b;
}

function runShot(name) {
  if (name === 'title') { view.screen = 'title'; view.campaign = { cleared: 2, deck: [...STARTER_DECK, 'astral-kraken'] }; }
  else if (name === 'cover' || name === 'battle') stageBattle();
  else if (name === 'victory') {
    const b = stageBattle();
    b.enemy.hp = 0; b.winner = 'player'; b.phase = 'over';
    b.stats = { played: 11, damageDealt: 22, damageTaken: 9, spiritsLost: 4 };
    view.campaign.cleared = 3;
    view.screen = 'victory'; view.selected = null; view.hint = '';
  } else if (name === 'defeat') {
    const b = stageBattle();
    b.player.hp = 0; b.winner = 'enemy'; b.phase = 'over';
    b.stats = { played: 9, damageDealt: 14, damageTaken: 24, spiritsLost: 7 };
    view.screen = 'defeat'; view.selected = null; view.hint = '';
  } else if (name === 'map') { view.screen = 'map'; view.campaign = { cleared: 2, deck: [...STARTER_DECK, 'astral-kraken', 'grand-lantern'] }; }
  else if (name === 'reward') {
    stageBattle();
    view.rewards = [CARD_BY_ID['sunforge-dragon'], CARD_BY_ID['astral-kraken'], CARD_BY_ID['elder-banyan']];
    view.screen = 'reward'; view.selected = null; view.hint = '';
  }
  let painted = 0;
  const paint = () => {
    const scale = Math.min(canvas.width / W, canvas.height / H);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
    draw(view, ctx, 3.25);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
}

// ---- self-test: drive the engine, report on canvas + window ----
function runSelfTest() {
  const results = [];
  const check = (name, cond) => results.push({ name, pass: Boolean(cond) });
  const fresh = (seed = 42) => createBattle({ playerDeck: STARTER_DECK, warden: WARDENS[0], seed });
  const give = (b, side, id) => {
    const card = { uid: Math.random() * 1e9, def: CARD_BY_ID[id], power: CARD_BY_ID[id].power, health: CARD_BY_ID[id].health, maxHealth: CARD_BY_ID[id].health, shield: CARD_BY_ID[id].kw.includes('shield'), frozen: false, sick: true, kindled: false };
    b[side].hand.push(card);
    return b[side].hand.length - 1;
  };

  let b = fresh();
  check('opening hands are 4 each', b.player.hand.length === 4 && b.enemy.hand.length === 4);
  check('player hero 24, warden 18', b.player.hp === 24 && b.enemy.hp === 18);
  b.player.ember = 10;
  let idx = give(b, 'player', 'ember-hound');
  b.laneSuits = ['ember', 'tide', 'leaf'];
  playCard(b, 'player', idx, 0);
  check('kindled +1/+1 in matching lane', b.player.board[0].power === 4 && b.player.board[0].health === 3);
  check('ember spent', b.player.ember === 8);
  check('summoning sickness without rush', b.player.board[0].sick === true);
  idx = give(b, 'player', 'cinder-imp');
  playCard(b, 'player', idx, 1);
  check('rush spirit is ready', b.player.board[1].sick === false);
  check('occupied lane refuses play', playCard(b, 'player', give(b, 'player', 'moss-cub'), 0).length === 0);

  b = fresh(7);
  b.player.board[0] = { uid: 1, def: CARD_BY_ID['ember-hound'], power: 3, health: 2, maxHealth: 2, shield: false, frozen: false, sick: false, kindled: false };
  resolveAttacks(b, 'player');
  check('open lane hits hero', b.enemy.hp === 15);
  b.enemy.board[0] = { uid: 2, def: CARD_BY_ID['bramble-stag'], power: 3, health: 5, maxHealth: 5, shield: false, frozen: false, sick: false, kindled: false };
  resolveAttacks(b, 'player');
  check('guard lane trades damage', b.enemy.board[0].health === 2 && b.player.board[0] === null);

  b = fresh(9);
  b.player.board[1] = { uid: 3, def: CARD_BY_ID['moon-fox'], power: 5, health: 3, maxHealth: 3, shield: true, frozen: false, sick: false, kindled: false };
  b.enemy.board[1] = { uid: 4, def: CARD_BY_ID['kiln-golem'], power: 4, health: 5, maxHealth: 5, shield: false, frozen: false, sick: false, kindled: false };
  resolveAttacks(b, 'player');
  check('shield blocks first damage', b.player.board[1].health === 3 && b.player.board[1].shield === false);
  check('defender took 5 and died', b.enemy.board[1] === null);

  b = fresh(11);
  b.player.board[2] = { uid: 5, def: CARD_BY_ID['thorn-witch'], power: 4, health: 4, maxHealth: 4, shield: false, frozen: false, sick: false, kindled: false };
  b.enemy.board[2] = { uid: 6, def: CARD_BY_ID['elder-banyan'], power: 6, health: 10, maxHealth: 10, shield: false, frozen: false, sick: false, kindled: false };
  b.player.board[2].power = 1;
  resolveAttacks(b, 'player');
  check('venom destroys any damaged spirit', b.enemy.board[2] === null);

  b = fresh(13);
  b.player.ember = 10;
  const handBefore = b.player.hand.length;
  playCard(b, 'player', give(b, 'player', 'paper-crane'), 0);
  check('draw effect draws', b.player.hand.length === handBefore + 1);
  b.player.hp = 20;
  playCard(b, 'player', give(b, 'player', 'tidecaller'), 1);
  check('heal effect heals 3', b.player.hp === 23);
  b.enemy.board[0] = { uid: 7, def: CARD_BY_ID['ember-hound'], power: 3, health: 2, maxHealth: 2, shield: false, frozen: false, sick: false, kindled: false };
  playCard(b, 'player', give(b, 'player', 'mist-serpent'), 2);
  check('freeze targets enemy spirit', b.enemy.board[0].frozen === true);
  const hpBefore = b.player.hp;
  resolveAttacks(b, 'enemy');
  check('frozen spirit misses attack', b.player.hp === hpBefore);

  b = fresh(17);
  const events = endPlayerTurn(b);
  check('full turn cycle returns to player', b.phase === 'player' && b.round === 2);
  check('ember curve grows', b.player.maxEmber === 2 && b.player.ember === 2);
  check('warden played or attacked', events.length > 2);

  b = fresh(19);
  b.enemy.hp = 2;
  b.player.ember = 10;
  playCard(b, 'player', give(b, 'player', 'sunforge-dragon'), 0);
  check('lethal on-play damage wins', b.winner === 'player');

  b = fresh(23);
  b.player.deck = [];
  b.player.hp = 10;
  wardenTurn(b);
  check('fatigue damages empty-deck player', b.player.hp < 10);

  // AI vs AI sanity: warden turns always terminate with a legal board.
  b = fresh(29);
  for (let i = 0; i < 30 && !b.winner; i++) { resolveAttacks(b, 'player'); if (!b.winner) wardenTurn(b); }
  check('30-round simulation stays legal', b.player.board.length === 3 && b.enemy.hand.length <= 7);

  const passed = results.filter((r) => r.pass).length;
  window.__selftest = { passed, total: results.length, results };
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.fillStyle = '#101735';
  ctx.fillRect(0, 0, W, H);
  text(ctx, `Self-test: ${passed}/${results.length} passed`, W / 2, 60, 34, passed === results.length ? '#7ed491' : '#ff8a7a');
  results.forEach((r, i) => {
    text(ctx, `${r.pass ? '✓' : '✗'} ${r.name}`, 340, 116 + i * 26, 16, r.pass ? '#d7def5' : '#ff8a7a', 'left', 500, 'Verdana, sans-serif');
  });
  window.__shotReady = true;
}

if (params.get('selftest')) runSelfTest();
else if (shot) runShot(shot);
else {
  announce('Lanterns of the Ninth Tide. Press Enter or click Begin Campaign.');
  requestAnimationFrame(frame);
}
