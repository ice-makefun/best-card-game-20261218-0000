// All screens: title, shore map, battle table, reward draft, win and loss.
// The renderer also registers clickable buttons into view.buttons each frame.

import { CARDS, CARD_BY_ID, KEYWORD_HELP, SUITS, WARDENS } from './cards.js';
import { H, W, drawBackdrop, drawCard, drawCardBack, drawLantern, drawPortrait, drawSuitIcon, rr, text, wrapText } from './art.js';

export const LANE_X = [360, 575, 790];
export const BOARD_W = 134;
export const BOARD_H = 178;
export const ENEMY_Y = 112;
export const PLAYER_Y = 326;
export const HAND_W = 104;
export const HAND_H = 138;
export const HAND_Y = 558;

export function handX(index, count) {
  const spacing = count <= 4 ? 116 : count === 5 ? 108 : count === 6 ? 100 : 94;
  return 575 + (index - (count - 1) / 2) * spacing - HAND_W / 2;
}

function button(view, ctx, id, x, y, w, h, label, opts = {}) {
  const hover = view.mouse.x >= x && view.mouse.x <= x + w && view.mouse.y >= y && view.mouse.y <= y + h;
  view.buttons.push({ id, x, y, w, h });
  ctx.fillStyle = 'rgba(4,6,16,0.4)';
  rr(ctx, x + 2, y + 4, w, h, 12); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) { g.addColorStop(0, '#ffb35c'); g.addColorStop(1, '#e06428'); }
  else if (opts.disabled) { g.addColorStop(0, '#3a4060'); g.addColorStop(1, '#272c48'); }
  else { g.addColorStop(0, '#2c3a66'); g.addColorStop(1, '#1c2748'); }
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = hover && !opts.disabled ? '#ffd166' : 'rgba(232,201,106,0.65)';
  ctx.lineWidth = hover && !opts.disabled ? 3 : 1.8;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.disabled ? '#8b93b8' : '#fff6e0');
  if (opts.sub) text(ctx, opts.sub, x + w / 2, y + h + 16, 13, '#b9c4e8', 'center', 600, 'Verdana, sans-serif');
}

function panel(ctx, x, y, w, h, alpha = 0.72) {
  ctx.fillStyle = `rgba(13,18,38,${alpha})`;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(232,201,106,0.4)';
  ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
}

function hpBar(ctx, x, y, w, hp, maxHp, label) {
  ctx.fillStyle = 'rgba(10,12,28,0.8)';
  rr(ctx, x, y, w, 22, 11); ctx.fill();
  const f = Math.max(0, hp / maxHp);
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, f > 0.35 ? '#3fae6a' : '#c0392b');
  g.addColorStop(1, f > 0.35 ? '#7ed491' : '#e07a5f');
  ctx.fillStyle = g;
  if (f > 0) { rr(ctx, x + 2, y + 2, (w - 4) * f, 18, 9); ctx.fill(); }
  text(ctx, `${label}  ${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + 12, 14, '#fff8e6');
}

function emberPips(ctx, x, y, ember, maxEmber, t) {
  for (let i = 0; i < 10; i++) {
    const px = x + i * 17;
    if (i < ember) drawLantern(ctx, px, y, 7.5, '#ffb35c', t + i * 0.7, 0.85);
    else if (i < maxEmber) {
      ctx.strokeStyle = 'rgba(255,179,92,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(px, y, 6, 7.5, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.beginPath(); ctx.arc(px, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function draw(view, ctx, t) {
  view.buttons = [];
  ctx.save();
  if (view.shake > 0) {
    ctx.translate((Math.random() - 0.5) * view.shake, (Math.random() - 0.5) * view.shake);
  }
  drawBackdrop(ctx, t, view.screen === 'battle' ? 0.18 : 0);
  if (view.screen === 'title') drawTitle(view, ctx, t);
  else if (view.screen === 'map') drawMap(view, ctx, t);
  else if (view.screen === 'battle' || view.screen === 'reward' ||
           view.screen === 'victory' || view.screen === 'defeat') {
    drawBattle(view, ctx, t);
    if (view.screen === 'reward') drawReward(view, ctx, t);
    if (view.screen === 'victory') drawEnd(view, ctx, t, true);
    if (view.screen === 'defeat') drawEnd(view, ctx, t, false);
  }
  if (view.help) drawHelp(view, ctx, t);
  drawFloaters(view, ctx);
  drawParticles(view, ctx);
  ctx.restore();
}

function drawTitle(view, ctx, t) {
  // Fanned hero cards on the right
  const showcase = ['sunforge-dragon', 'moon-fox', 'leviathan'];
  showcase.forEach((id, i) => {
    ctx.save();
    ctx.translate(952 + (i - 1) * 128, 368 + Math.sin(t * 1.2 + i * 2) * 7);
    ctx.rotate((i - 1) * 0.13);
    drawCard(ctx, CARD_BY_ID[id], null, -86, -118, 172, 236, t + i, {});
    ctx.restore();
  });
  text(ctx, 'LANTERNS', 400, 148, 84, '#ffe9b8');
  text(ctx, 'of the Ninth Tide', 400, 218, 46, '#9fd8e8');
  drawLantern(ctx, 128, 150, 26, '#ff9a4d', t, 1);
  drawLantern(ctx, 672, 150, 26, '#4dd0c4', t + 1, 1);
  const lines = wrapText(ctx, 'A lane card battler on a lantern-lit shore. Play festival spirits under matching lanterns to kindle them +1/+1, break five Tide Wardens, and draft a stronger deck after every victory.', 560, 17, 'Georgia, serif');
  lines.forEach((line, i) => text(ctx, line, 400, 282 + i * 25, 17, '#d7def5', 'center', 500, 'Georgia, serif'));
  button(view, ctx, 'campaign', 290, 392, 220, 56, view.campaign.cleared > 0 ? 'Continue Campaign' : 'Begin Campaign', { primary: true, size: 20 });
  button(view, ctx, 'quick', 290, 462, 220, 48, 'Quick Duel');
  button(view, ctx, 'help', 290, 522, 220, 48, 'How to Play');
  text(ctx, view.campaign.cleared > 0
    ? `Wardens beaten: ${view.campaign.cleared} / 5 · Deck: ${view.campaign.deck.length} cards`
    : 'Mouse or keyboard · M mutes · No two tides play alike', 400, 606, 14, '#93a3cf', 'center', 600, 'Verdana, sans-serif');
  // suit legend
  ['ember', 'tide', 'leaf', 'star'].forEach((suit, i) => {
    const x = 268 + i * 92;
    drawSuitIcon(ctx, suit, x, 652, 13, SUITS[suit].color);
    text(ctx, SUITS[suit].name, x + 24, 653, 14, '#d7def5', 'left', 600, 'Verdana, sans-serif');
  });
}

function drawMap(view, ctx, t) {
  text(ctx, 'The Lantern Shore', W / 2, 84, 46, '#ffe9b8');
  text(ctx, 'Five wardens hold the far shore. Beat one, draft a card, push on.', W / 2, 126, 17, '#b9c4e8', 'center', 500, 'Georgia, serif');
  // shore path
  ctx.strokeStyle = 'rgba(232,201,106,0.5)';
  ctx.lineWidth = 4;
  ctx.setLineDash([2, 12]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(140, 470);
  ctx.bezierCurveTo(420, 330, 760, 520, 1140, 350);
  ctx.stroke();
  ctx.setLineDash([]);
  WARDENS.forEach((warden, i) => {
    const x = 180 + i * 230;
    const y = 452 - Math.sin(i * 1.15) * 62 - i * 12;
    const cleared = i < view.campaign.cleared;
    const current = i === view.campaign.cleared;
    ctx.fillStyle = '#2a1e14';
    ctx.fillRect(x - 4, y, 8, 120);
    drawLantern(ctx, x, y - 34, current ? 30 : 24, cleared ? '#7ed491' : current ? SUITS[warden.suit].color : '#5a6488', t + i, current || cleared ? 1 : 0.35);
    drawPortrait(ctx, x, y + 52, 40, warden.suit, t + i, false);
    text(ctx, warden.name, x, y + 112, 16, current ? '#ffe9b8' : '#aeb9dd');
    text(ctx, cleared ? 'BEATEN ✓' : current ? `${warden.title} · ${warden.hp} HP` : 'locked', x, y + 134, 13,
      cleared ? '#7ed491' : '#93a3cf', 'center', 700, 'Verdana, sans-serif');
    if (current) button(view, ctx, 'fight', x - 76, y + 150, 152, 44, 'Challenge', { primary: true, size: 18 });
  });
  panel(ctx, 330, 600, 620, 84);
  text(ctx, `Your deck: ${view.campaign.deck.length} cards · Hero 24 HP · First to break the other hero wins`, W / 2, 630, 16, '#d7def5', 'center', 600, 'Verdana, sans-serif');
  text(ctx, 'Tip: a spirit played in a lane whose lantern matches its suit is Kindled (+1/+1).', W / 2, 658, 14, '#93a3cf', 'center', 500, 'Verdana, sans-serif');
  button(view, ctx, 'title', 36, 28, 130, 42, '← Title', { size: 16 });
}

function heroBlock(view, ctx, t, side) {
  const battle = view.battle;
  const s = battle[side];
  const isPlayer = side === 'player';
  const y = isPlayer ? 588 : 92;
  drawPortrait(ctx, 74, y, 46, isPlayer ? 'paper' : battle.warden.suit, t, isPlayer);
  text(ctx, isPlayer ? 'You · Lantern-Keeper' : battle.warden.name, 132, y - 34, 16, '#ffe9b8', 'left');
  if (!isPlayer) text(ctx, battle.warden.title, 132, y - 14, 12, '#93a3cf', 'left', 600, 'Verdana, sans-serif');
  hpBar(ctx, 132, y + (isPlayer ? -16 : 2), 142, s.hp, s.maxHp, 'HP');
  emberPips(ctx, 142, y + (isPlayer ? 24 : 42), s.ember, s.maxEmber, t);
  text(ctx, `Ember ${s.ember}/${s.maxEmber}`, 132, y + (isPlayer ? 48 : 66), 12, '#ffb35c', 'left', 700, 'Verdana, sans-serif');
}

function drawBattle(view, ctx, t) {
  const battle = view.battle;
  if (!battle) return;
  // table felt
  const felt = ctx.createRadialGradient(548, 360, 80, 548, 360, 560);
  felt.addColorStop(0, 'rgba(20,64,66,0.88)');
  felt.addColorStop(0.75, 'rgba(13,44,52,0.88)');
  felt.addColorStop(1, 'rgba(10,30,40,0.25)');
  ctx.fillStyle = felt;
  ctx.beginPath(); ctx.ellipse(548, 360, 520, 330, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(232,201,106,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(548, 360, 520, 330, 0, 0, Math.PI * 2); ctx.stroke();

  heroBlock(view, ctx, t, 'enemy');
  heroBlock(view, ctx, t, 'player');

  // enemy hand as card backs + deck counts
  const eh = battle.enemy.hand.length;
  for (let i = 0; i < eh; i++) {
    ctx.save();
    ctx.translate(548 + (i - (eh - 1) / 2) * 44, 52);
    ctx.rotate((i - (eh - 1) / 2) * 0.07);
    drawCardBack(ctx, -26, -36, 52, 72, t + i, battle.warden.suit);
    ctx.restore();
  }
  text(ctx, `Warden hand ${eh} · deck ${battle.enemy.deck.length}`, 548, 102, 12, '#93a3cf', 'center', 600, 'Verdana, sans-serif');
  text(ctx, `Your deck: ${battle.player.deck.length} cards`, 1076, 576, 12, '#93a3cf', 'center', 600, 'Verdana, sans-serif');

  // lanes
  for (let lane = 0; lane < 3; lane++) {
    const cx = LANE_X[lane];
    const suit = battle.laneSuits[lane];
    const selected = view.selected !== null && battle.phase === 'player';
    const canDrop = selected && !battle.player.board[lane] &&
      battle.player.hand[view.selected] && battle.player.ember >= battle.player.hand[view.selected].def.cost;
    for (const [side, y] of [['enemy', ENEMY_Y], ['player', PLAYER_Y]]) {
      const card = battle[side].board[lane];
      const lunge = view.lunges.find((l) => l.side === side && l.lane === lane);
      const dy = lunge ? Math.sin(lunge.f * Math.PI) * (side === 'player' ? -46 : 46) : 0;
      if (card) {
        drawCard(ctx, card.def, card, cx - BOARD_W / 2, y + dy, BOARD_W, BOARD_H, t + lane, { onBoard: true });
        if (card.kindled) text(ctx, '★ KINDLED', cx, y + dy + BOARD_H * 0.855, 11, '#b97a12', 'center', 800, 'Verdana, sans-serif');
      } else {
        ctx.strokeStyle = canDrop && side === 'player' ? `rgba(255,209,102,${0.7 + 0.3 * Math.sin(t * 5)})` : 'rgba(200,215,255,0.28)';
        ctx.lineWidth = canDrop && side === 'player' ? 3.4 : 1.8;
        ctx.setLineDash([7, 6]);
        rr(ctx, cx - BOARD_W / 2, y, BOARD_W, BOARD_H, 12); ctx.stroke();
        ctx.setLineDash([]);
        if (side === 'player') text(ctx, canDrop ? 'play here' : 'empty lane', cx, y + BOARD_H / 2, 13, 'rgba(200,215,255,0.5)', 'center', 600, 'Verdana, sans-serif');
      }
    }
    // lane lantern between the rows
    drawLantern(ctx, cx, 308, 17, SUITS[suit].color, t + lane * 1.7, 1);
    drawSuitIcon(ctx, suit, cx, 308, 8, '#141c36');
    text(ctx, `${SUITS[suit].name} lane`, cx + 26, 308, 11, SUITS[suit].color, 'left', 800, 'Verdana, sans-serif');
  }

  // player hand
  const hand = battle.player.hand;
  hand.forEach((card, i) => {
    const isSel = view.selected === i;
    const isHover = view.hoverHand === i;
    const lift = isSel ? 34 : isHover ? 16 : 0;
    const playable = battle.phase === 'player' && battle.player.ember >= card.def.cost &&
      battle.player.board.some((b) => !b);
    ctx.save();
    ctx.translate(handX(i, hand.length) + HAND_W / 2, HAND_Y + HAND_H / 2 - lift);
    ctx.rotate((i - (hand.length - 1) / 2) * 0.035);
    drawCard(ctx, card.def, card, -HAND_W / 2, -HAND_H / 2, HAND_W, HAND_H, t + i,
      { selected: isSel, playable, dim: battle.phase === 'player' && !playable });
    ctx.restore();
    text(ctx, String(i + 1), handX(i, hand.length) + HAND_W / 2, HAND_Y + HAND_H + 12 - lift, 11, '#93a3cf', 'center', 700, 'Verdana, sans-serif');
  });

  // right rail: round, log, preview, end turn
  panel(ctx, 896, 24, 360, 500);
  text(ctx, `Round ${battle.round}`, 1076, 52, 22, '#ffe9b8');
  text(ctx, battle.winner ? 'Battle over' : battle.phase === 'player' ? 'Your turn — play spirits, then end turn to attack' : `${battle.warden.name} is thinking…`,
    1076, 80, 13, '#b9c4e8', 'center', 600, 'Verdana, sans-serif');
  ctx.strokeStyle = 'rgba(232,201,106,0.3)';
  ctx.beginPath(); ctx.moveTo(920, 98); ctx.lineTo(1232, 98); ctx.stroke();
  let logY = 118;
  const recentLog = battle.log.slice(-5);
  recentLog.forEach((line, i) => {
    const wrapped = wrapText(ctx, line, 316, 13).slice(0, 2);
    wrapped.forEach((wl) => {
      text(ctx, wl, 920, logY, 13, i === recentLog.length - 1 ? '#f3ead2' : '#93a3cf', 'left', 500, 'Verdana, sans-serif');
      logY += 16;
    });
    logY += 7;
  });
  const preview = view.previewCard;
  if (preview) {
    drawCard(ctx, preview.def, preview.inst, 1000, 322, 152, 202, t, {});
    const kw = preview.def.kw.map((k) => KEYWORD_HELP[k]).join(' ');
    if (kw) wrapText(ctx, kw, 320, 12).slice(0, 2).forEach((line, i) =>
      text(ctx, line, 1076, 540 + i * 15, 12, '#b9c4e8', 'center', 500, 'Verdana, sans-serif'));
  } else {
    text(ctx, 'Hover a card to inspect it.', 1076, 420, 14, '#93a3cf', 'center', 500, 'Verdana, sans-serif');
    text(ctx, 'Match the lane lantern to Kindle +1/+1.', 1076, 446, 14, '#93a3cf', 'center', 500, 'Verdana, sans-serif');
  }
  if (view.screen === 'battle') {
    const canEnd = battle.phase === 'player' && !battle.winner;
    button(view, ctx, 'endTurn', 966, 596, 220, 54, canEnd ? 'End Turn ⚔ Attack' : '…', { primary: canEnd, disabled: !canEnd, size: 19 });
    button(view, ctx, 'help', 1196, 596, 60, 54, '?', { size: 22 });
    button(view, ctx, 'flee', 896, 596, 60, 54, '⚑', { size: 20 });
  }
  if (view.banner && view.banner.until > performance.now()) {
    const f = Math.min(1, (view.banner.until - performance.now()) / 300);
    ctx.save();
    ctx.globalAlpha = Math.min(1, f + 0.25);
    panel(ctx, 325, 262, 500, 64, 0.85);
    text(ctx, view.banner.text, 575, 295, 30, '#ffe9b8');
    ctx.restore();
  }
  if (view.hint) text(ctx, view.hint, 575, 515, 14, '#ffd166', 'center', 700, 'Verdana, sans-serif');
}

function drawReward(view, ctx, t) {
  ctx.fillStyle = 'rgba(6,10,24,0.72)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'The warden’s lantern is yours', W / 2, 96, 42, '#ffe9b8');
  text(ctx, 'Draft one spirit into your deck for the road ahead.', W / 2, 140, 18, '#b9c4e8', 'center', 500, 'Georgia, serif');
  view.rewards.forEach((def, i) => {
    const x = 300 + i * 250;
    const hover = view.mouse.x >= x - 95 && view.mouse.x <= x + 95 && view.mouse.y >= 190 && view.mouse.y <= 470;
    drawCard(ctx, def, null, x - 95, 190 - (hover ? 14 : 0), 190, 252, t + i, { selected: hover, playable: hover });
    button(view, ctx, `reward${i}`, x - 80, 478, 160, 46, 'Draft this card', { primary: hover, size: 16 });
  });
  text(ctx, `Deck grows to ${view.campaign.deck.length + 1} cards`, W / 2, 566, 15, '#93a3cf', 'center', 600, 'Verdana, sans-serif');
}

function drawEnd(view, ctx, t, won) {
  ctx.fillStyle = won ? 'rgba(20,30,14,0.62)' : 'rgba(24,8,16,0.68)';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) {
    drawLantern(ctx, 190 + i * 112, 120 + Math.sin(t * 1.4 + i * 1.8) * 10, 20,
      won ? ['#ffd166', '#7ed491', '#ff9a4d'][i % 3] : '#5a6488', t + i, won ? 1 : 0.4);
  }
  const battle = view.battle;
  const finalWin = won && !view.quick && view.campaign.cleared >= 5;
  text(ctx, won ? (finalWin ? 'THE NINTH TIDE RECEDES' : 'VICTORY') : 'THE LANTERNS GO OUT', W / 2, 226, 54, won ? '#ffe9b8' : '#c8cede');
  const sub = won
    ? (finalWin ? 'Every warden beaten. The shore festival burns till dawn — thanks to you.'
      : `${battle.warden.name} bows and relights your lanterns.`)
    : `“${battle.warden.quote}” — ${battle.warden.name}`;
  wrapText(ctx, sub, 760, 19, 'Georgia, serif').forEach((line, i) =>
    text(ctx, line, W / 2, 278 + i * 27, 19, '#d7def5', 'center', 500, 'Georgia, serif'));
  panel(ctx, 440, 340, 400, 128);
  const stats = battle.stats;
  const rows = [
    ['Rounds', battle.round], ['Spirits played', stats.played],
    ['Damage dealt', stats.damageDealt], ['Damage taken', stats.damageTaken],
    ['Your HP left', Math.max(0, battle.player.hp)],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, 480, 366 + i * 23, 15, '#93a3cf', 'left', 600, 'Verdana, sans-serif');
    text(ctx, String(value), 800, 366 + i * 23, 15, '#f3ead2', 'right', 700, 'Verdana, sans-serif');
  });
  if (won && !finalWin && !view.quick && view.screen === 'victory') {
    button(view, ctx, 'draft', 520, 496, 240, 54, 'Draft a reward card', { primary: true, size: 18 });
  } else if (won && finalWin) {
    button(view, ctx, 'again', 520, 496, 240, 54, 'Play again', { primary: true, size: 18 });
  } else if (!won) {
    button(view, ctx, 'retry', 520, 496, 240, 54, 'Retry this warden', { primary: true, size: 18 });
  }
  button(view, ctx, 'map', 520, 562, 240, 46, 'Back to the shore map', { size: 16 });
}

function drawHelp(view, ctx, t) {
  ctx.fillStyle = 'rgba(6,10,24,0.82)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 56, 800, 608, 0.96);
  text(ctx, 'How to Play', W / 2, 104, 38, '#ffe9b8');
  const lines = [
    'Break the warden’s hero (top-left) before yours falls. Spirits attack when you end your turn.',
    'Each round your ember grows by 1 (max 10) and refills. The orange orb is a card’s ember cost;',
    'the red badge is power, the green badge is health. Click a hand card, then a glowing lane.',
    'Kindled: play a spirit in the lane whose lantern matches its suit (Ember/Tide/Leaf/Star)',
    'and it gains +1/+1. Paper spirits kindle in no lane — they are steady folk instead.',
    'Combat: a spirit fights the enemy spirit in its lane (both deal their power), or hits the',
    'hero if the lane is open. New spirits rest a turn unless they have Rush.',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 152 + i * 26, 16, '#d7def5', 'center', 500, 'Verdana, sans-serif'));
  Object.entries(KEYWORD_HELP).forEach(([kw, help], i) => {
    const x = 330 + (i % 2) * 380;
    const y = 356 + Math.floor(i / 2) * 44;
    ctx.fillStyle = '#2a2140';
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
    text(ctx, kw[0].toUpperCase(), x, y + 1, 14, '#ffd166', 'center', 800, 'Verdana, sans-serif');
    text(ctx, help, x + 24, y, 14, '#b9c4e8', 'left', 500, 'Verdana, sans-serif');
  });
  const sample = CARD_BY_ID['moon-fox'];
  drawCard(ctx, sample, null, 330, 458, 128, 170, t, { playable: true });
  const notes = [
    'Keys: 1–7 select a card · Q/W/E or click a lane to play ·',
    'Space ends the turn · H help · M mute · Esc closes this.',
    'Beat a warden to draft 1 of 3 reward cards into your deck.',
    'Run out of deck and fatigue bites: 1, then 2, then 3…',
  ];
  notes.forEach((line, i) => text(ctx, line, 500, 486 + i * 30, 15, '#93a3cf', 'left', 500, 'Verdana, sans-serif'));
  button(view, ctx, 'closeHelp', 560, 596, 160, 46, 'Close', { primary: true, size: 17 });
}

function drawFloaters(view, ctx) {
  const now = performance.now();
  view.floaters = view.floaters.filter((f) => now - f.born < 1150);
  for (const f of view.floaters) {
    const age = (now - f.born) / 1150;
    ctx.save();
    ctx.globalAlpha = 1 - age * age;
    text(ctx, f.text, f.x, f.y - age * 56, f.size || 26, f.color);
    ctx.restore();
  }
}

function drawParticles(view, ctx) {
  const now = performance.now();
  view.particles = view.particles.filter((p) => now - p.born < p.life);
  for (const p of view.particles) {
    const age = (now - p.born) / p.life;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 60 * age * age, p.r * (1 - age * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export { CARDS };
