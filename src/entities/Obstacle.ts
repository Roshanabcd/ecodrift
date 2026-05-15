export default class Obstacle {
  x: number;
  y: number;
  size: number;
  type: 'circle' | 'square';

  constructor(x: number, y: number, size: number, type: 'circle' | 'square') {
    this.x = x;
    this.y = y;
    this.size = size;
    this.type = type;
  }

  // optional helper for rendering bounds
  getBounds() {
    return {
      left: this.x - this.size,
      right: this.x + this.size,
      top: this.y - this.size,
      bottom: this.y + this.size,
    };
  }
}
