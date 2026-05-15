import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Circle, Line, G } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export default function MenuBackground() {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const rotationAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
    
    Animated.loop(
      Animated.timing(rotationAnim, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    ).start();
  }, []);
  
  const pulse = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });
  
  const rotate = rotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  
  const generateGridLines = () => {
    const lines = [];
    const spacing = 40;
    
    for (let i = 0; i < width; i += spacing) {
      lines.push(
        <Line
          key={`v-${i}`}
          x1={i}
          y1={0}
          x2={i}
          y2={height}
          stroke="#00FFFF"
          strokeWidth={0.5}
          opacity={0.1}
        />
      );
    }
    
    for (let i = 0; i < height; i += spacing) {
      lines.push(
        <Line
          key={`h-${i}`}
          x1={0}
          y1={i}
          x2={width}
          y2={i}
          stroke="#FF00FF"
          strokeWidth={0.5}
          opacity={0.1}
        />
      );
    }
    
    return lines;
  };
  
  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        {/* Grid background */}
        <G opacity={0.3}>
          {generateGridLines()}
        </G>
        
        {/* Pulsing orbs */}
        <Animated.View style={[styles.orb, { opacity: pulse }]}>
          <Circle
            cx={width * 0.3}
            cy={height * 0.3}
            r={50}
            fill="none"
            stroke="#00FFFF"
            strokeWidth={1}
            strokeDasharray="5,5"
          />
        </Animated.View>
        
        <Animated.View style={[styles.orb, { opacity: pulse, transform: [{ rotate }] }]}>
          <Circle
            cx={width * 0.7}
            cy={height * 0.7}
            r={80}
            fill="none"
            stroke="#FF00FF"
            strokeWidth={1}
            strokeDasharray="10,10"
          />
        </Animated.View>
        
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <Circle
            key={i}
            cx={Math.random() * width}
            cy={Math.random() * height}
            r={Math.random() * 3}
            fill={Math.random() > 0.5 ? '#00FFFF' : '#FF00FF'}
            opacity={0.2 + Math.random() * 0.3}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  orb: {
    position: 'absolute',
  },
});