import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import Svg, { Circle, Polygon, Line, G } from 'react-native-svg';
import { TapGestureHandler, State } from 'react-native-gesture-handler';
import { GameLoop } from 'expo-game-engine';

import Player from './entities/Player';
import Obstacle from './entities/Obstacle';
import { generateObstacles, generateShard } from './utils/ProceduralGeneration';
import checkCollision from './systems/CollisionDetection';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const TUNNEL_WIDTH = SCREEN_WIDTH * 0.8;
const PLAYER_SIZE = 20;

interface GameEngineProps {
  onGameOver: (score: number) => void;
}

export default function GameEngine({ onGameOver }: GameEngineProps) {
  const [gameTime, setGameTime] = useState(0);
  const [score, setScore] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [lastShardTime, setLastShardTime] = useState(0);
  
  const playerRef = useRef(new Player(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2));
  const obstaclesRef = useRef<Obstacle[]>([]);
  const shardsRef = useRef<any[]>([]);
  const echosRef = useRef<any[]>([]);
  const gameSpeedRef = useRef(2);
  const screenShakeRef = useRef({ x: 0, y: 0, intensity: 0 });

  const handleTap = (event: any) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      const player = playerRef.current;
      echosRef.current.push({
        id: Date.now(),
        x: player.x,
        y: player.y,
        age: 0,
        maxAge: 1.5, // seconds
      });
      
      // Play echo sound (implement with Expo Audio)
    }
  };

  const updateGame = () => {
    const player = playerRef.current;
    const deltaTime = 1/60; // Assume 60fps
    
    // Update game time
    setGameTime(prev => prev + deltaTime);
    
    // Update game speed
    gameSpeedRef.current = 2 + (gameTime * 0.02);
    
    // Apply repulsion from echos
    echosRef.current = echosRef.current.filter(echo => {
      echo.age += deltaTime;
      
      if (echo.age < echo.maxAge) {
        // Calculate repulsion force
        const dx = player.x - echo.x;
        const dy = player.y - echo.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          const fadeFactor = 1 - (echo.age / echo.maxAge);
          const force = (50 / Math.max(distance, 10)) * fadeFactor;
          
          player.vx += (dx / distance) * force;
          player.vy += (dy / distance) * force;
        }
        return true;
      }
      return false;
    });
    
    // Update player position with damping
    player.x += player.vx;
    player.y += player.vy;
    player.vx *= 0.95;
    player.vy *= 0.95;
    
    // Constrain to tunnel
    const tunnelCenter = SCREEN_WIDTH / 2;
    const maxOffset = TUNNEL_WIDTH / 2 - PLAYER_SIZE / 2;
    player.x = Math.max(tunnelCenter - maxOffset, Math.min(tunnelCenter + maxOffset, player.x));
    
    // Generate obstacles
    if (Math.random() < 0.02) {
      obstaclesRef.current.push(generateObstacles(SCREEN_HEIGHT, TUNNEL_WIDTH));
    }
    
    // Generate shards
    if (Math.random() < 0.01 && gameTime - lastShardTime > 3) {
      shardsRef.current.push(generateShard(SCREEN_HEIGHT, TUNNEL_WIDTH));
      setLastShardTime(gameTime);
    }
    
    // Update obstacles
    obstaclesRef.current = obstaclesRef.current
      .map(obs => ({
        ...obs,
        y: obs.y - gameSpeedRef.current,
      }))
      .filter(obs => obs.y > -50);
    
    // Update shards
    shardsRef.current = shardsRef.current
      .map(shard => ({
        ...shard,
        y: shard.y - gameSpeedRef.current,
      }))
      .filter(shard => shard.y > -50);
    
    // Check collisions
    const { collision, shardCollected } = checkCollision(
      player,
      obstaclesRef.current,
      shardsRef.current
    );
    
    if (collision) {
      onGameOver(score);
      return;
    }
    
    if (shardCollected) {
      shardsRef.current = shardsRef.current.filter((_, i) => !shardCollected[i]);
      setScore(prev => prev + 50 * multiplier);
      setMultiplier(prev => Math.min(5, prev + 0.1));
      
      // Screen shake on near miss
      screenShakeRef.current.intensity = 5;
    }
    
    // Update score
    setScore(prev => prev + 10 * multiplier * deltaTime);
    
    // Decay multiplier
    if (gameTime - lastShardTime > 3) {
      setMultiplier(prev => Math.max(1, prev - 0.05 * deltaTime));
    }
    
    // Update screen shake
    if (screenShakeRef.current.intensity > 0) {
      screenShakeRef.current.x = (Math.random() - 0.5) * screenShakeRef.current.intensity;
      screenShakeRef.current.y = (Math.random() - 0.5) * screenShakeRef.current.intensity;
      screenShakeRef.current.intensity *= 0.9;
    }
  };

  return (
    <TapGestureHandler onHandlerStateChange={handleTap}>
      <View style={styles.container}>
        <GameLoop onUpdate={updateGame}>
          <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
            <G transform={`translate(${screenShakeRef.current.x}, ${screenShakeRef.current.y})`}>
              {/* Tunnel walls */}
              <Line
                x1={SCREEN_WIDTH / 2 - TUNNEL_WIDTH / 2}
                y1={0}
                x2={SCREEN_WIDTH / 2 - TUNNEL_WIDTH / 2}
                y2={SCREEN_HEIGHT}
                stroke="#00FFFF"
                strokeWidth={2}
                strokeDasharray="10,10"
              />
              <Line
                x1={SCREEN_WIDTH / 2 + TUNNEL_WIDTH / 2}
                y1={0}
                x2={SCREEN_WIDTH / 2 + TUNNEL_WIDTH / 2}
                y2={SCREEN_HEIGHT}
                stroke="#00FFFF"
                strokeWidth={2}
                strokeDasharray="10,10"
              />
              
              {/* Obstacles */}
              {obstaclesRef.current.map((obs, i) => (
                <Circle
                  key={i}
                  cx={obs.x}
                  cy={obs.y}
                  r={obs.size}
                  fill="none"
                  stroke="#FF00FF"
                  strokeWidth={2}
                />
              ))}
              
              {/* Memory Shards */}
              {shardsRef.current.map((shard, i) => (
                <Circle
                  key={`shard-${i}`}
                  cx={shard.x}
                  cy={shard.y}
                  r={8}
                  fill="#FFAA00"
                  opacity={0.8}
                />
              ))}
              
              {/* Echos */}
              {echosRef.current.map((echo, i) => {
                const opacity = 1 - (echo.age / echo.maxAge);
                return (
                  <Polygon
                    key={`echo-${i}`}
                    points={playerRef.current.getTrianglePoints(echo.x, echo.y)}
                    fill="#FF00FF"
                    opacity={opacity * 0.5}
                  />
                );
              })}
              
              {/* Player ship */}
              <Polygon
                points={playerRef.current.getTrianglePoints()}
                fill="#00FFFF"
              />
            </G>
          </Svg>
          
          {/* UI Overlay */}
          <View style={styles.uiOverlay}>
            <Text style={styles.scoreText}>Score: {Math.floor(score)}</Text>
            <Text style={styles.multiplierText}>x{multiplier.toFixed(1)}</Text>
          </View>
        </GameLoop>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scoreText: {
    color: '#00FFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  multiplierText: {
    color: '#FFAA00',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: '#FFAA00',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
});