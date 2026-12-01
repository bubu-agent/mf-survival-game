// EMBERWILD — entry point. Wires the valley, the wanderer, the hounds and
// the clock into one game loop: title screen, play, and the mist taking
// Wren. With ?shot=<scene> it instead stages one screenshot scene from
// shots.js and renders a single still frame of the real game.

import { TIME, VIEW, WORLD } from './config.js';
import { DayCycle } from './daycycle.js';
import { Hounds } from './creatures.js';
import { Input } from './input.js';
import { Particles } from './particles.js';
import { Player } from './player.js';
import { drawGameOver, drawHud, drawPrompt, drawTitle } from './hud.js';
import { renderWorld } from './render.js';
import { stageShot } from './shots.js';
import { Sound } from './sound.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;

const game = {
  world: new World(seed),
  player: new Player(),
  hounds: new Hounds(),
  cycle: new DayCycle(TIME.startHour),
  particles: new Particles(),
  camX: 0,
  t: 0,
};
const input = new Input(canvas);
const sound = new Sound();
let screen = 'title'; // 'title' | 'play' | 'over'
let overT = 0;
let wasNight = false;
let crackleT = 0;

function clampCamera() {
  const look = game.player.facing * 60;
  const target = game.player.x + look - VIEW.width / 2;
  game.camX = Math.max(0, Math.min(WORLD.width - VIEW.width, target));
}

function announce(text) {
  if (status) status.textContent = text;
}

function playFx(fx) {
  if (fx.chopped === 'tree') sound.chop();
  else if (fx.chopped === 'rock') sound.chip();
  else if (fx.chopped === 'bush') sound.pick();
  if (fx.gathered) sound.pickup();
  if (fx.ate) sound.eat();
  if (fx.built) sound.build();
  if (fx.swung) sound.swing();
  if (fx.hurt) sound.hurt();
  if (fx.growl) sound.growl();
  if (fx.houndHit) sound.chip();
}

function restart() {
  game.world = new World(seed);
  game.player.reset();
  game.hounds.reset();
  game.cycle = new DayCycle(TIME.startHour);
  game.particles = new Particles();
  screen = 'play';
  overT = 0;
  announce('A new morning. Gather by day, build a fire before dark.');
}

function update(dt) {
  game.t += dt;
  sound.unlock(input.touched);

  if (screen === 'title') {
    // The valley idles behind the title: a slow pan, morning light.
    game.cycle.hour = TIME.startHour + Math.sin(game.t * 0.05) * 0.4;
    game.camX = WORLD.width / 2 - VIEW.width / 2 + Math.sin(game.t * 0.07) * 260;
    game.particles.update(dt);
    if (input.clicked || input.tapped('enter')) {
      screen = 'play';
      announce('Emberwild. Gather by day, build a fire before dark.');
    }
    input.endFrame();
    return;
  }

  if (screen === 'over') {
    overT += dt;
    game.particles.update(dt);
    if (overT > 0.6 && input.tapped('r')) restart();
    input.endFrame();
    return;
  }

  // Play.
  const prevDay = game.cycle.day;
  game.cycle.update(dt);
  if (game.cycle.day !== prevDay) announce(`Day ${game.cycle.day}. The valley wakes.`);
  const night = game.cycle.isNight();
  if (night && !wasNight) announce('Night falls. The Gloamhounds are hunting.');
  if (!night && wasNight) sound.dawn();
  wasNight = night;

  const fx = {};
  const pfx = game.player.update(dt, input, game.world, game.particles, game.cycle);
  Object.assign(fx, pfx);
  game.hounds.update(dt, game.world, game.player, game.cycle, game.particles, fx);
  playFx(fx);

  // Campfire embers and the odd crackle.
  for (const fire of game.world.litFires()) {
    if (Math.random() < dt * 9) game.particles.ember(fire.x, fire.y - 14);
  }
  crackleT -= dt;
  if (game.player.nearFire && crackleT <= 0) {
    crackleT = 0.4 + Math.random() * 0.9;
    sound.crackle();
  }

  game.particles.update(dt);
  clampCamera();

  if (game.player.dead && screen === 'play') {
    screen = 'over';
    overT = 0;
    announce(`The mist takes Wren after ${game.cycle.day - 1} days. Press R to wander again.`);
  }
  input.endFrame();
}

function render() {
  renderWorld(ctx, game);
  if (screen === 'title') {
    drawTitle(ctx, game.t);
  } else {
    drawPrompt(ctx, game);
    drawHud(ctx, game);
    if (screen === 'over') drawGameOver(ctx, game);
  }
}

// Screenshot staging: one still frame of the real game, then a flag the
// capture tool waits for.
const shot = params.get('shot');
if (shot) {
  stageShot(shot, game);
  screen = 'play'; // a staged scene is a moment of play: HUD on, no title
  clampCamera();
  game.t = 2.35;
  render();
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

window.__emberwild = game;
