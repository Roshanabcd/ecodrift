import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Circle, Line } from 'react-native-svg';
import { AudioManager } from '../systems/AudioManager';

const { width } = Dimensions.get('window');

interface SettingsProps {
  onClose: () => void;
}

export default function SettingsScreen({ onClose }: SettingsProps) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [colorScheme, setColorScheme] = useState<'neon' | 'cyber' | 'mono'>('neon');
  
  const audioManager = AudioManager.getInstance();
  
  useEffect(() => {
    loadSettings();
  }, []);
  
  const loadSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem('echoDrift_settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        setSoundEnabled(parsed.soundEnabled ?? true);
        setMusicEnabled(parsed.musicEnabled ?? true);
        setHapticsEnabled(parsed.hapticsEnabled ?? true);
        setColorScheme(parsed.colorScheme ?? 'neon');
      }
    } catch (error) {
      console.warn('Failed to load settings', error);
    }
  };
  
  const saveSettings = async (key: string, value: any) => {
    try {
      const current = await AsyncStorage.getItem('echoDrift_settings');
      const settings = current ? JSON.parse(current) : {};
      settings[key] = value;
      await AsyncStorage.setItem('echoDrift_settings', JSON.stringify(settings));
    } catch (error) {
      console.warn('Failed to save settings', error);
    }
  };
  
  const toggleSound = (value: boolean) => {
    setSoundEnabled(value);
    saveSettings('soundEnabled', value);
    audioManager.setMuted(!value);
  };
  
  const toggleMusic = (value: boolean) => {
    setMusicEnabled(value);
    saveSettings('musicEnabled', value);
    // Handle music mute separately if needed
  };
  
  const getColorScheme = () => {
    switch (colorScheme) {
      case 'neon':
        return { primary: '#00FFFF', secondary: '#FF00FF', accent: '#FFAA00' };
      case 'cyber':
        return { primary: '#00FF00', secondary: '#FF0000', accent: '#FFFF00' };
      case 'mono':
        return { primary: '#FFFFFF', secondary: '#888888', accent: '#CCCCCC' };
    }
  };
  
  const colors = getColorScheme();
  
  return (
    <View style={styles.container}>
      {/* Background pattern */}
      <Svg width={width} height={200} style={styles.header}>
        {[...Array(5)].map((_, i) => (
          <Line
            key={i}
            x1={0}
            y1={40 + i * 30}
            x2={width}
            y2={40 + i * 30}
            stroke={colors.primary}
            strokeWidth={1}
            opacity={0.2}
            strokeDasharray="10,10"
          />
        ))}
      </Svg>
      
      <Text style={[styles.title, { color: colors.primary }]}>SETTINGS</Text>
      
      <ScrollView style={styles.content}>
        <View style={[styles.section, { borderColor: colors.primary }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>AUDIO</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Sound Effects</Text>
            <Switch
              value={soundEnabled}
              onValueChange={toggleSound}
              trackColor={{ false: '#333', true: colors.secondary }}
              thumbColor={soundEnabled ? colors.primary : '#666'}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Background Music</Text>
            <Switch
              value={musicEnabled}
              onValueChange={toggleMusic}
              trackColor={{ false: '#333', true: colors.secondary }}
              thumbColor={musicEnabled ? colors.primary : '#666'}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Haptic Feedback</Text>
            <Switch
              value={hapticsEnabled}
              onValueChange={setHapticsEnabled}
              trackColor={{ false: '#333', true: colors.secondary }}
              thumbColor={hapticsEnabled ? colors.primary : '#666'}
            />
          </View>
        </View>
        
        <View style={[styles.section, { borderColor: colors.primary }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>VISUALS</Text>
          
          <Text style={styles.settingLabel}>Color Scheme</Text>
          <View style={styles.colorOptions}>
            <TouchableOpacity
              style={[
                styles.colorOption,
                colorScheme === 'neon' && styles.selectedOption,
                { borderColor: colors.primary }
              ]}
              onPress={() => setColorScheme('neon')}
            >
              <View style={[styles.colorPreview, { backgroundColor: '#00FFFF' }]} />
              <View style={[styles.colorPreview, { backgroundColor: '#FF00FF' }]} />
              <View style={[styles.colorPreview, { backgroundColor: '#FFAA00' }]} />
              <Text style={styles.colorLabel}>Neon</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.colorOption,
                colorScheme === 'cyber' && styles.selectedOption,
                { borderColor: colors.primary }
              ]}
              onPress={() => setColorScheme('cyber')}
            >
              <View style={[styles.colorPreview, { backgroundColor: '#00FF00' }]} />
              <View style={[styles.colorPreview, { backgroundColor: '#FF0000' }]} />
              <View style={[styles.colorPreview, { backgroundColor: '#FFFF00' }]} />
              <Text style={styles.colorLabel}>Cyber</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.colorOption,
                colorScheme === 'mono' && styles.selectedOption,
                { borderColor: colors.primary }
              ]}
              onPress={() => setColorScheme('mono')}
            >
              <View style={[styles.colorPreview, { backgroundColor: '#FFFFFF' }]} />
              <View style={[styles.colorPreview, { backgroundColor: '#888888' }]} />
              <View style={[styles.colorPreview, { backgroundColor: '#CCCCCC' }]} />
              <Text style={styles.colorLabel}>Mono</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={[styles.section, { borderColor: colors.primary }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>STATISTICS</Text>
          
          <TouchableOpacity
            style={[styles.resetButton, { borderColor: colors.secondary }]}
            onPress={async () => {
              // Reset stats
            }}
          >
            <Text style={[styles.resetText, { color: colors.secondary }]}>
              RESET STATISTICS
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      
      <TouchableOpacity
        style={[styles.closeButton, { borderColor: colors.primary }]}
        onPress={onClose}
      >
        <Text style={[styles.closeText, { color: colors.primary }]}>CLOSE</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    position: 'absolute',
    top: 0,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 50,
    marginBottom: 30,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    borderWidth: 1,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  settingLabel: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  colorOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  colorOption: {
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderRadius: 10,
    width: 100,
  },
  selectedOption: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
  },
  colorPreview: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    marginVertical: 2,
  },
  colorLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 5,
  },
  resetButton: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  resetText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  closeButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    borderWidth: 2,
    borderRadius: 25,
    padding: 15,
    alignItems: 'center',
    backgroundColor: '#000',
  },
  closeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});