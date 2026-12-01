// The valley's clock: one continuous hour value drives the sun and moon,
// the blended sky palette, and how dark the world falls. Everything that
// needs to know "how night is it" asks here, so the render, the hounds and
// the HUD all agree.

import { SKY_STOPS, TIME } from './config.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(lerp(ca[0], cb[0], t));
  const g = Math.round(lerp(ca[1], cb[1], t));
  const bl = Math.round(lerp(ca[2], cb[2], t));
  return `rgb(${r},${g},${bl})`;
}

export class DayCycle {
  constructor(startHour = TIME.startHour) {
    this.hour = startHour;
    this.day = 1;
  }

  update(dt) {
    this.hour += (dt / TIME.dayLength) * 24;
    while (this.hour >= 24) {
      this.hour -= 24;
      this.day += 1;
    }
  }

  /** The two palette stops the current hour sits between, and the blend. */
  palette() {
    const stops = SKY_STOPS;
    let i = 0;
    while (i < stops.length - 2 && stops[i + 1].hour <= this.hour) i += 1;
    const a = stops[i];
    const b = stops[i + 1];
    const t = Math.min(1, Math.max(0, (this.hour - a.hour) / (b.hour - a.hour || 1)));
    return {
      top: mixHex(a.top, b.top, t),
      mid: mixHex(a.mid, b.mid, t),
      low: mixHex(a.low, b.low, t),
      ground: mixHex(a.ground, b.ground, t),
      dark: lerp(a.dark, b.dark, t),
    };
  }

  /** 0 in full day, 1 in deep night; the hounds wake as this climbs. */
  nightness() {
    if (this.hour >= TIME.nightHour || this.hour < 5) return 1;
    if (this.hour >= TIME.duskHour) return (this.hour - TIME.duskHour) / (TIME.nightHour - TIME.duskHour);
    if (this.hour < TIME.dawnHour) return 1 - (this.hour - 5) / (TIME.dawnHour - 5);
    if (this.hour < TIME.dayHour) return 1 - (this.hour - TIME.dawnHour) / (TIME.dayHour - TIME.dawnHour);
    return 0;
  }

  isNight() {
    return this.nightness() > 0.55;
  }

  /** A short human name for the time of day, for the HUD. */
  phaseName() {
    const h = this.hour;
    if (h < 5) return 'Deep night';
    if (h < TIME.dawnHour) return 'First light';
    if (h < 10.5) return 'Morning';
    if (h < 14.5) return 'Midday';
    if (h < TIME.duskHour) return 'Afternoon';
    if (h < TIME.nightHour) return 'Dusk — build a fire';
    if (h < 23) return 'Night — stay by the fire';
    return 'Deep night';
  }

  /** Position of the sun (by day) or moon (by night) across the sky, 0..1. */
  sunArc() {
    return (this.hour - TIME.dawnHour) / (TIME.nightHour - TIME.dawnHour);
  }

  moonArc() {
    const h = this.hour < 12 ? this.hour + 24 : this.hour;
    return (h - TIME.nightHour) / (24 - TIME.nightHour + TIME.dawnHour);
  }
}
