// The heads-up display, drawn in the same hand as the world: dark wood-and-
// parchment panels, a heart bar and a hunger bar with numbers, a sun/moon
// clock dial, and a hotbar along the bottom with the pack's contents and
// the two things the wanderer knows how to build. Also the title screen,
// the context prompt over a gatherable, and the game-over screen.

import { COSTS, NODE_YIELD, PLAYER, VIEW } from './config.js';

const PANEL = 'rgba(24,20,16,0.78)';
const PANEL_EDGE = 'rgba(255,214,150,0.35)';
const INK = '#f5ead6';
const DIM = '#c9b896';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function heartIcon(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.85);
  ctx.bezierCurveTo(x - s * 1.15, y + s * 0.1, x - s * 0.55, y - s * 0.8, x, y - s * 0.25);
  ctx.bezierCurveTo(x + s * 0.55, y - s * 0.8, x + s * 1.15, y + s * 0.1, x, y + s * 0.85);
  ctx.fill();
}

function berryIcon(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(x - s * 0.32, y - s * 0.32, s * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4c7038';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.4, y - s * 1.5, x + s * 0.8, y - s * 1.4);
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, fill, label, valueText) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = fill;
    roundRect(ctx, x + 2, y + 2, Math.max(h - 2, (w - 4) * Math.min(1, frac)), h - 4, (h - 4) / 2);
    ctx.fill();
  }
  ctx.font = '700 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = DIM;
  ctx.fillText(label, x + 2, y - 5);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.fillText(valueText, x + w - 2, y - 5);
  ctx.textAlign = 'left';
}

/** Top-left: health and hunger, the two numbers survival hangs on. */
function drawVitals(ctx, player, t) {
  panel(ctx, 18, 16, 252, 96);
  heartIcon(ctx, 42, 48, 11, '#ff5d6c');
  bar(ctx, 62, 40, 188, 16, player.health / PLAYER.maxHealth, player.health < 30 ? (Math.sin(t * 6) > 0 ? '#ff4040' : '#c22e3c') : '#e8455a', 'HEALTH', `${Math.ceil(player.health)} / ${PLAYER.maxHealth}`);
  berryIcon(ctx, 42, 88, 9, '#ff5d73');
  bar(ctx, 62, 80, 188, 16, player.hunger / PLAYER.maxHunger, player.hunger < 25 ? '#ff9040' : '#f0a13c', 'HUNGER', `${Math.ceil(player.hunger)} / ${PLAYER.maxHunger}`);
  if (player.hunger <= 0) {
    ctx.font = '700 13px Verdana, sans-serif';
    ctx.fillStyle = Math.sin(t * 5) > 0 ? '#ff7a5c' : '#ffb3a0';
    ctx.fillText('STARVING — eat a berry [F]', 30, 132);
  } else if (player.nearFire) {
    ctx.font = '600 12px Verdana, sans-serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('Warm by the fire — healing', 30, 132);
  }
}

/** Top-centre: the day counter and a dial the sun and moon travel. */
function drawClock(ctx, cycle) {
  panel(ctx, VIEW.width / 2 - 118, 16, 236, 64);
  ctx.font = '800 17px Verdana, sans-serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(`DAY ${cycle.day}`, VIEW.width / 2 - 34, 44);
  ctx.font = '600 12.5px Verdana, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(cycle.phaseName(), VIEW.width / 2 - 34, 66);
  // The dial: a little sky the sun and moon cross on an arc.
  const cx = VIEW.width / 2 + 78;
  const cy = 48;
  const r = 24;
  const night = cycle.nightness();
  ctx.fillStyle = night > 0.5 ? '#141d3d' : '#7db3e8';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,234,214,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(245,234,214,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - r + 3, cy + 8);
  ctx.lineTo(cx + r - 3, cy + 8);
  ctx.stroke();
  const a = night > 0.5 || cycle.hour < 5 ? cycle.moonArc() : cycle.sunArc();
  const ang = Math.PI + Math.max(0, Math.min(1, a)) * Math.PI;
  const ix = cx + Math.cos(ang) * (r - 9);
  const iy = cy + 4 + Math.sin(ang) * (r - 9);
  if (night > 0.5 || cycle.hour < 5) {
    ctx.fillStyle = '#e8efff';
    ctx.beginPath();
    ctx.arc(ix, iy, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(150,165,200,0.6)';
    ctx.beginPath();
    ctx.arc(ix - 2, iy - 1.6, 1.7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,217,77,0.35)';
    ctx.beginPath();
    ctx.arc(ix, iy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(ix, iy, 7.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'left';
}

/** A little drawn glyph for each inventory kind. */
function itemGlyph(ctx, item, x, y) {
  if (item === 'wood') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, -13, -5, 26, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#d9b380';
    ctx.beginPath();
    ctx.arc(11, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (item === 'stone') {
    ctx.fillStyle = '#98a4b1';
    ctx.beginPath();
    ctx.moveTo(x - 11, y + 6);
    ctx.lineTo(x - 6, y - 7);
    ctx.lineTo(x + 5, y - 9);
    ctx.lineTo(x + 12, y + 2);
    ctx.lineTo(x + 9, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(x - 3, y - 6, 6, 3);
  } else {
    berryIcon(ctx, x, y, 9, '#ff5d73');
  }
}

function slot(ctx, x, y, size, item, count, label) {
  ctx.fillStyle = 'rgba(24,20,16,0.78)';
  roundRect(ctx, x, y, size, size, 10);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  itemGlyph(ctx, item, x + size / 2, y + 24);
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(`×${count}`, x + size / 2, y + size - 16);
  ctx.font = '600 9.5px Verdana, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(label, x + size / 2, y + size - 4);
  ctx.textAlign = 'left';
}

function buildCard(ctx, x, y, kind, player) {
  const w = 148;
  const h = 64;
  const afford = player.canAfford(kind);
  const active = player.buildMode === kind;
  ctx.fillStyle = active ? 'rgba(84,60,24,0.92)' : 'rgba(24,20,16,0.78)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = active ? '#ffd94d' : afford ? PANEL_EDGE : 'rgba(255,120,90,0.4)';
  ctx.lineWidth = active ? 2.4 : 1.4;
  ctx.stroke();
  // Glyph
  if (kind === 'campfire') {
    ctx.fillStyle = '#ff7847';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 40);
    ctx.quadraticCurveTo(x + 14, y + 22, x + 24, y + 12);
    ctx.quadraticCurveTo(x + 34, y + 24, x + 28, y + 40);
    ctx.quadraticCurveTo(x + 24, y + 44, x + 20, y + 40);
    ctx.fill();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x + 13, y + 44);
    ctx.lineTo(x + 35, y + 44);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#caa06a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 46);
    ctx.lineTo(x + 30, y + 16);
    ctx.lineTo(x + 38, y + 46);
    ctx.stroke();
    ctx.strokeStyle = '#4c7038';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 34);
    ctx.lineTo(x + 31, y + 12);
    ctx.stroke();
  }
  ctx.font = '800 13.5px Verdana, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(kind === 'campfire' ? 'CAMPFIRE' : 'LEAN-TO', x + 46, y + 24);
  ctx.font = '600 11.5px Verdana, sans-serif';
  ctx.fillStyle = afford ? DIM : '#ff9d8a';
  const cost = COSTS[kind];
  const costText = Object.entries(cost).map(([item, n]) => `${n} ${item}`).join(' + ');
  ctx.fillText(costText, x + 46, y + 41);
  ctx.font = '700 11px Verdana, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(kind === 'campfire' ? '[B] build' : '[N] build', x + 46, y + 57);
}

/** Bottom-centre: the pack and the building cards. */
function drawHotbar(ctx, player) {
  const y = VIEW.height - 80;
  const startX = VIEW.width / 2 - 316;
  slot(ctx, startX, y, 64, 'wood', player.inventory.wood, 'WOOD');
  slot(ctx, startX + 72, y, 64, 'stone', player.inventory.stone, 'STONE');
  slot(ctx, startX + 144, y, 64, 'berry', player.inventory.berry, 'BERRY [F]');
  buildCard(ctx, startX + 224, y, 'campfire', player);
  buildCard(ctx, startX + 380, y, 'leanTo', player);
  ctx.font = '600 12px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(245,234,214,0.75)';
  ctx.textAlign = 'center';
  ctx.fillText('Move A/D or ←/→ · Hold E to gather · Space swings the hatchet · Click places a chosen building', VIEW.width / 2, VIEW.height - 6);
  ctx.textAlign = 'left';
}

/** The prompt floating over whatever the wanderer can use. */
export function drawPrompt(ctx, game) {
  const { player, camX } = game;
  const node = player.nearNode;
  if (!node || player.buildMode || player.dead) return;
  const spec = NODE_YIELD[node.kind];
  const verbs = { tree: ['Chop', 'Chopping'], rock: ['Chip', 'Chipping'], bush: ['Pick', 'Picking'] };
  const [verb, gerund] = verbs[node.kind];
  const sx = node.x - camX;
  const sy = node.y - node.height - 44;
  const gathering = player.gatherNode === node;
  const text = gathering ? `${gerund}…` : `Hold E — ${verb} ${spec.label.toLowerCase()}`;
  ctx.font = '700 14px Verdana, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = PANEL;
  roundRect(ctx, sx - w / 2, sy - 18, w, 30, 9);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(text, sx, sy + 3);
  if (gathering) {
    const frac = Math.min(1, player.gatherT / 0.85);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    roundRect(ctx, sx - 30, sy + 16, 60, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, sx - 29, sy + 17, 58 * frac, 5, 2.5);
    ctx.fill();
  }
  ctx.textAlign = 'left';
}

/** A warning banner when the hounds are out and no fire is near. */
function drawDanger(ctx, game, t) {
  const { player, cycle, world } = game;
  if (!cycle.isNight() || player.dead) return;
  const fireDist = world.distanceToFirelight(player.x, player.y - 30);
  if (fireDist < 215) return;
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = Math.sin(t * 4) > 0 ? '#ff8a70' : '#ffc4b3';
  ctx.fillText('THE GLOAMHOUNDS HUNT — GET TO FIRELIGHT', VIEW.width / 2, 108);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, game) {
  const { player, cycle, t } = game;
  drawVitals(ctx, player, t);
  drawClock(ctx, cycle);
  drawHotbar(ctx, player);
  drawDanger(ctx, game, t);
  // Top-right: the tale so far.
  panel(ctx, VIEW.width - 196, 16, 178, 64);
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`Days survived  ${cycle.day - 1}`, VIEW.width - 182, 42);
  ctx.fillStyle = DIM;
  ctx.fillText(`Hounds felled  ${player.kills}`, VIEW.width - 182, 64);
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(8,10,20,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = '900 84px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.shadowColor = 'rgba(255,140,40,0.55)';
  ctx.shadowBlur = 34;
  ctx.fillText('EMBERWILD', VIEW.width / 2, 238);
  ctx.shadowBlur = 0;
  ctx.font = 'italic 600 21px Georgia, serif';
  ctx.fillStyle = '#f5ead6';
  ctx.fillText('a tiny survival tale', VIEW.width / 2, 276);
  ctx.font = '500 17px Verdana, sans-serif';
  ctx.fillStyle = '#e6dbc4';
  const lines = [
    'You are Wren, crossing a misty valley that does not forgive the unprepared.',
    'Gather wood, stone and emberberries by day. Build a fire before dark.',
    'When night falls the Gloamhounds come — and only firelight holds them back.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 330 + i * 26));
  panel(ctx, VIEW.width / 2 - 292, 428, 584, 118);
  ctx.font = '700 14.5px Verdana, sans-serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('HOW TO SURVIVE', VIEW.width / 2, 458);
  ctx.font = '600 13.5px Verdana, sans-serif';
  ctx.fillStyle = INK;
  const help = [
    'A / D or ← → — walk      ·      Hold E — chop, chip, pick',
    'F — eat an emberberry      ·      Space — swing the hatchet',
    'B — campfire (5 wood, 3 stone)      ·      N — lean-to (6 wood), then click to place',
  ];
  help.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 486 + i * 22));
  ctx.font = '800 19px Verdana, sans-serif';
  ctx.fillStyle = Math.sin(t * 2.6) > -0.2 ? '#ffe9a8' : '#d9c491';
  ctx.fillText('CLICK OR PRESS ENTER TO BEGIN', VIEW.width / 2, 596);
  ctx.textAlign = 'left';
}

export function drawGameOver(ctx, game) {
  const { player, cycle } = game;
  ctx.fillStyle = 'rgba(6,6,14,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = '900 54px Georgia, serif';
  ctx.fillStyle = '#e8e4da';
  ctx.fillText('THE MIST TAKES WREN', VIEW.width / 2, 300);
  ctx.font = '500 19px Verdana, sans-serif';
  ctx.fillStyle = '#cfc4ab';
  ctx.fillText(`You survived ${cycle.day - 1} ${cycle.day - 1 === 1 ? 'day' : 'days'} and felled ${player.kills} Gloamhounds.`, VIEW.width / 2, 348);
  ctx.font = '800 18px Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('PRESS R TO WANDER AGAIN', VIEW.width / 2, 408);
  ctx.textAlign = 'left';
}
