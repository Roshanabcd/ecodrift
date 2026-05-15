import Obstacle from '../entities/Obstacle';

// alias for typing
interface ObstacleType extends Obstacle {}
interface Player { x: number; y: number; size: number; }
interface Shard { x: number; y: number; }

export default function checkCollision(
  player: Player,
  obstacles: ObstacleType[],
  shards: Shard[]
): { collision: boolean; shardCollected: boolean[] } {
  // obstacle collisions
  for (const obs of obstacles) {
    const dx = player.x - obs.x;
    const dy = player.y - obs.y;
    if (Math.hypot(dx, dy) < player.size / 2 + obs.size) {
      return { collision: true, shardCollected: new Array(shards.length).fill(false) };
    }
  }
  // shards
  const shardCollected = shards.map(shard => {
    const dx = player.x - shard.x;
    const dy = player.y - shard.y;
    return Math.hypot(dx, dy) < player.size;
  });
  return { collision: false, shardCollected };
}