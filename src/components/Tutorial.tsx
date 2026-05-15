import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, Polygon, Line } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

interface TutorialProps {
  visible: boolean;
  onClose: () => void;
  onStartGame: () => void;
}

export default function Tutorial({ visible, onClose, onStartGame }: TutorialProps) {
  const [step, setStep] = React.useState(0);

  const steps = [
    {
      title: "DRIFT FORWARD",
      description: "Your ship moves forward automatically. Survive as long as you can.",
      svg: (
        <Polygon
          points={`${width/2-10},${height/3-10} ${width/2-20},${height/3+10} ${width/2},${height/3+10}`}
          fill="#00FFFF"
        />
      ),
    },
    {
      title: "CREATE ECHOS",
      description: "Tap anywhere to leave a fading magenta Echo of your ship.",
      svg: (
        <>
          <Polygon
            points={`${width/2-10},${height/3-10} ${width/2-20},${height/3+10} ${width/2},${height/3+10}`}
            fill="#00FFFF"
          />
          <Polygon
            points={`${width/2+30},${height/3-10} ${width/2+20},${height/3+10} ${width/2+40},${height/3+10}`}
            fill="#FF00FF"
            opacity={0.5}
          />
        </>
      ),
    },
    {
      title: "USE REPULSION",
      description: "Your ship is repelled by its Echos. Use them to dodge obstacles!",
      svg: (
        <>
          <Polygon
            points={`${width/2-10},${height/3-10} ${width/2-20},${height/3+10} ${width/2},${height/3+10}`}
            fill="#00FFFF"
          />
          <Polygon
            points={`${width/2-60},${height/3-10} ${width/2-70},${height/3+10} ${width/2-50},${height/3+10}`}
            fill="#FF00FF"
            opacity={0.5}
          />
          <Line
            x1={width/2-15}
            y1={height/3}
            x2={width/2-45}
            y2={height/3}
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeDasharray="5,5"
          />
        </>
      ),
    },
    {
      title: "COLLECT SHARDS",
      description: "Gather glowing Memory Shards to increase your score multiplier!",
      svg: (
        <>
          <Polygon
            points={`${width/2-10},${height/3-10} ${width/2-20},${height/3+10} ${width/2},${height/3+10}`}
            fill="#00FFFF"
          />
          <Circle
            cx={width/2+40}
            cy={height/3}
            r={8}
            fill="#FFAA00"
          />
        </>
      ),
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalContainer}>
        <View style={styles.tutorialBox}>
          <Svg width={width * 0.8} height={height * 0.3}>
            {steps[step].svg}
          </Svg>
          
          <Text style={styles.title}>{steps[step].title}</Text>
          <Text style={styles.description}>{steps[step].description}</Text>
          
          <View style={styles.stepIndicator}>
            {steps.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === step && styles.activeDot,
                ]}
              />
            ))}
          </View>
          
          <View style={styles.buttonContainer}>
            {step < steps.length - 1 ? (
              <TouchableOpacity
                style={styles.button}
                onPress={() => setStep(step + 1)}
              >
                <Text style={styles.buttonText}>NEXT</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.startButton]}
                onPress={onStartGame}
              >
                <Text style={styles.buttonText}>START DRIFTING</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              style={[styles.button, styles.skipButton]}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>SKIP</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tutorialBox: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: width * 0.9,
    borderWidth: 2,
    borderColor: '#00FFFF',
  },
  title: {
    color: '#00FFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 20,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  description: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  stepIndicator: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#333',
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: '#FF00FF',
    shadowColor: '#FF00FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#00FFFF',
    minWidth: 100,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#FF00FF',
    borderColor: '#FF00FF',
  },
  skipButton: {
    borderColor: '#666',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});