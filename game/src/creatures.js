// The Gloamhounds: shadow wolves with ember eyes that wake at dusk and
// hunt through the night. They fear firelight — a hound will circle at the
// edge of a campfire's glow and only lunge when its prey steps out of the
// light, or when no fire burns at all. At dawn they melt back into the mist.

import { FIRE, HOUND, PLAYER, WORLD } from './config.js';
import { groundY } from './world.js';

export class Hounds {
  constructor() {
    this.pack = [];
    this.spawnT = 0;
  }

  reset() {
    this.pack = [];
    this.spawnT = 0;
  }

  /** How many hounds the night wants, growing with the day count. */
  wanted(cycle) {
    if (!cycle.isNight()) return 0;
    return Math.min(2 + cycle.day, 6);
  }

  update(dt, world, player, cycle, particles, fx) {
    const want = this.wanted(cycle);
    this.spawnT -= dt;
    if (this.pack.length < want && this.spawnT <= 0 && !player.dead) {
      this.spawnT = 2.6;
      const side = Math.random() < 0.5 ? -1 : 1;
      const x = Math.max(50, Math.min(WORLD.width - 50, player.x + side * (760 + Math.random() * 260)));
      this.pack.push({
        x,
        y: groundY(x),
        health: HOUND.health,
        facing: side * -1,
        state: 'stalk',
        biteT: 0,
        lungeT: 0,
        hurtT: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const kept = [];
    for (const hound of this.pack) {
      // Dawn takes them, wherever they are.
      if (!cycle.isNight() && cycle.nightness() < 0.25) continue;
      hound.y = groundY(hound.x);
      hound.phase += dt * 6;
      if (hound.hurtT > 0) hound.hurtT -= dt;
      if (hound.biteT > 0) hound.biteT -= dt;

      const toPlayer = player.x - hound.x;
      const dist = Math.abs(toPlayer);
      hound.facing = toPlayer >= 0 ? 1 : -1;
      const fireDist = world.distanceToFirelight(hound.x, hound.y - 20);
      const playerLit = world.distanceToFirelight(player.x, player.y - 30) < FIRE.lightRadius;
      const barred = fireDist < FIRE.lightRadius - 12; // inside the ring: stop

      // The hatchet connects mid-swing.
      if (player.swingT > PLAYER.swingSeconds * 0.35 && dist < PLAYER.swingArc && Math.sign(toPlayer) === player.facing) {
        if (!hound.hitThisSwing) {
          hound.hitThisSwing = true;
          hound.health -= PLAYER.swingDamage;
          hound.hurtT = 0.22;
          hound.x -= player.facing * 16;
          particles.burst(hound.x, hound.y - 26, '#3a3f52', 10, 170);
          particles.floater(hound.x, hound.y - 74, 'Hit!', '#cfd8ff');
          fx.houndHit = true;
          if (hound.health <= 0) {
            particles.burst(hound.x, hound.y - 22, '#23283d', 26, 230);
            particles.floater(hound.x, hound.y - 84, 'Gloamhound down', '#9fb4ff');
            player.kills += 1;
            fx.houndDown = true;
            continue;
          }
        }
      }
      if (player.swingT <= 0) hound.hitThisSwing = false;

      if (player.dead) {
        hound.state = 'watch';
      } else if (barred && playerLit) {
        // Circle the light, snapping, never crossing.
        hound.state = 'circle';
        const orbit = Math.sign(hound.x - player.x) || 1;
        const targetX = player.x + orbit * (FIRE.lightRadius + 26);
        const step = Math.sign(targetX - hound.x);
        if (Math.abs(targetX - hound.x) > 8) hound.x += step * HOUND.speed * 0.55 * dt;
      } else if (dist > HOUND.keepDistance + 8) {
        hound.state = hound.lungeT > 0 ? 'lunge' : 'stalk';
        const speed = hound.state === 'lunge' ? HOUND.lungeSpeed : HOUND.speed;
        hound.x += Math.sign(toPlayer) * speed * dt;
        if (hound.lungeT > 0) hound.lungeT -= dt;
        else if (dist < 300 && Math.random() < dt * 0.5) {
          hound.lungeT = 0.55;
          fx.growl = true;
        }
      } else {
        hound.state = 'bite';
        if (hound.biteT <= 0) {
          hound.biteT = HOUND.biteSeconds;
          player.bite(HOUND.biteDamage, particles);
          fx.hurt = true;
        }
      }
      hound.x = Math.max(30, Math.min(WORLD.width - 30, hound.x));
      kept.push(hound);
    }
    this.pack = kept;
  }
}
