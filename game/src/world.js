// The valley itself: a gently rolling ground line, and everything standing
// on it — pine trees, boulders and emberberry bushes to gather from, plus
// the campfires and lean-tos the player builds. The valley is grown from a
// seed so it is the same on every visit and in every staged screenshot.

import { KIND, NODE_YIELD, WORLD } from './config.js';
import { chance, makeRng, range } from './random.js';

/** The y of the walking line at world x: layered sine hills, flattened nowhere. */
export function groundY(x) {
  return (
    WORLD.groundBase +
    Math.sin(x * 0.0016) * 34 +
    Math.sin(x * 0.0047 + 1.7) * 16 +
    Math.sin(x * 0.0131 + 4.2) * 5
  );
}

export class World {
  constructor(seed) {
    this.seed = seed;
    this.nodes = []; // gatherable things: trees, rocks, bushes
    this.structures = []; // built things: campfires, lean-tos
    this.decor = []; // uninteractive set dressing: grass tufts, flowers, stones
    this.grow();
  }

  grow() {
    const rng = makeRng(this.seed * 7919 + 13);
    // Scatter the gatherables, keeping a clear glade around the spawn point.
    let x = 130;
    while (x < WORLD.width - 130) {
      x += range(rng, 90, 210);
      if (Math.abs(x - WORLD.width / 2) < 190) continue;
      const roll = rng();
      const kind = roll < 0.44 ? KIND.tree : roll < 0.72 ? KIND.rock : KIND.bush;
      this.nodes.push(this.makeNode(kind, x, rng));
    }
    // A welcoming first tree, rock and bush near spawn, always in reach.
    this.nodes.push(this.makeNode(KIND.tree, WORLD.width / 2 - 330, rng));
    this.nodes.push(this.makeNode(KIND.bush, WORLD.width / 2 + 300, rng));
    this.nodes.push(this.makeNode(KIND.rock, WORLD.width / 2 + 430, rng));
    // Set dressing.
    for (let i = 0; i < 340; i += 1) {
      const dx = range(rng, 20, WORLD.width - 20);
      this.decor.push({
        x: dx,
        kind: chance(rng, 0.62) ? 'grass' : chance(rng, 0.5) ? 'flower' : 'pebble',
        sway: range(rng, 0, Math.PI * 2),
        size: range(rng, 0.7, 1.3),
      });
    }
    this.nodes.sort((a, b) => a.x - b.x);
  }

  makeNode(kind, x, rng) {
    const spec = NODE_YIELD[kind];
    return {
      kind,
      x,
      y: groundY(x),
      hitsLeft: spec.hits,
      maxHits: spec.hits,
      seed: rng() * 1000,
      height: kind === KIND.tree ? range(rng, 118, 168) : kind === KIND.rock ? range(rng, 44, 66) : range(rng, 52, 68),
      shake: 0, // seconds of wobble left after a hit
      gone: false,
    };
  }

  /** The nearest live node within reach of a point, or null. */
  nearestNode(x, reach) {
    let best = null;
    let bestDist = reach;
    for (const node of this.nodes) {
      if (node.gone) continue;
      const d = Math.abs(node.x - x);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  addStructure(kind, x) {
    const structure = {
      kind, // 'campfire' or 'leanTo'
      x,
      y: groundY(x),
      lit: kind === 'campfire',
      flicker: Math.random() * 10,
    };
    this.structures.push(structure);
    return structure;
  }

  /** Lit campfires: their light is what the night fears. */
  litFires() {
    return this.structures.filter((s) => s.kind === 'campfire' && s.lit);
  }

  /** Distance from a point to the nearest firelight's edge; negative inside. */
  distanceToFirelight(x, y) {
    let best = Infinity;
    for (const fire of this.litFires()) {
      const d = Math.hypot(fire.x - x, fire.y - 20 - y);
      if (d < best) best = d;
    }
    return best;
  }
}
