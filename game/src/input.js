// Keyboard and mouse state for the game. Everything the page hears is
// gathered here into plain fields the update step reads: held keys, the
// mouse position in canvas coordinates, and one-frame "pressed" edges so a
// tap is never read twice.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseDown = false;
    this.clicked = false; // true for the single frame of a fresh click
    this.touched = false; // becomes true on the first gesture (unlocks sound)

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const key = event.key.toLowerCase();
      this.keys.add(key);
      this.pressed.add(key);
      this.touched = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouseDown = false;
    });
    canvas.addEventListener('mousemove', (event) => {
      const point = this.toCanvas(event);
      this.mouseX = point.x;
      this.mouseY = point.y;
    });
    canvas.addEventListener('mousedown', (event) => {
      const point = this.toCanvas(event);
      this.mouseX = point.x;
      this.mouseY = point.y;
      this.mouseDown = true;
      this.clicked = true;
      this.touched = true;
      event.preventDefault();
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
  }

  /** Page coordinates to the fixed 1280x800 stage coordinates. */
  toCanvas(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  down(...names) {
    return names.some((name) => this.keys.has(name));
  }

  tapped(...names) {
    return names.some((name) => this.pressed.has(name));
  }

  /** Call once at the end of each frame: the one-frame edges reset. */
  endFrame() {
    this.pressed.clear();
    this.clicked = false;
  }
}
