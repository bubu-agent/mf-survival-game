// Wren, the wanderer: movement along the ground line, gathering from wild
// nodes, eating emberberries, placing campfires and lean-tos, and swinging
// the hatchet. The update returns small event flags the main loop turns
// into sounds, and it writes floating labels through the particle pool.

import { COSTS, NODE_YIELD, PLAYER, WORLD } from './config.js';
import { groundY } from './world.js';

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = WORLD.width / 2;
    this.y = groundY(this.x);
    this.facing = 1; // 1 right, -1 left
    this.health = PLAYER.maxHealth;
    this.hunger = PLAYER.maxHunger;
    this.inventory = { wood: 0, stone: 0, berry: 2 };
    this.buildMode = null; // null | 'campfire' | 'leanTo'
    this.gatherNode = null;
    this.gatherT = 0; // progress through the current chop/chip/pick
    this.swingT = 0; // seconds left in the current hatchet swing
    this.walkPhase = 0;
    this.moving = false;
    this.dead = false;
    this.nearFire = false;
    this.kills = 0;
  }

  get feetY() {
    return this.y;
  }

  canAfford(kind) {
    const cost = COSTS[kind];
    return Object.entries(cost).every(([item, n]) => this.inventory[item] >= n);
  }

  pay(kind) {
    const cost = COSTS[kind];
    for (const [item, n] of Object.entries(cost)) this.inventory[item] -= n;
  }

  /**
   * Advance the wanderer one step. `fx` collects what happened (sounds and
   * labels): {chopped, gathered, ate, built, swung, hurt}.
   */
  update(dt, input, world, particles, cycle) {
    const fx = {};
    if (this.dead) return fx;

    // --- movement ------------------------------------------------------
    let move = 0;
    if (input.down('a', 'arrowleft')) move -= 1;
    if (input.down('d', 'arrowright')) move += 1;
    this.moving = move !== 0;
    if (this.moving) {
      this.facing = move;
      this.x += move * PLAYER.speed * dt;
      this.x = Math.max(30, Math.min(WORLD.width - 30, this.x));
      this.walkPhase += dt * 9;
      this.gatherNode = null;
      this.gatherT = 0;
    }
    this.y = groundY(this.x);

    // --- build mode toggle ----------------------------------------------
    if (input.tapped('b')) this.buildMode = this.buildMode === 'campfire' ? null : 'campfire';
    if (input.tapped('n')) this.buildMode = this.buildMode === 'leanTo' ? null : 'leanTo';
    if (input.tapped('escape')) this.buildMode = null;

    // --- place a building on click ---------------------------------------
    if (this.buildMode && input.clicked) {
      const placeX = this.x + this.facing * 74;
      if (this.canAfford(this.buildMode)) {
        this.pay(this.buildMode);
        world.addStructure(this.buildMode, placeX);
        particles.burst(placeX, groundY(placeX) - 26, '#caa06a', 12, 120);
        particles.floater(placeX, groundY(placeX) - 92, this.buildMode === 'campfire' ? 'Campfire built!' : 'Lean-to built!', '#ffd98a');
        fx.built = this.buildMode;
        this.buildMode = null;
      } else {
        particles.floater(this.x, this.y - 110, 'Not enough materials', '#ff9d8a');
        fx.denied = true;
      }
    }

    // --- eat a berry -------------------------------------------------------
    if (input.tapped('f', 'q')) {
      if (this.inventory.berry > 0 && this.hunger < PLAYER.maxHunger - 1) {
        this.inventory.berry -= 1;
        this.hunger = Math.min(PLAYER.maxHunger, this.hunger + PLAYER.berryFood);
        particles.floater(this.x, this.y - 108, '+Food', '#ffb3c1');
        fx.ate = true;
      } else if (this.inventory.berry <= 0) {
        particles.floater(this.x, this.y - 108, 'No berries — pick a bush', '#ff9d8a');
        fx.denied = true;
      }
    }

    // --- hatchet swing ------------------------------------------------------
    if (this.swingT > 0) this.swingT -= dt;
    if ((input.tapped(' ') || (input.clicked && !this.buildMode)) && this.swingT <= 0) {
      this.swingT = PLAYER.swingSeconds;
      fx.swung = true;
    }

    // --- gathering -----------------------------------------------------------
    const node = world.nearestNode(this.x, PLAYER.reach);
    this.nearNode = node;
    const wantsGather = input.down('e') || input.mouseDown;
    if (node && wantsGather && !this.buildMode && this.swingT <= 0) {
      if (this.gatherNode !== node) {
        this.gatherNode = node;
        this.gatherT = 0;
      }
      this.facing = node.x >= this.x ? 1 : -1;
      this.gatherT += dt;
      if (this.gatherT >= PLAYER.gatherSeconds) {
        this.gatherT = 0;
        node.hitsLeft -= 1;
        node.shake = 0.32;
        const spec = NODE_YIELD[node.kind];
        this.inventory[spec.item] += spec.perHit;
        const color = node.kind === 'tree' ? '#8a5a33' : node.kind === 'rock' ? '#b9c2cc' : '#ff5d73';
        particles.burst(node.x, node.y - 40, color, 10, 160);
        const names = { wood: 'Wood', stone: 'Stone', berry: 'Emberberry' };
        particles.floater(node.x, node.y - node.height - 26, `+1 ${names[spec.item]}`, '#ffe9a8');
        fx.chopped = node.kind;
        if (node.hitsLeft <= 0) {
          node.gone = true;
          this.gatherNode = null;
          particles.burst(node.x, node.y - 30, color, 22, 220);
          fx.gathered = node.kind;
        }
      }
    } else if (this.gatherNode && !wantsGather) {
      this.gatherNode = null;
      this.gatherT = 0;
    }

    // --- hunger, starving, resting by the fire --------------------------------
    this.hunger = Math.max(0, this.hunger - PLAYER.hungerPerSecond * dt);
    const fireDist = world.distanceToFirelight(this.x, this.y - 30);
    this.nearFire = fireDist < 150;
    if (this.hunger <= 0) {
      this.health -= PLAYER.starvePerSecond * dt;
      fx.starving = true;
    } else if (this.nearFire && this.health > 0) {
      this.health = Math.min(PLAYER.maxHealth, this.health + PLAYER.fireHealPerSecond * dt);
    }
    if (cycle.isNight() && !this.nearFire && fireDist !== Infinity) {
      // Cold and exposed away from any fire at night: a slow extra drain
      // on hunger, so the fire is worth building before dark.
      this.hunger = Math.max(0, this.hunger - PLAYER.hungerPerSecond * 0.4 * dt);
    }
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
      fx.died = true;
    }
    return fx;
  }

  /** Apply a hound bite. */
  bite(damage, particles) {
    if (this.dead) return;
    this.health = Math.max(0, this.health - damage);
    particles.burst(this.x, this.y - 44, '#ff5d5d', 7, 130);
    if (this.health <= 0) this.dead = true;
  }
}
