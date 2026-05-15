import { Dimensions } from 'react-native';
import Obstacle from '../entities/Obstacle';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function generateObstacles(screenHeight: number, tunnelWidth: number) {
  const centerX = SCREEN_WIDTH / 2;
  const maxOffset = tunnelWidth / 2 - 15;
  return new Obstacle(
    centerX + (Math.random() - 0.5) * maxOffset * 2,
    screenHeight + 50,
    10 + Math.random() * 20,
    Math.random() > 0.5 ? 'circle' : 'square'
  );
}

export function generateShard(screenHeight: number, tunnelWidth: number) {
  const centerX = SCREEN_WIDTH / 2;
  const maxOffset = tunnelWidth / 2 - 10;
  return {
    x: centerX + (Math.random() - 0.5) * maxOffset * 2,
    y: screenHeight + 50,
    collected: false,
  };
}