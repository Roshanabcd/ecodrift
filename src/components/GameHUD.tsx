import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

interface GameHUDProps {
  score: number;
  multiplier: number;
  time: number;
  shardsCollected: number;
  multiplierProgress: number;
}

export default function GameHUD({ 
  score, 
  multiplier, 
  time, 
  shardsCollected,
  multiplierProgress 
}: GameHUDProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Score Card */}
      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>SCORE</Text>
        <Text style={styles.scoreValue}>{Math.floor(score)}</Text>
      </View>
      
      {/* Multiplier Ring */}
      <View style={styles.multiplierContainer}>
        <Svg width={80} height={80} viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FF00FF" />
              <Stop offset="100%" stopColor="#00FFFF" />
            </LinearGradient>
          </Defs>
          
          {/* Background ring */}
          <Circle
            cx="50"
            cy="50"
            r="40"
            stroke="#333"
            strokeWidth="8"
            fill="none"
          />
          
          {/* Progress ring */}
          <Circle
            cx="50"
            cy="50"
            r="40"
            stroke="url(#grad)"
            strokeWidth="8"
            fill="none"
            strokeDasharray={251.2}
            strokeDashoffset={251.2 * (1 - multiplierProgress)}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </Svg>
        
        <View style={styles.multiplierTextContainer}>
          <Text style={styles.multiplierValue}>x{multiplier.toFixed(1)}</Text>
        </View>
      </View>
      
      {/* Stats Column */}
      <View style={styles.statsColumn}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>TIME</Text>
          <Text style={styles.statValue}>{formatTime(time)}</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>SHARDS</Text>
          <Text style={styles.statValue}>{shardsCollected}</Text>
        </View>
      </View>
      
      {/* Danger Indicator (appears near obstacles) */}
      <Animated.View style={[styles.dangerIndicator, { opacity: 0 }]}>
        <View style={styles.dangerPulse} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 100,
  },
  scoreCard: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 15,
    padding: 12,
    borderWidth: 1,
    borderColor: '#00FFFF',
    minWidth: 100,
  },
  scoreLabel: {
    color: '#00FFFF',
    fontSize: 12,
    opacity: 0.8,
  },
  scoreValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  multiplierContainer: {
    position: 'relative',
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  multiplierTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  multiplierValue: {
    color: '#FF00FF',
    fontSize: 20,
    fontWeight: 'bold',
    textShadowColor: '#FF00FF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  statsColumn: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 15,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FFAA00',
    alignItems: 'flex-end',
  },
  statItem: {
    alignItems: 'flex-end',
    marginVertical: 2,
  },
  statLabel: {
    color: '#FFAA00',
    fontSize: 10,
    opacity: 0.8,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dangerIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  dangerPulse: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FF00FF',
    opacity: 0.2,
  },
});