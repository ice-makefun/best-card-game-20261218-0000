// Procedural painting: night shore, hanging lanterns, card faces, portraits.
// Everything is canvas shapes — the game ships no image files.

import { SUITS } from './cards.js';

export const W = 1280;
export const H = 720;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 700, font = 'Georgia, "Times New Roman", serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// The shared backdrop: indigo night, moon, sea glitter, shore lanterns.
export function drawBackdrop(ctx, t, dim = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#101735');
  sky.addColorStop(0.45, '#1b2a52');
  sky.addColorStop(0.72, '#274b63');
  sky.addColorStop(1, '#12303e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 130; i++) {
    const x = hash(i) * W;
    const y = hash(i + 500) * 330;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillStyle = `rgba(255,244,214,${0.25 + 0.55 * tw})`;
    ctx.fillRect(x, y, hash(i + 9) > 0.85 ? 2.4 : 1.4, hash(i + 9) > 0.85 ? 2.4 : 1.4);
  }

  // Moon with halo
  const halo = ctx.createRadialGradient(1120, 92, 10, 1120, 92, 130);
  halo.addColorStop(0, 'rgba(255,238,190,0.5)');
  halo.addColorStop(1, 'rgba(255,238,190,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(970, -40, 310, 270);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(1120, 92, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(210,190,150,0.5)';
  ctx.beginPath(); ctx.arc(1104, 80, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1136, 106, 6, 0, Math.PI * 2); ctx.fill();

  // Far headlands
  ctx.fillStyle = '#16233f';
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.quadraticCurveTo(180, 210, 380, 292); ctx.lineTo(430, 340); ctx.lineTo(0, 360);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, 280); ctx.quadraticCurveTo(1080, 200, 920, 300); ctx.lineTo(880, 350); ctx.lineTo(W, 360);
  ctx.closePath(); ctx.fill();

  // Sea glitter
  for (let i = 0; i < 90; i++) {
    const y = 350 + hash(i + 77) * 350;
    const x = hash(i + 31) * W + Math.sin(t * 1.3 + i * 2.1) * 14;
    const w = 14 + hash(i + 3) * 46 * (0.4 + (y - 350) / 350);
    ctx.fillStyle = `rgba(140,220,230,${0.05 + 0.1 * Math.abs(Math.sin(t + i))})`;
    rr(ctx, x, y, w, 2.4, 1.2); ctx.fill();
  }
  // Moon path on the water
  for (let i = 0; i < 26; i++) {
    const y = 360 + i * 13.5;
    const w = 26 + i * 4.5;
    const x = 1120 - w / 2 + Math.sin(t * 1.6 + i * 1.7) * 12;
    ctx.fillStyle = `rgba(255,232,180,${0.16 - i * 0.004})`;
    rr(ctx, x, y, w, 3, 1.5); ctx.fill();
  }

  // Strings of festival lanterns across the top
  drawLanternString(ctx, -30, 6, 660, 86, 9, t);
  drawLanternString(ctx, 640, 2, 1310, 74, 8, t + 2);

  if (dim > 0) {
    ctx.fillStyle = `rgba(6,10,24,${dim})`;
    ctx.fillRect(0, 0, W, H);
  }
}

const LANTERN_COLORS = ['#ff9a4d', '#ffd166', '#ff6b81', '#4dd0c4', '#b78cff'];
export function drawLantern(ctx, x, y, r, color, t, glow = 1) {
  const flicker = 0.85 + 0.15 * Math.sin(t * 7 + x * 0.13);
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * 3.4);
  g.addColorStop(0, color + 'cc');
  g.addColorStop(0.35, color + '44');
  g.addColorStop(1, color + '00');
  ctx.save();
  ctx.globalAlpha = glow * flicker;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.45)';
  ctx.lineWidth = 1.2;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 1.45 + 0.1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(x - r * 0.34, y - r - 3, r * 0.68, 5);
  ctx.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 5);
  ctx.strokeStyle = '#c94f4f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + r + 3); ctx.lineTo(x, y + r + 13); ctx.stroke();
}

function drawLanternString(ctx, x0, y0, x1, sag, count, t) {
  ctx.strokeStyle = 'rgba(20,16,30,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0 + 10);
  ctx.stroke();
  for (let i = 1; i < count; i++) {
    const f = i / count;
    const x = x0 + (x1 - x0) * f;
    const y = y0 + 10 * f + sag * 2 * f * (1 - f) * 2 * 0.5 + Math.sin(t * 1.1 + i * 1.9) * 2.5;
    ctx.strokeStyle = 'rgba(20,16,30,0.8)';
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y); ctx.stroke();
    drawLantern(ctx, x, y + 12, 13 + (i % 3) * 2, LANTERN_COLORS[i % LANTERN_COLORS.length], t + i, 0.75);
  }
}

export function drawSuitIcon(ctx, suit, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (suit === 'ember') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.9, -r * 0.1, r * 0.55, r * 0.55);
    ctx.quadraticCurveTo(r * 0.3, r, 0, r);
    ctx.quadraticCurveTo(-r * 0.3, r, -r * 0.55, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.1, 0, -r);
    ctx.fill();
  } else if (suit === 'tide') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.85, r * 0.25, r * 0.6, r * 0.6);
    ctx.quadraticCurveTo(r * 0.35, r, 0, r);
    ctx.quadraticCurveTo(-r * 0.35, r, -r * 0.6, r * 0.6);
    ctx.quadraticCurveTo(-r * 0.85, r * 0.25, 0, -r);
    ctx.fill();
  } else if (suit === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r, -r * 0.2, r * 0.4, r * 0.7);
    ctx.quadraticCurveTo(0, r, -r * 0.5, r * 0.6);
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.3, 0, -r);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.quadraticCurveTo(r * 0.15, 0, -r * 0.1, r * 0.85); ctx.stroke();
  } else if (suit === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else { // paper crane diamond
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.8, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.8, 0);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// A spirit silhouette per motif, painted inside the card's art window.
function drawMotif(ctx, motif, suit, x, y, w, h, t) {
  const s = SUITS[suit];
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, s.deep);
  grad.addColorStop(1, '#101a30');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  // drifting sparks / bubbles / leaves / stars by suit
  for (let i = 0; i < 16; i++) {
    const px = x + hash(i * 7 + w) * w;
    const py = y + ((hash(i * 13 + h) * h + t * (6 + i)) % h);
    ctx.fillStyle = s.color + '88';
    ctx.beginPath(); ctx.arc(px, py, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  drawLantern(ctx, x + w * 0.82, y + h * 0.3, Math.min(w, h) * 0.14, s.color, t, 0.9);
  ctx.fillStyle = 'rgba(8,10,22,0.55)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * 0.94, w * 0.42, h * 0.1, 0, 0, Math.PI * 2); ctx.fill();

  const cx = x + w / 2;
  const cy = y + h * 0.56;
  const u = Math.min(w, h) / 100;
  const body = s.pale;
  const dark = s.deep;
  ctx.fillStyle = body;
  ctx.strokeStyle = body;
  const ellipse = (ex, ey, rx, ry, rot = 0) => {
    ctx.beginPath(); ctx.ellipse(cx + ex * u, cy + ey * u, rx * u, ry * u, rot, 0, Math.PI * 2); ctx.fill();
  };
  const tri = (pts) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(cx + px * u, cy + py * u) : ctx.lineTo(cx + px * u, cy + py * u)));
    ctx.closePath(); ctx.fill();
  };

  switch (motif) {
    case 'dragon': case 'leviathan': case 'serpent': case 'eel':
      ctx.lineWidth = 13 * u; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 38 * u, cy + 26 * u);
      ctx.bezierCurveTo(cx - 10 * u, cy - 30 * u, cx + 22 * u, cy + 30 * u, cx + 30 * u, cy - 18 * u);
      ctx.stroke();
      ellipse(33, -24, 13, 10, -0.4);
      tri([[24, -34], [16, -48], [32, -38]]); tri([[38, -34], [40, -50], [46, -36]]);
      if (motif === 'dragon') { tri([[-6, -8], [-40, -40], [-30, 2]]); tri([[6, -4], [-16, -44], [-2, 6]]); }
      break;
    case 'moth': case 'comet': case 'crane': case 'sprite':
      ellipse(-26, -14, 26, 12, -0.6); ellipse(26, -14, 26, 12, 0.6);
      ellipse(-20, 12, 19, 9, 0.5); ellipse(20, 12, 19, 9, -0.5);
      ellipse(0, 2, 9, 26);
      ctx.lineWidth = 2.4 * u;
      ctx.beginPath(); ctx.moveTo(cx - 3 * u, cy - 24 * u); ctx.quadraticCurveTo(cx - 16 * u, cy - 42 * u, cx - 22 * u, cy - 38 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 3 * u, cy - 24 * u); ctx.quadraticCurveTo(cx + 16 * u, cy - 42 * u, cx + 22 * u, cy - 38 * u); ctx.stroke();
      break;
    case 'fox': case 'hound': case 'cub': case 'rat': case 'stag':
      ellipse(0, 14, 30, 17);
      ellipse(26, -8, 15, 13);
      tri([[16, -18], [12, -38], [26, -24]]); tri([[32, -20], [36, -40], [42, -22]]);
      tri([[-28, 8], [-52, -14], [-40, 22]]);
      ctx.fillRect(cx - 24 * u, cy + 24 * u, 7 * u, 18 * u);
      ctx.fillRect(cx + 14 * u, cy + 24 * u, 7 * u, 18 * u);
      if (motif === 'stag') {
        ctx.lineWidth = 3.4 * u;
        for (const d of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(cx + (26 + d * 6) * u, cy - 20 * u);
          ctx.quadraticCurveTo(cx + (26 + d * 22) * u, cy - 44 * u, cx + (26 + d * 30) * u, cy - 40 * u); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + (26 + d * 16) * u, cy - 34 * u);
          ctx.lineTo(cx + (26 + d * 24) * u, cy - 50 * u); ctx.stroke();
        }
      }
      break;
    case 'golem': case 'banyan': case 'tortoise': case 'grand':
      ellipse(0, 16, 34, 24);
      ellipse(0, -18, 17, 15);
      ellipse(-36, 8, 11, 20, 0.3); ellipse(36, 8, 11, 20, -0.3);
      if (motif === 'banyan') {
        ctx.lineWidth = 5 * u;
        for (const d of [-30, -14, 0, 16, 32]) {
          ctx.beginPath(); ctx.moveTo(cx, cy - 28 * u);
          ctx.quadraticCurveTo(cx + d * u, cy - 52 * u, cx + d * 1.5 * u, cy - 40 * u); ctx.stroke();
        }
        ctx.fillStyle = s.color;
        for (const d of [-44, -20, 2, 24, 46]) { ctx.beginPath(); ctx.arc(cx + d * u, cy - 42 * u, 10 * u, 0, Math.PI * 2); ctx.fill(); }
      }
      if (motif === 'grand') drawLantern(ctx, cx, cy - 4 * u, 26 * u, '#ffd166', t, 1);
      break;
    case 'kraken': case 'fish':
      ellipse(0, -8, 26, 22);
      ctx.lineWidth = 7 * u; ctx.lineCap = 'round';
      for (const d of [-24, -12, 0, 12, 24]) {
        ctx.beginPath(); ctx.moveTo(cx + d * u, cy + 10 * u);
        ctx.quadraticCurveTo(cx + (d + 10) * u, cy + 30 * u, cx + (d - 6) * u, cy + 42 * u); ctx.stroke();
      }
      tri([[-24, -16], [-46, -30], [-42, 2]]);
      break;
    default: // robed folk: caller, witch, cartographer, drummer, bard, imp
      tri([[-24, 42], [0, -26], [24, 42]]);
      ellipse(0, -32, 13, 13);
      tri([[-20, -38], [20, -38], [0, -58]]); // festival hat
      if (motif === 'drummer') { ellipse(0, 16, 20, 14); }
      if (motif === 'imp') { tri([[-10, -42], [-20, -58], [-2, -48]]); tri([[10, -42], [20, -58], [2, -48]]); }
      if (motif === 'witch') { ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(cx + 26 * u, cy + 40 * u); ctx.lineTo(cx + 34 * u, cy - 34 * u); ctx.stroke(); }
      break;
  }
  // glowing eyes
  ctx.fillStyle = s.color;
  const eyeY = ['dragon', 'leviathan', 'serpent', 'eel'].includes(motif) ? -26
    : ['fox', 'hound', 'cub', 'rat', 'stag'].includes(motif) ? -10
    : ['moth', 'comet', 'crane', 'sprite'].includes(motif) ? -18 : -32;
  const eyeX = ['dragon', 'leviathan', 'serpent', 'eel'].includes(motif) ? 34
    : ['fox', 'hound', 'cub', 'rat', 'stag'].includes(motif) ? 30 : 0;
  ctx.beginPath(); ctx.arc(cx + (eyeX - 5) * u, cy + eyeY * u, 2.6 * u, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + (eyeX + 5) * u, cy + eyeY * u, 2.6 * u, 0, Math.PI * 2); ctx.fill();
  void dark;
}

// A full card face. `inst` is a battle instance (live power/health) or null
// for a plain definition. opts: {playable, selected, dim, sick, frozen}
export function drawCard(ctx, def, inst, x, y, w, h, t, opts = {}) {
  const s = SUITS[def.suit];
  const power = inst ? inst.power : def.power;
  const health = inst ? inst.health : def.health;
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  // shadow + body
  ctx.fillStyle = 'rgba(4,6,16,0.45)';
  rr(ctx, x + 3, y + 6, w, h, w * 0.09); ctx.fill();
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#fdf6e0');
  body.addColorStop(1, s.pale);
  ctx.fillStyle = body;
  rr(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.strokeStyle = opts.selected ? '#ffd166' : s.deep;
  ctx.lineWidth = opts.selected ? 4 : 2.2;
  rr(ctx, x, y, w, h, w * 0.09); ctx.stroke();
  if (opts.playable) {
    ctx.strokeStyle = `rgba(255,209,102,${0.55 + 0.4 * Math.sin(t * 4)})`;
    ctx.lineWidth = 3;
    rr(ctx, x - 3, y - 3, w + 6, h + 6, w * 0.1); ctx.stroke();
  }
  // suit banner
  ctx.fillStyle = s.color;
  rr(ctx, x + 4, y + 4, w - 8, h * 0.16, w * 0.06); ctx.fill();
  let nameSize = Math.max(10, Math.min(15, w * 0.115));
  ctx.font = `700 ${nameSize}px Georgia, "Times New Roman", serif`;
  const nameWidth = ctx.measureText(def.name).width;
  if (nameWidth > w * 0.65) nameSize = Math.max(8.5, nameSize * (w * 0.65) / nameWidth);
  text(ctx, def.name, x + w * 0.615, y + 4 + h * 0.08, nameSize, '#1d1830');
  // art window
  const ax = x + w * 0.07, ay = y + h * 0.215, aw = w * 0.86, ah = h * 0.42;
  ctx.save();
  rr(ctx, ax, ay, aw, ah, 6); ctx.clip();
  drawMotif(ctx, def.motif, def.suit, ax, ay, aw, ah, t);
  ctx.restore();
  ctx.strokeStyle = s.deep; ctx.lineWidth = 1.6;
  rr(ctx, ax, ay, aw, ah, 6); ctx.stroke();
  // rules text
  const lines = wrapText(ctx, def.text || 'A festival spirit.', w * 0.84, Math.max(9, w * 0.088));
  lines.slice(0, 3).forEach((line, i) => {
    text(ctx, line, x + w / 2, y + h * 0.71 + i * h * 0.075, Math.max(9, w * 0.088), '#3a3350', 'center', 600, 'Verdana, Geneva, sans-serif');
  });
  // suit strip
  const suitLabel = s.name.toUpperCase();
  const suitSize = Math.max(8, w * 0.062);
  ctx.font = `800 ${suitSize}px Verdana, sans-serif`;
  const suitWidth = ctx.measureText(suitLabel).width;
  drawSuitIcon(ctx, def.suit, x + w / 2 - suitWidth / 2 - w * 0.055, y + h * 0.925, w * 0.05, s.deep);
  text(ctx, suitLabel, x + w / 2 + w * 0.03, y + h * 0.925, suitSize, s.deep, 'center', 800, 'Verdana, sans-serif');
  // cost orb
  const cr = w * 0.155;
  const cg = ctx.createRadialGradient(x + cr * 0.7, y + cr * 0.6, 2, x + cr * 0.85, y + cr * 0.85, cr * 1.25);
  cg.addColorStop(0, '#ffe9a8'); cg.addColorStop(0.6, '#ff9a3c'); cg.addColorStop(1, '#c7511f');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(x + cr * 0.85, y + cr * 0.85, cr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a3410'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(def.cost), x + cr * 0.85, y + cr * 0.88, cr * 1.25, '#fff8e6');
  // power / health badges
  badge(ctx, x + w * 0.13, y + h * 0.925, w * 0.125, '#c0392b', String(power), power > def.power);
  badge(ctx, x + w * 0.87, y + h * 0.925, w * 0.125, health < def.health ? '#8e2f4f' : '#1e7a4f', String(health), health > def.health);
  // keyword pips
  def.kw.forEach((kw, i) => {
    const kx = x + w - 14 - i * 19;
    ctx.fillStyle = '#2a2140';
    ctx.beginPath(); ctx.arc(kx, y + h * 0.2, 8.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, kw[0].toUpperCase(), kx, y + h * 0.2 + 0.5, 10, '#ffd166', 'center', 800, 'Verdana, sans-serif');
  });
  if (inst && inst.shield) {
    ctx.strokeStyle = 'rgba(150,220,255,0.9)';
    ctx.lineWidth = 3;
    rr(ctx, x - 2, y - 2, w + 4, h + 4, w * 0.1); ctx.stroke();
  }
  if (inst && inst.frozen) {
    ctx.fillStyle = 'rgba(160,225,255,0.45)';
    rr(ctx, x, y, w, h, w * 0.09); ctx.fill();
    text(ctx, 'FROZEN', x + w / 2, y + h * 0.45, w * 0.13, '#eaf9ff');
  }
  if (opts.onBoard && inst && inst.sick && !def.kw.includes('rush')) {
    ctx.fillStyle = 'rgba(20,18,40,0.28)';
    rr(ctx, x, y, w, h, w * 0.09); ctx.fill();
    text(ctx, 'resting', x + w / 2, y + h * 0.45, w * 0.1, '#f3ead2', 'center', 600, 'Verdana, sans-serif');
  }
  ctx.restore();
}

function badge(ctx, x, y, r, color, label, boosted) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = boosted ? '#ffd166' : 'rgba(255,248,230,0.85)';
  ctx.lineWidth = boosted ? 3 : 1.8;
  ctx.stroke();
  text(ctx, label, x, y + 1, r * 1.15, '#fff8e6');
}

export function drawCardBack(ctx, x, y, w, h, t, suit = 'paper') {
  const s = SUITS[suit];
  ctx.fillStyle = 'rgba(4,6,16,0.45)';
  rr(ctx, x + 3, y + 5, w, h, w * 0.09); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, s.deep); g.addColorStop(1, '#141c36');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 2;
  rr(ctx, x + 5, y + 5, w - 10, h - 10, w * 0.07); ctx.stroke();
  drawLantern(ctx, x + w / 2, y + h * 0.42, w * 0.2, '#ffd166', t, 0.9);
  drawSuitIcon(ctx, suit, x + w / 2, y + h * 0.78, w * 0.09, '#e8c96a');
}

export function wrapText(ctx, str, maxWidth, size, font = 'Verdana, Geneva, sans-serif') {
  ctx.font = `600 ${size}px ${font}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// Hero portraits: the player (lantern-keeper) and each warden by suit.
export function drawPortrait(ctx, x, y, r, suit, t, isPlayer) {
  const s = SUITS[suit];
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  g.addColorStop(0, s.deep); g.addColorStop(1, '#0e1730');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  drawLantern(ctx, x + r * 0.62, y - r * 0.45, r * 0.22, s.color, t, 0.95);
  // shoulders + robe
  ctx.fillStyle = isPlayer ? '#274b63' : s.deep;
  ctx.beginPath();
  ctx.moveTo(x - r, y + r);
  ctx.quadraticCurveTo(x, y + r * 0.25, x + r, y + r);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = r * 0.06;
  ctx.beginPath(); ctx.moveTo(x - r * 0.28, y + r * 0.62); ctx.lineTo(x, y + r); ctx.lineTo(x + r * 0.28, y + r * 0.62); ctx.stroke();
  // head
  ctx.fillStyle = isPlayer ? '#f2c99b' : '#e9d8c8';
  ctx.beginPath(); ctx.arc(x, y - r * 0.18, r * 0.42, 0, Math.PI * 2); ctx.fill();
  // hair / hood
  ctx.fillStyle = isPlayer ? '#3a2a4a' : s.color;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.3, r * 0.46, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(x, y - r * 0.55, x - r * 0.46, y - r * 0.3);
  ctx.fill();
  if (!isPlayer) { // warden mask stripe
    ctx.fillStyle = s.color;
    ctx.fillRect(x - r * 0.42, y - r * 0.34, r * 0.84, r * 0.16);
  }
  // eyes
  ctx.fillStyle = '#1d1830';
  ctx.beginPath(); ctx.arc(x - r * 0.16, y - r * 0.16, r * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.16, y - r * 0.16, r * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = r * 0.035;
  ctx.beginPath(); ctx.arc(x, y + r * 0.02, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}
