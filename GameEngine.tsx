import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import Svg, { Circle, Polygon, Line } from 'react-native-svg';
import { TapGestureHandler, State } from 'react-native-gesture-handler';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GameEngineProps {
  onGameOver: (score: number) => void;
  onPause: () => void;
  difficulty: number;
  seed: string;
}

export default function GameEngine({ onGameOver, onPause, difficulty, seed }: GameEngineProps) {
  const [playerPos, setPlayerPos] = useState({ x: SCREEN_WIDTH / 2, y: SCREEN_HEIGHT / 2 });
  const [score, setScore] = useState(0);
  const [gameTime, setGameTime] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setGameTime(t => t + 0.1);
      setScore(s => s + 10);
    }, 100);
    
    return () => clearInterval(interval);
  }, []);
  
  const handleTap = (event: any) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      // Echo creation logic will go here
      console.log('Echo created');
    }
  };
  
  const getTrianglePoints = (x: number, y: number) => {
    const size = 20;
    const tip = { x, y: y - size };
    const left = { x: x - size / 2, y: y + size / 2 };
    const right = { x: x + size / 2, y: y + size / 2 };
    return `${tip.x},${tip.y} ${left.x},${left.y} ${right.x},${right.y}`;
  };
  
  return (
    <TapGestureHandler onHandlerStateChange={handleTap}>
      <View style={styles.container}>
        <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
          {/* Tunnel walls */}
          <Line
            x1={SCREEN_WIDTH / 2 - 150}
            y1={0}
            x2={SCREEN_WIDTH / 2 - 150}
            y2={SCREEN_HEIGHT}
            stroke="#00FFFF"
            strokeWidth={2}
            strokeDasharray="10,10"
          />
          <Line
            x1={SCREEN_WIDTH / 2 + 150}
            y1={0}
            x2={SCREEN_WIDTH / 2 + 150}
            y2={SCREEN_HEIGHT}
            stroke="#00FFFF"
            strokeWidth={2}
            strokeDasharray="10,10"
          />
          
          {/* Player ship */}
          <Polygon
            points={getTrianglePoints(playerPos.x, playerPos.y)}
            fill="#00FFFF"
          />
        </Svg>
        
        <View style={styles.uiOverlay}>
          <Text style={styles.scoreText}>Score: {Math.floor(score)}</Text>
          <Text style={styles.difficultyText}>Difficulty: {difficulty.toFixed(1)}x</Text>
          <Text style={styles.seedText}>Seed: {seed}</Text>
        </View>
      </View>
    </TapGestureHandler>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  uiOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
  },
  scoreText: {
    color: '#00FFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  difficultyText: {
    color: '#FF00FF',
    fontSize: 16,
    marginTop: 5,
  },
  seedText: {
    color: '#FFAA00',
    fontSize: 12,
    marginTop: 5,
  },
});