// Gobble Dash — input. Keyboard (arrows / WASD / Space) plus mouse
// clicks on menu buttons. Tracks edges (wasPressed) so a single key
// press never fires twice, and exposes click rectangles for menus.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.canvas = canvas;
    this.onKeyDown = (event) => {
      const code = event.code;
      if (
        code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' ||
        code === 'ArrowRight' || code === 'Space'
      ) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(code);
      this.keys.add(code);
    };
    this.onKeyUp = (event) => {
      this.keys.delete(event.code);
    };
    this.onMouseDown = (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * (canvas.width / rect.width);
      const y = (event.clientY - rect.top) * (canvas.height / rect.height);
      this.clicks.push({ x, y });
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  isDown(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  // Buttons call this once per frame with their rectangle.
  clickedIn(rect) {
    for (let i = 0; i < this.clicks.length; i++) {
      const c = this.clicks[i];
      if (c.x >= rect.x && c.x <= rect.x + rect.w && c.y >= rect.y && c.y <= rect.y + rect.h) {
        this.clicks.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  // Throw away edges and clicks at the end of each frame.
  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}
