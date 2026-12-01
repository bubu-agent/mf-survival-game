// Staged scenes for the entry's screenshots, behind ?shot=day|gather|build|
// night. Each one arranges the real game state — the wanderer, the pack,
// the clock, the buildings — into a moment the game itself can reach, then
// lets the normal renderer draw it. Nothing here draws anything of its
// own, so a screenshot is always the game's own render.

import { FIRE, WORLD } from './config.js';
import { groundY } from './world.js';

function setPlayer(game, x, inv, health, hunger) {
  const p = game.player;
  p.x = x;
  p.y = groundY(x);
  p.facing = 1;
  p.inventory = { ...inv };
  p.health = health;
  p.hunger = hunger;
  p.buildMode = null;
  p.gatherNode = null;
  p.gatherT = 0;
  p.swingT = 0;
  return p;
}

function addHound(game, x, state) {
  game.hounds.pack.push({
    x,
    y: groundY(x),
    health: 68,
    facing: x < game.player.x ? 1 : -1,
    state,
    biteT: 0,
    lungeT: 0,
    hurtT: 0,
    phase: 1.3,
  });
}

function fireEmbers(game, fire, count) {
  for (let i = 0; i < count; i += 1) {
    game.particles.ember(fire.x, fire.y - 16);
  }
  game.particles.update(0.4);
}

export function stageShot(name, game) {
  const mid = WORLD.width / 2;
  const { world, cycle } = game;
  cycle.day = 1;

  if (name === 'gather') {
    cycle.hour = 10.8;
    const tree = world.nodes.find((n) => n.kind === 'tree' && Math.abs(n.x - (mid - 330)) < 4) || world.nearestNode(mid - 330, 60);
    const p = setPlayer(game, tree.x - 42, { wood: 3, stone: 1, berry: 2 }, 100, 92);
    p.facing = 1;
    tree.hitsLeft = 2;
    tree.shake = 0.22;
    p.gatherNode = tree;
    p.nearNode = tree;
    p.gatherT = 0.55;
    game.particles.burst(tree.x - 6, tree.y - 52, '#8a5a33', 12, 170);
    game.particles.floater(tree.x, tree.y - tree.height - 30, '+1 Wood');
    game.particles.update(0.12);
    return;
  }

  if (name === 'build') {
    cycle.hour = 17.9;
    const p = setPlayer(game, mid + 40, { wood: 2, stone: 1, berry: 4 }, 92, 64);
    p.facing = 1;
    p.nearFire = true;
    const fire = world.addStructure('campfire', mid + 168);
    world.addStructure('leanTo', mid - 150);
    fireEmbers(game, fire, 7);
    return;
  }

  if (name === 'night') {
    cycle.hour = 22.3;
    const p = setPlayer(game, mid - 30, { wood: 4, stone: 2, berry: 1 }, 78, 57);
    p.facing = 1;
    p.kills = 1;
    p.nearFire = true;
    const fire = world.addStructure('campfire', mid + 96);
    world.addStructure('leanTo', mid - 210);
    fireEmbers(game, fire, 9);
    // One hound held at the edge of the light, one stalking out in the dark.
    const circler = fire.x + FIRE.lightRadius + 46;
    const stalker = mid - 330;
    addHound(game, circler, 'circle');
    addHound(game, stalker, 'stalk');
    // The camp ground is trodden clear: no scenery stands between the eye
    // and the hounds, so the threat reads at a glance.
    for (const node of world.nodes) {
      if (Math.abs(node.x - circler) < 110 || Math.abs(node.x - stalker) < 100) node.gone = true;
    }
    return;
  }

  // 'day' and anything else: a bright first morning in the valley.
  cycle.hour = 9.6;
  setPlayer(game, mid - 110, { wood: 6, stone: 4, berry: 3 }, 100, 88);
}
