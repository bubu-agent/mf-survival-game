// Everything the eye sees of the valley: a sky that blends through the
// day, two ridges of parallax hills, the rolling ground, pines and boulders
// and berry bushes, campfires and lean-tos, the wanderer, the hounds, and
// the dark of night with rings of firelight cut into it. All of it is
// drawn from plain canvas shapes — the game ships no image files.

import { FIRE, VIEW, WORLD } from './config.js';
import { groundY } from './world.js';

let lightLayer = null; // offscreen canvas the night and firelight are drawn on

function ridgeY(baseY, amp, seed, sx, camX, par) {
  const wx = (sx + camX * par) * 0.006 + seed;
  return baseY + Math.sin(wx) * amp + Math.sin(wx * 2.7 + 1.3) * amp * 0.36;
}

function ridgePath(ctx, baseY, amp, seed, camX, par) {
  ctx.beginPath();
  ctx.moveTo(-40, VIEW.height);
  for (let sx = -40; sx <= VIEW.width + 40; sx += 26) {
    ctx.lineTo(sx, ridgeY(baseY, amp, seed, sx, camX, par));
  }
  ctx.lineTo(VIEW.width + 40, VIEW.height);
  ctx.closePath();
}

/** A skyline of far pines standing on the back ridge, so the valley reads as forest. */
function ridgePines(ctx, baseY, amp, seed, camX, par, color) {
  ctx.fillStyle = color;
  for (let sx = -30; sx <= VIEW.width + 30; sx += 34) {
    const wx = sx + camX * par;
    if (Math.floor(wx / 34) % 3 === 0) continue; // clearings in the treeline
    const h = 20 + ((Math.floor(wx * 13) % 17) + 17) % 17;
    const y = ridgeY(baseY, amp, seed, sx, camX, par) + 4;
    ctx.beginPath();
    ctx.moveTo(sx - 8, y);
    ctx.lineTo(sx, y - h);
    ctx.lineTo(sx + 8, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSky(ctx, cycle, camX, t) {
  const pal = cycle.palette();
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.55, pal.mid);
  grad.addColorStop(0.78, pal.low);
  grad.addColorStop(0.79, pal.ground);
  grad.addColorStop(1, pal.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const dark = pal.dark;
  // Stars, steady positions, fading in with the dark.
  if (dark > 0.12) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i += 1) {
      const sx = ((i * 173.3) % VIEW.width);
      const sy = ((i * 97.7) % 330);
      const twinkle = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 2.3);
      ctx.globalAlpha = (dark - 0.1) * twinkle * (i % 3 === 0 ? 1 : 0.6);
      ctx.fillRect(sx, sy, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
    }
    ctx.globalAlpha = 1;
  }

  // Sun by day, moon by night, each on its arc.
  const sunA = cycle.sunArc();
  if (sunA > -0.05 && sunA < 1.05) {
    const sx = 90 + sunA * (VIEW.width - 180);
    const sy = 330 - Math.sin(Math.max(0, Math.min(1, sunA)) * Math.PI) * 250;
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 120);
    glow.addColorStop(0, 'rgba(255,236,170,0.85)');
    glow.addColorStop(0.25, 'rgba(255,214,110,0.35)');
    glow.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 120, sy - 120, 240, 240);
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(sx, sy, 27, 0, Math.PI * 2);
    ctx.fill();
  }
  const moonA = cycle.moonArc();
  if (cycle.nightness() > 0.3 && moonA > -0.05 && moonA < 1.05) {
    const sx = 120 + moonA * (VIEW.width - 240);
    const sy = 300 - Math.sin(Math.max(0, Math.min(1, moonA)) * Math.PI) * 210;
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 90);
    glow.addColorStop(0, 'rgba(210,225,255,0.5)');
    glow.addColorStop(1, 'rgba(210,225,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 90, sy - 90, 180, 180);
    ctx.fillStyle = '#e8efff';
    ctx.beginPath();
    ctx.arc(sx, sy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(160,175,205,0.5)';
    ctx.beginPath();
    ctx.arc(sx - 7, sy - 4, 4.5, 0, Math.PI * 2);
    ctx.arc(sx + 6, sy + 8, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clouds: slow, tinted by the hour, two depths of parallax.
  for (let i = 0; i < 7; i += 1) {
    const depth = i % 2 === 0 ? 0.12 : 0.22;
    const speed = 6 + (i % 3) * 3;
    const cx = (((i * 331 + t * speed - camX * depth) % (VIEW.width + 320)) + VIEW.width + 320) % (VIEW.width + 320) - 160;
    const cy = 52 + (i * 53) % 150;
    const s = 0.7 + (i % 3) * 0.3;
    ctx.fillStyle = dark > 0.5 ? 'rgba(40,48,84,0.55)' : 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38 * s, cy + 5 * s, 38 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40 * s, cy + 4 * s, 42 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two ridges of hills, nearer one darker, the far one pine-topped.
  ctx.fillStyle = 'rgba(70,90,110,0.5)';
  ridgePath(ctx, WORLD.horizonY + 6, 34, 3.1, camX, 0.16);
  ctx.fill();
  ridgePines(ctx, WORLD.horizonY + 6, 34, 3.1, camX, 0.16, 'rgba(52,72,92,0.55)');
  ctx.fillStyle = pal.ground;
  ctx.globalAlpha = 0.55;
  ridgePath(ctx, WORLD.horizonY + 44, 22, 8.7, camX, 0.34);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Meadow patches: soft shifts of green across the near slope.
  for (let i = 0; i < 6; i += 1) {
    const px = (((i * 389 - camX * 0.34) % (VIEW.width + 420)) + VIEW.width + 420) % (VIEW.width + 420) - 210;
    const py = 400 + (i * 67) % 130;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,190,0.045)' : 'rgba(10,40,10,0.06)';
    ctx.beginPath();
    ctx.ellipse(px, py, 190, 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, camX, pal) {
  const grad = ctx.createLinearGradient(0, 430, 0, VIEW.height);
  grad.addColorStop(0, pal.ground);
  grad.addColorStop(1, '#1d2417');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-4, VIEW.height);
  for (let sx = -4; sx <= VIEW.width + 16; sx += 16) {
    ctx.lineTo(sx, groundY(sx + camX));
  }
  ctx.lineTo(VIEW.width + 4, VIEW.height);
  ctx.closePath();
  ctx.fill();
  // The grassy lip along the walking line.
  ctx.strokeStyle = 'rgba(190,230,140,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let sx = -4; sx <= VIEW.width + 16; sx += 16) {
    const y = groundY(sx + camX);
    if (sx === -4) ctx.moveTo(sx, y - 1);
    else ctx.lineTo(sx, y - 1);
  }
  ctx.stroke();
  // Earth speckles, fixed to the world so they do not swim.
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  for (let wx = Math.floor(camX / 46) * 46; wx < camX + VIEW.width + 46; wx += 46) {
    const gy = groundY(wx);
    const off = ((wx * 37) % 90) + 14;
    ctx.fillRect(wx - camX, gy + off * 0.4, 16, 3);
  }
}

function drawDecor(ctx, world, camX, t) {
  for (const d of world.decor) {
    const sx = d.x - camX;
    if (sx < -30 || sx > VIEW.width + 30) continue;
    const y = groundY(d.x);
    const sway = Math.sin(t * 1.4 + d.sway) * 2.2;
    if (d.kind === 'grass') {
      ctx.strokeStyle = '#6f9a4e';
      ctx.lineWidth = 2;
      for (let b = -1; b <= 1; b += 1) {
        ctx.beginPath();
        ctx.moveTo(sx + b * 4, y);
        ctx.quadraticCurveTo(sx + b * 5 + sway, y - 9 * d.size, sx + b * 6 + sway * 1.6, y - 15 * d.size);
        ctx.stroke();
      }
    } else if (d.kind === 'flower') {
      ctx.strokeStyle = '#5d8a44';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + sway * 0.6, y - 11 * d.size);
      ctx.stroke();
      ctx.fillStyle = Math.floor(d.x * 7) % 2 === 0 ? '#ffd166' : '#ff8fab';
      ctx.beginPath();
      ctx.arc(sx + sway * 0.6, y - 13 * d.size, 3.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(150,155,150,0.7)';
      ctx.beginPath();
      ctx.ellipse(sx, y - 2, 6 * d.size, 3.4 * d.size, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTree(ctx, node, sx, t) {
  const y = node.y;
  const shake = node.shake > 0 ? Math.sin(t * 55) * 2.4 * node.shake : 0;
  const h = node.height;
  ctx.save();
  ctx.translate(sx + shake, y);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(6, 3, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Trunk
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(-5, -h * 0.34, 10, h * 0.34);
  ctx.fillStyle = '#7d553a';
  ctx.fillRect(-5, -h * 0.34, 4, h * 0.34);
  // Three tiers of pine, tinted by the node's own seed.
  const tiers = [
    { w: 62, top: -h * 0.42, tone: '#2e5d3a' },
    { w: 50, top: -h * 0.66, tone: '#357048' },
    { w: 36, top: -h * 0.9, tone: '#3f8153' },
  ];
  for (const tier of tiers) {
    ctx.fillStyle = tier.tone;
    ctx.beginPath();
    ctx.moveTo(-tier.w / 2, tier.top + h * 0.3);
    ctx.lineTo(0, tier.top);
    ctx.lineTo(tier.w / 2, tier.top + h * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(0, tier.top);
    ctx.lineTo(tier.w / 2, tier.top + h * 0.3);
    ctx.lineTo(6, tier.top + h * 0.3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawRock(ctx, node, sx) {
  const y = node.y;
  ctx.save();
  ctx.translate(sx, y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(4, 3, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  const h = node.height;
  ctx.fillStyle = '#7c8794';
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.lineTo(-24, -h * 0.55);
  ctx.lineTo(-8, -h);
  ctx.lineTo(16, -h * 0.8);
  ctx.lineTo(32, -h * 0.3);
  ctx.lineTo(30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#98a4b1';
  ctx.beginPath();
  ctx.moveTo(-8, -h);
  ctx.lineTo(16, -h * 0.8);
  ctx.lineTo(10, -h * 0.3);
  ctx.lineTo(-14, -h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-6, -h + 6, 10, 4);
  ctx.restore();
}

function drawBush(ctx, node, sx, t) {
  const y = node.y;
  const shake = node.shake > 0 ? Math.sin(t * 55) * 2 * node.shake : 0;
  ctx.save();
  ctx.translate(sx + shake, y);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(3, 3, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const blobs = [[-16, -18, 17], [0, -26, 21], [17, -16, 16], [-4, -12, 18]];
  for (const [bx, by, r] of blobs) {
    ctx.fillStyle = '#3c6e3f';
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(140,220,130,0.35)';
    ctx.beginPath();
    ctx.arc(bx - r * 0.3, by - r * 0.35, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Emberberries: one cluster per hit the bush has left.
  const spots = [[-14, -26], [4, -36], [15, -22], [-2, -18], [10, -30]];
  ctx.fillStyle = '#ff5d73';
  for (let i = 0; i < node.hitsLeft; i += 1) {
    const [bx, by] = spots[i % spots.length];
    ctx.beginPath();
    ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb3c1';
    ctx.beginPath();
    ctx.arc(bx - 1.4, by - 1.4, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5d73';
  }
  ctx.restore();
}

export function drawNode(ctx, node, camX, t) {
  const sx = node.x - camX;
  if (sx < -120 || sx > VIEW.width + 120) return;
  if (node.kind === 'tree') drawTree(ctx, node, sx, t);
  else if (node.kind === 'rock') drawRock(ctx, node, sx);
  else drawBush(ctx, node, sx, t);
}

export function drawStructure(ctx, s, camX, t) {
  const sx = s.x - camX;
  if (sx < -160 || sx > VIEW.width + 160) return;
  const y = s.y;
  ctx.save();
  ctx.translate(sx, y);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(2, 3, s.kind === 'campfire' ? 30 : 52, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (s.kind === 'leanTo') {
    // Slanted poles and a branch roof, with a bedroll tucked beneath.
    ctx.strokeStyle = '#6b4630';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(20, -64);
    ctx.moveTo(38, 0);
    ctx.lineTo(20, -64);
    ctx.stroke();
    ctx.strokeStyle = '#4c7038';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-56, -8);
    ctx.lineTo(24, -70);
    ctx.stroke();
    ctx.strokeStyle = '#5d8a44';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-50, -20);
    ctx.lineTo(26, -76);
    ctx.stroke();
    ctx.fillStyle = '#a34d68';
    ctx.beginPath();
    ctx.ellipse(6, -4, 19, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd9e2';
    ctx.beginPath();
    ctx.ellipse(-6, -6, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Campfire: a ring of stones, crossed logs, and a living flame.
    ctx.fillStyle = '#8b95a1';
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 24, Math.sin(a) * 5 - 1, 5.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#6b4630';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-15, -3);
    ctx.lineTo(14, -11);
    ctx.moveTo(15, -3);
    ctx.lineTo(-13, -11);
    ctx.stroke();
    const flick = 1 + Math.sin(t * 11 + s.flicker) * 0.13 + Math.sin(t * 23 + s.flicker * 2) * 0.07;
    const flame = (w, h, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-w, -8);
      ctx.quadraticCurveTo(-w * 0.7, -h * 0.55, 0, -h);
      ctx.quadraticCurveTo(w * 0.7, -h * 0.55, w, -8);
      ctx.quadraticCurveTo(0, -2, -w, -8);
      ctx.fill();
    };
    ctx.save();
    ctx.scale(1, flick);
    flame(13, 44, '#ff7847');
    flame(9, 32, '#ffb347');
    flame(4.6, 19, '#fff3b0');
    ctx.restore();
  }
  ctx.restore();
}

/** The build-mode ghost: a translucent preview of the building, ringed in
 * green when the materials are in the pack and red when they are not. */
export function drawGhost(ctx, kind, screenX, groundYAt, affordable, t) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  drawStructure(ctx, { kind, x: screenX, y: groundYAt, lit: true, flicker: 1 }, 0, t);
  ctx.globalAlpha = 0.9;
  ctx.translate(screenX, groundYAt);
  ctx.fillStyle = affordable ? 'rgba(140,255,170,0.22)' : 'rgba(255,110,90,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, kind === 'campfire' ? 36 : 60, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = affordable ? '#8cffaa' : '#ff6e5a';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawPlayer(ctx, player, camX, t) {
  const sx = player.x - camX;
  const y = player.feetY;
  ctx.save();
  ctx.translate(sx, y);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 20, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(player.facing, 1);
  const bob = player.moving ? Math.abs(Math.sin(player.walkPhase)) * 3.4 : Math.sin(t * 2.1) * 0.8;
  ctx.translate(0, -bob);
  // Legs
  const legSwing = player.moving ? Math.sin(player.walkPhase) * 9 : 0;
  ctx.strokeStyle = '#3d3a4d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-3, -26);
  ctx.lineTo(-3 + legSwing, -2);
  ctx.moveTo(4, -26);
  ctx.lineTo(4 - legSwing, -2);
  ctx.stroke();
  // Cloak
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(-13, -58);
  ctx.quadraticCurveTo(0, -66, 13, -58);
  ctx.lineTo(10, -22);
  ctx.quadraticCurveTo(0, -18, -10, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(-13, -58, 5, 34);
  // Scarf
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-9, -56, 18, 6);
  ctx.beginPath();
  ctx.moveTo(6, -52);
  ctx.lineTo(16 + Math.sin(t * 3) * 2, -44);
  ctx.lineTo(7, -42);
  ctx.closePath();
  ctx.fill();
  // Head and hood
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(1, -64, 8.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#17514e';
  ctx.beginPath();
  ctx.arc(0, -66, 11.4, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(10, -58, 8, -56);
  ctx.lineTo(-8, -56);
  ctx.quadraticCurveTo(-10, -60, -11, -66);
  ctx.closePath();
  ctx.fill();
  // Eye
  ctx.fillStyle = '#26221e';
  ctx.fillRect(5.4, -65, 2.2, 2.6);
  // Arm and hatchet: chops while gathering, arcs while swinging.
  let armAngle = 0.5;
  if (player.gatherNode) {
    const p = (player.gatherT % 0.42) / 0.42;
    armAngle = -0.7 + Math.sin(p * Math.PI) * 1.15;
  } else if (player.swingT > 0) {
    const p = 1 - player.swingT / 0.34;
    armAngle = -1.9 + p * 2.5;
  }
  ctx.save();
  ctx.translate(8, -50);
  ctx.rotate(armAngle);
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(13, 3);
  ctx.stroke();
  // Hatchet: haft and head.
  ctx.save();
  ctx.translate(13, 3);
  ctx.rotate(0.5);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(15, -4);
  ctx.stroke();
  ctx.fillStyle = '#c8d2dc';
  ctx.beginPath();
  ctx.moveTo(13, -10);
  ctx.lineTo(21, -7);
  ctx.lineTo(20, 1);
  ctx.lineTo(12, -1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

export function drawHound(ctx, hound, camX, t) {
  const sx = hound.x - camX;
  if (sx < -140 || sx > VIEW.width + 140) return;
  const y = hound.y;
  ctx.save();
  ctx.translate(sx, y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(hound.facing, 1);
  const trot = Math.sin(hound.phase) * 5;
  const body = hound.hurtT > 0 ? '#5a6274' : '#232838';
  const lunge = hound.state === 'lunge' ? 1.12 : 1;
  ctx.scale(lunge, 1);
  // Legs
  ctx.strokeStyle = body;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-20, -16);
  ctx.lineTo(-22 + trot, -1);
  ctx.moveTo(-10, -16);
  ctx.lineTo(-8 - trot, -1);
  ctx.moveTo(16, -16);
  ctx.lineTo(14 - trot, -1);
  ctx.moveTo(26, -16);
  ctx.lineTo(28 + trot, -1);
  ctx.stroke();
  // Tail
  ctx.strokeStyle = body;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-34, -34);
  ctx.quadraticCurveTo(-46, -40 + Math.sin(t * 3 + hound.phase) * 3, -50, -30);
  ctx.stroke();
  // Body, with a moonlit rim along the back so the silhouette reads in the dark.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -30, 36, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,170,215,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -30, 36, 15, 0, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  // Head with snout and ear
  ctx.beginPath();
  ctx.ellipse(38, -40, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(46, -36);
  ctx.lineTo(60, -32);
  ctx.lineTo(46, -29);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, -48);
  ctx.lineTo(33, -60);
  ctx.lineTo(38, -48);
  ctx.closePath();
  ctx.fill();
  // Ember eyes — the thing you see first in the dark.
  const glow = 0.75 + 0.25 * Math.sin(t * 4 + hound.phase);
  ctx.fillStyle = 'rgba(255,130,50,0.30)';
  ctx.beginPath();
  ctx.arc(42, -42, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,${Math.floor(130 + 60 * glow)},60,1)`;
  ctx.beginPath();
  ctx.arc(42, -42, 3.6, 0, Math.PI * 2);
  ctx.fill();
  // Teeth when close enough to bite
  if (hound.state === 'bite') {
    ctx.fillStyle = '#e8ecf2';
    ctx.beginPath();
    ctx.moveTo(52, -30);
    ctx.lineTo(54, -26);
    ctx.lineTo(56, -30);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The night itself, with firelight (and a little moonwash) cut into it. */
export function drawNight(ctx, world, player, camX, cycle, t) {
  const dark = cycle.palette().dark;
  if (dark <= 0.02) return;
  if (!lightLayer) {
    lightLayer = document.createElement('canvas');
    lightLayer.width = VIEW.width;
    lightLayer.height = VIEW.height;
  }
  const lctx = lightLayer.getContext('2d');
  lctx.clearRect(0, 0, VIEW.width, VIEW.height);
  lctx.fillStyle = `rgba(10,13,38,${dark * 0.78})`;
  lctx.fillRect(0, 0, VIEW.width, VIEW.height);
  lctx.globalCompositeOperation = 'destination-out';
  const cut = (sx, sy, r, strength) => {
    const g = lctx.createRadialGradient(sx, sy, r * 0.12, sx, sy, r);
    g.addColorStop(0, `rgba(0,0,0,${strength})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g;
    lctx.beginPath();
    lctx.arc(sx, sy, r, 0, Math.PI * 2);
    lctx.fill();
  };
  for (const fire of world.litFires()) {
    const sx = fire.x - camX;
    if (sx < -300 || sx > VIEW.width + 300) continue;
    const flick = 1 + Math.sin(t * 9 + fire.flicker) * 0.05;
    cut(sx, fire.y - 22, FIRE.lightRadius * flick, 0.96);
  }
  // The wanderer carries a little light of their own, so they never vanish.
  cut(player.x - camX, player.feetY - 36, 74, 0.5);
  lctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(lightLayer, 0, 0);
  // Warm tint pooled over each fire.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const fire of world.litFires()) {
    const sx = fire.x - camX;
    if (sx < -300 || sx > VIEW.width + 300) continue;
    const g = ctx.createRadialGradient(sx, fire.y - 22, 6, sx, fire.y - 22, FIRE.lightRadius * 0.8);
    g.addColorStop(0, 'rgba(255,150,50,0.20)');
    g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, fire.y - 22, FIRE.lightRadius * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Low mist drifting over the ground, thicker at dawn and night. Each band
 * is a radial gradient, so its edges melt instead of ending in an oval. */
export function drawMist(ctx, camX, t, cycle) {
  const amount = 0.05 + cycle.nightness() * 0.09 + (cycle.hour < 9 && cycle.hour > 5 ? 0.05 : 0);
  for (let i = 0; i < 5; i += 1) {
    const y = 520 + i * 42 + Math.sin(t * 0.24 + i * 2) * 7;
    const x = (((i * 421 - camX * 0.7 + t * (5 + i * 2)) % (VIEW.width + 560)) + VIEW.width + 560) % (VIEW.width + 560) - 280;
    const alpha = amount * (1 - i * 0.12);
    if (alpha <= 0.004) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.16);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 240);
    g.addColorStop(0, `rgba(223,233,242,${alpha})`);
    g.addColorStop(1, 'rgba(223,233,242,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** The whole world in one call, back to front. */
export function renderWorld(ctx, game) {
  const { world, player, hounds, cycle, particles, camX, t } = game;
  const pal = cycle.palette();
  drawSky(ctx, cycle, camX, t);
  drawGround(ctx, camX, pal);
  drawDecor(ctx, world, camX, t);
  for (const s of world.structures) drawStructure(ctx, s, camX, t);
  for (const node of world.nodes) if (!node.gone) drawNode(ctx, node, camX, t);
  for (const hound of hounds.pack) drawHound(ctx, hound, camX, t);
  if (player.buildMode) {
    const placeX = player.x + player.facing * 74;
    drawGhost(ctx, player.buildMode, placeX - camX, groundY(placeX), player.canAfford(player.buildMode), t);
  }
  drawPlayer(ctx, player, camX, t);
  ctx.save();
  ctx.translate(-camX, 0);
  particles.draw(ctx);
  ctx.restore();
  drawNight(ctx, world, player, camX, cycle, t);
  drawMist(ctx, camX, t, cycle);
}
