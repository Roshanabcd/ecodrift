import { Dimensions } from 'react-native';
import SimplexNoise from 'simplex-noise';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GenerationPattern {
  name: string;
  obstacleDensity: number;
  shardFrequency: number;
  tunnelVariation: number;
  patternType: 'standard' | 'chaotic' | 'spiral' | 'corridor';
}

export class ProceduralGenerator {
  private noise: SimplexNoise;
  private seed: string;
  private time: number = 0;
  private patterns: GenerationPattern[] = [
    { name: 'standard', obstacleDensity: 0.02, shardFrequency: 0.01, tunnelVariation: 0.3, patternType: 'standard' },
    { name: 'chaotic', obstacleDensity: 0.04, shardFrequency: 0.015, tunnelVariation: 0.8, patternType: 'chaotic' },
    { name: 'spiral', obstacleDensity: 0.03, shardFrequency: 0.02, tunnelVariation: 0.5, patternType: 'spiral' },
    { name: 'corridor', obstacleDensity: 0.015, shardFrequency: 0.008, tunnelVariation: 0.1, patternType: 'corridor' },
  ];
  
  constructor(seed?: string) {
    this.seed = seed || Math.random().toString(36).substring(7);
    this.noise = new SimplexNoise(this.seed);
  }
  
  generateObstacle(difficulty: number, pattern: GenerationPattern) {
    const centerX = SCREEN_WIDTH / 2;
    const tunnelWidth = this.getTunnelWidth(difficulty, pattern);
    const maxOffset = tunnelWidth / 2 - 20;
    
    let x: number;
    
    switch (pattern.patternType) {
      case 'spiral':
        x = centerX + Math.sin(this.time * 0.1) * maxOffset * 0.7;
        break;
      case 'chaotic':
        x = centerX + (this.noise.noise2D(this.time * 0.1, 0) * maxOffset * 1.5);
        break;
      case 'corridor':
        x = centerX + (Math.random() - 0.5) * maxOffset * 0.5;
        break;
      default:
        x = centerX + (Math.random() - 0.5) * maxOffset * 2;
    }
    
    // Clamp to tunnel bounds
    x = Math.max(centerX - maxOffset, Math.min(centerX + maxOffset, x));
    
    return {
      x,
      y: SCREEN_HEIGHT + 50,
      size: 10 + Math.random() * 20 * (1 + difficulty * 0.5),
      pattern: Math.random() > 0.7 ? 'moving' : 'static',
      speed: (Math.random() - 0.5) * 2,
    };
  }
  
  generateShard(difficulty: number, pattern: GenerationPattern) {
    const centerX = SCREEN_WIDTH / 2;
    const tunnelWidth = this.getTunnelWidth(difficulty, pattern);
    const maxOffset = tunnelWidth / 2 - 15;
    
    // Shards tend to appear in safer positions
    const safetyBias = 0.3;
    const randomOffset = (Math.random() - 0.5) * maxOffset * 2 * (1 - safetyBias);
    const noiseOffset = this.noise.noise2D(this.time * 0.2, 100) * maxOffset * safetyBias;
    
    return {
      x: centerX + randomOffset + noiseOffset,
      y: SCREEN_HEIGHT + 50,
      value: 50 * (1 + Math.floor(difficulty / 2) * 0.2),
      pulsate: Math.random() > 0.5,
    };
  }
  
  private getTunnelWidth(difficulty: number, pattern: GenerationPattern): number {
    const baseWidth = SCREEN_WIDTH * 0.8;
    const variation = Math.sin(this.time * 0.5) * (baseWidth * pattern.tunnelVariation * 0.2);
    const difficultyNarrowing = baseWidth * 0.3 * Math.min(1, difficulty / 10);
    
    return baseWidth - difficultyNarrowing + variation;
  }
  
  update(deltaTime: number) {
    this.time += deltaTime;
  }
  
  getCurrentPattern(difficulty: number): GenerationPattern {
    const patternIndex = Math.floor(this.time / 30) % this.patterns.length;
    return this.patterns[patternIndex];
  }
  
  getSeed(): string {
    return this.seed;
  }
}