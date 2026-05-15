import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Svg, { Circle, Line, G } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

interface MenuScreenProps {
  onPlay: () => void;
  onSettings: () => void;
  onLeaderboard: () => void;
  stats: {
    highScore: number;
    totalPlayTime: number;
    totalShards: number;
    gamesPlayed: number;
    longestMultiplier: number;
  };
}

export default function MenuScreen({ onPlay, onSettings, onLeaderboard, stats }: MenuScreenProps) {
  return (
    <View style={styles.container}>
      {/* Animated background */}
      <Svg width={width} height={height} style={styles.background}>
        {/* Grid pattern */}
        {[...Array(10)].map((_, i) => (
          <Line
            key={`v-${i}`}
            x1={i * (width / 10)}
            y1={0}
            x2={i * (width / 10)}
            y2={height}
            stroke="#00FFFF"
            strokeWidth={0.5}
            opacity={0.1}
          />
        ))}
        {[...Array(20)].map((_, i) => (
          <Line
            key={`h-${i}`}
            x1={0}
            y1={i * (height / 20)}
            x2={width}
            y2={i * (height / 20)}
            stroke="#FF00FF"
            strokeWidth={0.5}
            opacity={0.1}
          />
        ))}
        
        {/* Floating particles */}
        {[...Array(15)].map((_, i) => (
          <Circle
            key={`p-${i}`}
            cx={Math.random() * width}
            cy={Math.random() * height}
            r={2 + Math.random() * 3}
            fill={Math.random() > 0.5 ? '#00FFFF' : '#FF00FF'}
            opacity={0.2 + Math.random() * 0.3}
          />
        ))}
      </Svg>
      
      <View style={styles.content}>
        <Text style={styles.title}>ECHO DRIFT</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>HIGH SCORE</Text>
            <Text style={styles.statValue}>{stats.highScore}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>SHARDS</Text>
            <Text style={styles.statValue}>{stats.totalShards}</Text>
          </View>
        </View>
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={onPlay}>
            <Text style={styles.buttonText}>START DRIFT</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={onLeaderboard}>
            <Text style={styles.buttonText}>LEADERBOARD</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={onSettings}>
            <Text style={styles.buttonText}>SETTINGS</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  background: {
    position: 'absolute',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00FFFF',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    marginBottom: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 40,
  },
  statBox: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderWidth: 1,
    borderColor: '#FF00FF',
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 10,
    minWidth: 120,
    alignItems: 'center',
  },
  statLabel: {
    color: '#FF00FF',
    fontSize: 12,
    marginBottom: 5,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  button: {
    backgroundColor: '#FF00FF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    marginVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF00FF',
    shadowColor: '#FF00FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderColor: '#00FFFF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});