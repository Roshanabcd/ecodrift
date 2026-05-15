import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, StatusBar, SafeAreaView, Text, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Import with error handling
let GameEngine: any;
let MenuScreen: any;
let SettingsScreen: any;
let LeaderboardScreen: any;
let AchievementNotification: any;
let Tutorial: any;
let useGameState: any;
let AchievementSystem: any;
let AudioManager: any;

// Dynamic imports with error handling
try {
  GameEngine = require('./src/GameEngine').default;
  MenuScreen = require('./src/screens/MenuScreen').default;
  SettingsScreen = require('./src/screens/SettingsScreen').default;
  LeaderboardScreen = require('./src/components/LeaderboardScreen').default;
  AchievementNotification = require('./src/components/AchievementNotification').default;
  Tutorial = require('./src/components/Tutorial').default;
  useGameState = require('./src/hooks/useGameState').useGameState;
  AchievementSystem = require('./src/systems/AchievementSystem').AchievementSystem;
  AudioManager = require('./src/systems/AudioManager').AudioManager;
} catch (error) {
  console.warn('Some modules failed to load:', error);
}

type GameState = 'MENU' | 'PLAYING' | 'SETTINGS' | 'LEADERBOARD' | 'TUTORIAL' | 'LOADING';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<GameState>('LOADING');
  const [showAchievement, setShowAchievement] = useState<any>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [modulesLoaded, setModulesLoaded] = useState(false);
  
  const gameState = useGameState ? useGameState() : null;
  const achievementSystem = useRef<any>(null);
  const audioManager = useRef<any>(null);
  
  useEffect(() => {
    // Check if all modules loaded
    if (GameEngine && MenuScreen && useGameState) {
      setModulesLoaded(true);
      setCurrentScreen('MENU');
      
      // Initialize systems
      if (AchievementSystem) {
        achievementSystem.current = AchievementSystem.getInstance();
        achievementSystem.current.loadProgress();
      }
      
      if (AudioManager) {
        audioManager.current = AudioManager.getInstance();
        audioManager.current.initialize();
      }
      
      // Check if first launch
      checkFirstLaunch();
    }
  }, []);
  
  const checkFirstLaunch = async () => {
    // In production, use AsyncStorage
    const isFirstLaunch = true; // Placeholder
    if (isFirstLaunch) {
      setShowTutorial(true);
      setCurrentScreen('TUTORIAL');
    }
  };
  
  const handleGameOver = (score: number) => {
    if (gameState) {
      gameState.endGame();
    }
    
    // Update achievements
    if (achievementSystem.current && gameState) {
      achievementSystem.current.updateProgress('survive_1min', Math.floor(gameState.currentScore / 60));
    }
  };
  
  const renderScreen = () => {
    if (!modulesLoaded) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#00FFFF" />
          <Text style={styles.loadingText}>Loading Echo Drift...</Text>
        </View>
      );
    }
    
    switch (currentScreen) {
      case 'PLAYING':
        return (
          <GameEngine 
            onGameOver={handleGameOver}
            onPause={() => setCurrentScreen('MENU')}
            difficulty={gameState?.difficulty || 1}
            seed={gameState?.currentSeed || 'default'}
          />
        );
        
      case 'SETTINGS':
        return (
          <SettingsScreen onClose={() => setCurrentScreen('MENU')} />
        );
        
      case 'LEADERBOARD':
        return (
          <LeaderboardScreen onClose={() => setCurrentScreen('MENU')} />
        );
        
      case 'TUTORIAL':
        return (
          <Tutorial 
            visible={true}
            onClose={() => {
              setShowTutorial(false);
              setCurrentScreen('MENU');
            }}
            onStartGame={() => {
              setShowTutorial(false);
              setCurrentScreen('PLAYING');
              if (gameState) {
                gameState.startGame();
              }
            }}
          />
        );
        
      default:
        return (
          <MenuScreen
            onPlay={() => {
              setCurrentScreen('PLAYING');
              if (gameState) {
                gameState.startGame();
              }
            }}
            onSettings={() => setCurrentScreen('SETTINGS')}
            onLeaderboard={() => setCurrentScreen('LEADERBOARD')}
            stats={gameState?.stats || { highScore: 0, totalPlayTime: 0, totalShards: 0, gamesPlayed: 0, longestMultiplier: 1 }}
          />
        );
    }
  };
  
  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.container}>
        <StatusBar hidden />
        {renderScreen()}
        
        {/* Achievement Notification */}
        {showAchievement && AchievementNotification && (
          <AchievementNotification
            achievement={showAchievement}
            onComplete={() => setShowAchievement(null)}
          />
        )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#00FFFF',
    fontSize: 18,
    marginTop: 20,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
});