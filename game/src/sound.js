// Tiny procedural sounds from the Web Audio API — no audio files, nothing
// to load. A knock for the hatchet, a pop for a pickup, a soft munch, a
// crackle by the fire, a low growl when a hound lunges. The context only
// starts after the player's first key or click, as browsers require.

export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
  }

  unlock(touched) {
    if (!touched || this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  tone(freq, seconds, type = 'sine', volume = 1, slideTo = null) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + seconds);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  noise(seconds, volume = 1, low = 400, high = 2400) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = (low + high) / 2;
    filter.Q.value = 0.7;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }

  chop() { this.noise(0.09, 0.9, 300, 1200); this.tone(140, 0.08, 'triangle', 0.5, 70); }
  chip() { this.noise(0.07, 0.7, 900, 3200); }
  pick() { this.tone(660, 0.09, 'sine', 0.55, 990); }
  pickup() { this.tone(520, 0.07, 'sine', 0.5, 780); this.tone(780, 0.1, 'sine', 0.4, 1040); }
  eat() { this.noise(0.12, 0.5, 200, 700); this.tone(180, 0.12, 'sine', 0.35, 120); }
  build() { this.noise(0.16, 0.8, 250, 900); this.tone(220, 0.14, 'triangle', 0.5, 160); }
  hurt() { this.tone(160, 0.18, 'sawtooth', 0.5, 60); }
  growl() { this.tone(72, 0.5, 'sawtooth', 0.4, 48); this.noise(0.4, 0.25, 120, 500); }
  swing() { this.noise(0.08, 0.35, 1200, 4200); }
  crackle() { this.noise(0.05, 0.16, 1400, 5200); }
  dawn() { this.tone(523, 0.3, 'sine', 0.3); this.tone(659, 0.35, 'sine', 0.3); this.tone(784, 0.5, 'sine', 0.3); }
}
