import { useState, useCallback, useRef, useEffect } from 'react';
import { Alert } from 'react-native';

interface GameStats {
  highScore: number;
  totalPlayTime: number;
  totalShards: number;
  gamesPlayed: number;
  longestMultiplier: number;
}

export function useGameState() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'paused' | 'gameover'>('menu');
  const [stats, setStats] = useState<GameStats>({
    highScore: 0,
    totalPlayTime: 0,
    totalShards: 0,
    gamesPlayed: 0,
    longestMultiplier: 1,
  });
  const [currentScore, setCurrentScore] = useState(0);
  const [currentMultiplier, setCurrentMultiplier] = useState(1);
  const [currentShards, setCurrentShards] = useState(0);
  const [difficulty, setDifficulty] = useState(1);
  const [currentSeed, setCurrentSeed] = useState('default');
  
  const gameStartTime = useRef<number>(0);
  
  const startGame = useCallback(() => {
    setGameState('playing');
    setCurrentScore(0);
    setCurrentMultiplier(1);
    setCurrentShards(0);
    setDifficulty(1);
    setCurrentSeed(Math.random().toString(36).substring(7));
    gameStartTime.current = Date.now();
  }, []);
  
  const pauseGame = useCallback(() => {
    setGameState(prev => prev === 'playing' ? 'paused' : 'playing');
  }, []);
  
  const endGame = useCallback(() => {
    setGameState('gameover');
    
    // Update stats
    const playTime = (Date.now() - gameStartTime.current) / 1000;
    const newStats = {
      ...stats,
      highScore: Math.max(stats.highScore, currentScore),
      totalPlayTime: stats.totalPlayTime + playTime,
      totalShards: stats.totalShards + currentShards,
      gamesPlayed: stats.gamesPlayed + 1,
      longestMultiplier: Math.max(stats.longestMultiplier, currentMultiplier),
    };
    
    setStats(newStats);
  }, [currentScore, currentShards, currentMultiplier, stats]);
  
  const updateScore = useCallback((points: number) => {
    setCurrentScore(prev => prev + points * currentMultiplier);
  }, [currentMultiplier]);
  
  const addShard = useCallback(() => {
    setCurrentShards(prev => prev + 1);
    setCurrentMultiplier(prev => Math.min(5, prev + 0.1));
    updateScore(50);
  }, [updateScore]);
  
  const updateDifficulty = useCallback((timeAlive: number) => {
    setDifficulty(1 + timeAlive / 60);
  }, []);
  
  return {
    gameState,
    stats,
    currentScore,
    currentMultiplier,
    currentShards,
    difficulty,
    currentSeed,
    startGame,
    pauseGame,
    endGame,
    addShard,
    updateScore,
    updateDifficulty,
  };
}