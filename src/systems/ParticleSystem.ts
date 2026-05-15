import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private nextId = 0;
  
  createCollectEffect(x: number, y: number, color: string) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const speed = 2 + Math.random() * 3;
      
      this.particles.push({
        id: this.nextId++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color,
        size: 4 + Math.random() * 4,
      });
    }
  }
  
  createEchoBirthEffect(x: number, y: number) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      
      this.particles.push({
        id: this.nextId++,
        x,
        y,
        vx: Math.cos(angle) * 1.5,
        vy: Math.sin(angle) * 1.5,
        life: 0.8,
        color: '#FF00FF',
        size: 3,
      });
    }
  }
  
  update(deltaTime: number) {
    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= deltaTime * 1.5;
      p.size *= 0.98;
      
      // Screen bounds check
      const margin = 50;
      return p.life > 0 && 
             p.x > -margin && p.x < SCREEN_WIDTH + margin &&
             p.y > -margin && p.y < SCREEN_HEIGHT + margin;
    });
  }
  
  render(Svg: any, G: any, Circle: any) {
    return this.particles.map(p => (
      <Circle
        key={p.id}
        cx={p.x}
        cy={p.y}
        r={p.size * p.life}
        fill={p.color}
        opacity={p.life * 0.8}
      />
    ));
  }
}