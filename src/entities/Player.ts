export default class Player {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  size = 20;

  constructor(x: number, y: number) {
    this.x = x; this.y = y;
  }

  getTrianglePoints(x: number = this.x, y: number = this.y): string {
    const tip = { x, y: y - this.size };
    const left = { x: x - this.size / 2, y: y + this.size / 2 };
    const right = { x: x + this.size / 2, y: y + this.size / 2 };
    return `${tip.x},${tip.y} ${left.x},${left.y} ${right.x},${right.y}`;
  }
}