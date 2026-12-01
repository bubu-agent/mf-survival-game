// Small flying things that make actions read: wood chips when the hatchet
// lands, leaf puffs, stone sparks, berry glints, fire embers, and the
// floating "+1 Wood" labels that drift up from a gathered node. One pool,
// plain objects, drawn as simple shapes — no images.

const MAX_PARTICLES = 420;

export class Particles {
  constructor() {
    this.items = [];
  }

  spawn(p) {
    if (this.items.length >= MAX_PARTICLES) this.items.shift();
    this.items.push(Object.assign({ age: 0, life: 0.8, vx: 0, vy: 0, gravity: 0, size: 4, color: '#fff', text: null, shape: 'rect' }, p));
  }

  /** A burst of chips/leaves/sparks flying out of a struck node. */
  burst(x, y, color, count = 9, power = 150) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = power * (0.3 + Math.random() * 0.9);
      this.spawn({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        gravity: 420,
        life: 0.45 + Math.random() * 0.4,
        size: 2.5 + Math.random() * 3.5,
        color,
        shape: 'rect',
      });
    }
  }

  /** A rising label such as "+1 Wood". */
  floater(x, y, text, color = '#ffe9a8') {
    this.spawn({ x, y, vy: -46, life: 1.15, size: 17, color, text, shape: 'text' });
  }

  /** One ember curling up out of a campfire. */
  ember(x, y) {
    this.spawn({
      x: x + (Math.random() - 0.5) * 22,
      y,
      vx: (Math.random() - 0.5) * 14,
      vy: -34 - Math.random() * 42,
      life: 0.9 + Math.random() * 0.9,
      size: 1.6 + Math.random() * 2.2,
      color: Math.random() < 0.5 ? '#ffb347' : '#ff7847',
      shape: 'dot',
    });
  }

  update(dt) {
    const kept = [];
    for (const p of this.items) {
      p.age += dt;
      if (p.age >= p.life) continue;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      kept.push(p);
    }
    this.items = kept;
  }

  draw(ctx) {
    for (const p of this.items) {
      const fade = 1 - p.age / p.life;
      ctx.globalAlpha = Math.max(0, fade);
      if (p.shape === 'text') {
        ctx.font = `700 ${p.size}px Verdana, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(20,16,8,0.75)';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      } else if (p.shape === 'dot') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.age * 7 + p.x);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
}
