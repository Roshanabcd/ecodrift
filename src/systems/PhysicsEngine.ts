interface Vector2D {
  x: number;
  y: number;
}

interface Echo {
  id: string;
  position: Vector2D;
  age: number;
  maxAge: number;
  repulsionForce: number;
}

export class PhysicsEngine {
  private static readonly MAX_REPULSION_FORCE = 8;
  private static readonly REPULSION_FALLOFF = 2.5;
  private static readonly DAMPING_FACTOR = 0.92;
  
  static calculateRepulsion(playerPos: Vector2D, echos: Echo[]): Vector2D {
    let totalForce = { x: 0, y: 0 };
    
    for (const echo of echos) {
      const dx = playerPos.x - echo.position.x;
      const dy = playerPos.y - echo.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 0) {
        // Inverse square falloff with age factor
        const ageFactor = 1 - (echo.age / echo.maxAge);
        const forceMagnitude = (echo.repulsionForce / Math.pow(distance, this.REPULSION_FALLOFF)) * ageFactor;
        const normalizedForce = Math.min(forceMagnitude, this.MAX_REPULSION_FORCE);
        
        totalForce.x += (dx / distance) * normalizedForce;
        totalForce.y += (dy / distance) * normalizedForce;
      }
    }
    
    return totalForce;
  }
  
  static applyDamping(velocity: Vector2D): Vector2D {
    return {
      x: velocity.x * this.DAMPING_FACTOR,
      y: velocity.y * this.DAMPING_FACTOR,
    };
  }
  
  static checkTunnelBounds(position: Vector2D, tunnelWidth: number): Vector2D {
    const centerX = Dimensions.get('window').width / 2;
    const halfTunnel = tunnelWidth / 2;
    
    return {
      x: Math.max(centerX - halfTunnel, Math.min(centerX + halfTunnel, position.x)),
      y: position.y,
    };
  }
}