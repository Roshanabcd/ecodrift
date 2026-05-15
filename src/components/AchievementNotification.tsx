import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

const { width } = Dimensions.get('window');

interface AchievementNotificationProps {
  achievement: {
    title: string;
    description: string;
    icon: string;
  };
  onComplete: () => void;
}

export default function AchievementNotification({ 
  achievement, 
  onComplete 
}: AchievementNotificationProps) {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;
  
  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 8,
        }),
        Animated.spring(opacity, {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(2500),
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -100,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => onComplete());
  }, []);
  
  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY }, { scale }],
          opacity,
        },
      ]}
    >
      <Svg height={60} width={60} style={styles.iconContainer}>
        <Circle
          cx="30"
          cy="30"
          r="28"
          fill="none"
          stroke="#FFAA00"
          strokeWidth="2"
          strokeDasharray="6,6"
        />
        <Circle
          cx="30"
          cy="30"
          r="24"
          fill="none"
          stroke="#FF00FF"
          strokeWidth="1"
        />
        <Text style={styles.iconText}>{achievement.icon}</Text>
      </Svg>
      
      <View style={styles.textContainer}>
        <Text style={styles.title}>ACHIEVEMENT UNLOCKED!</Text>
        <Text style={styles.achievementTitle}>{achievement.title}</Text>
        <Text style={styles.description}>{achievement.description}</Text>
      </View>
      
      <View style={styles.sparkleContainer}>
        {[...Array(3)].map((_, i) => (
          <Animated.View
            key={i}
            style={[
              styles.sparkle,
              {
                left: 20 + i * 20,
                opacity: opacity.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0, 1, 0],
                }),
              },
            ]}
          >
            <Text style={styles.sparkleText}>✨</Text>
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#FFAA00',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1000,
    shadowColor: '#FFAA00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  iconContainer: {
    marginRight: 15,
  },
  iconText: {
    position: 'absolute',
    top: 15,
    left: 15,
    fontSize: 30,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#FFAA00',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  achievementTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  description: {
    color: '#888',
    fontSize: 12,
  },
  sparkleContainer: {
    position: 'absolute',
    top: -10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  sparkle: {
    position: 'absolute',
  },
  sparkleText: {
    fontSize: 20,
  },
});