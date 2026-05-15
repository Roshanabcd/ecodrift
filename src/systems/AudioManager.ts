import { Audio } from 'expo-av';

interface SoundCache {
  [key: string]: Audio.Sound;
}

export class AudioManager {
  private static instance: AudioManager;
  private sounds: SoundCache = {};
  private backgroundMusic: Audio.Sound | null = null;
  private isMuted = false;
  
  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }
  
  async initialize() {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
    
    // Load sounds (in production, use actual sound files)
    await this.loadSound('echo', require('../assets/sounds/echo.mp3'));
    await this.loadSound('collect', require('../assets/sounds/collect.mp3'));
    await this.loadSound('gameover', require('../assets/sounds/gameover.mp3'));
    await this.loadSound('nearMiss', require('../assets/sounds/nearmiss.mp3'));
  }
  
  private async loadSound(key: string, source: any) {
    try {
      const { sound } = await Audio.Sound.createAsync(source);
      this.sounds[key] = sound;
    } catch (error) {
      console.warn(`Failed to load sound: ${key}`, error);
    }
  }
  
  async playSound(key: string) {
    if (this.isMuted) return;
    
    try {
      const sound = this.sounds[key];
      if (sound) {
        await sound.replayAsync();
      }
    } catch (error) {
      console.warn(`Failed to play sound: ${key}`, error);
    }
  }
  
  async startBackgroundMusic() {
    if (this.isMuted) return;
    
    try {
      // Generate procedural synthwave music
      // For production, use actual music files
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/music/synthwave_loop.mp3'),
        { isLooping: true, volume: 0.5 }
      );
      this.backgroundMusic = sound;
      await sound.playAsync();
    } catch (error) {
      console.warn('Failed to play background music', error);
    }
  }
  
  async stopBackgroundMusic() {
    if (this.backgroundMusic) {
      await this.backgroundMusic.stopAsync();
      await this.backgroundMusic.unloadAsync();
      this.backgroundMusic = null;
    }
  }
  
  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.backgroundMusic) {
      this.backgroundMusic.setIsMutedAsync(muted);
    }
  }
  
  async cleanup() {
    await this.stopBackgroundMusic();
    for (const key in this.sounds) {
      await this.sounds[key].unloadAsync();
    }
  }
}