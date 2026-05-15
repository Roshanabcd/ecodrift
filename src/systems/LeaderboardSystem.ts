import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  shardsCollected: number;
  timeAlive: number;
  maxMultiplier: number;
  date: string;
  seed: string;
  deviceId: string;
}

interface DailyChallenge {
  id: string;
  seed: string;
  date: string;
  description: string;
  modifier: 'none' | 'inverse' | 'chaos' | 'stealth';
  entries: LeaderboardEntry[];
}

export class LeaderboardSystem {
  private static instance: LeaderboardSystem;
  private dailyChallenges: Map<string, DailyChallenge> = new Map();
  private globalLeaderboard: LeaderboardEntry[] = [];
  private deviceId: string = '';
  
  static getInstance(): LeaderboardSystem {
    if (!LeaderboardSystem.instance) {
      LeaderboardSystem.instance = new LeaderboardSystem();
    }
    return LeaderboardSystem.instance;
  }
  
  async initialize() {
    await this.loadDeviceId();
    await this.loadLeaderboards();
    await this.generateDailyChallenge();
  }
  
  private async loadDeviceId() {
    try {
      let id = await AsyncStorage.getItem('echoDrift_deviceId');
      if (!id) {
        id = `DEVICE_${Date.now()}_${Math.random().toString(36).substring(7)}`;
        await AsyncStorage.setItem('echoDrift_deviceId', id);
      }
      this.deviceId = id;
    } catch (error) {
      console.warn('Failed to load device ID', error);
    }
  }
  
  private async loadLeaderboards() {
    try {
      const global = await AsyncStorage.getItem('echoDrift_globalLeaderboard');
      if (global) {
        this.globalLeaderboard = JSON.parse(global);
      }
      
      const challenges = await AsyncStorage.getItem('echoDrift_dailyChallenges');
      if (challenges) {
        const parsed = JSON.parse(challenges);
        this.dailyChallenges = new Map(Object.entries(parsed));
      }
    } catch (error) {
      console.warn('Failed to load leaderboards', error);
    }
  }
  
  private async saveLeaderboards() {
    try {
      await AsyncStorage.setItem('echoDrift_globalLeaderboard', JSON.stringify(this.globalLeaderboard));
      
      const challengesObj = Object.fromEntries(this.dailyChallenges);
      await AsyncStorage.setItem('echoDrift_dailyChallenges', JSON.stringify(challengesObj));
    } catch (error) {
      console.warn('Failed to save leaderboards', error);
    }
  }
  
  private async generateDailyChallenge() {
    const today = new Date().toDateString();
    const existing = this.dailyChallenges.get(today);
    
    if (!existing) {
      const modifiers = ['none', 'inverse', 'chaos', 'stealth'] as const;
      const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
      
      // Generate seed based on date for consistency
      const seed = `CHALLENGE_${today.replace(/\s/g, '_')}`;
      
      const challenge: DailyChallenge = {
        id: today,
        seed,
        date: today,
        description: this.getChallengeDescription(modifier),
        modifier,
        entries: [],
      };
      
      this.dailyChallenges.set(today, challenge);
      
      // Clean up old challenges (keep last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      for (const [date] of this.dailyChallenges) {
        if (new Date(date) < sevenDaysAgo) {
          this.dailyChallenges.delete(date);
        }
      }
      
      await this.saveLeaderboards();
    }
  }
  
  private getChallengeDescription(modifier: string): string {
    switch (modifier) {
      case 'inverse':
        return "Echoes attract instead of repel. Adapt your strategy!";
      case 'chaos':
        return "Obstacles move unpredictably. Trust your instincts!";
      case 'stealth':
        return "Obstacles are invisible until revealed by Echoes.";
      default:
        return "Standard drift. Test your skills!";
    }
  }
  
  async submitScore(entry: Omit<LeaderboardEntry, 'id' | 'deviceId' | 'date'>) {
    const newEntry: LeaderboardEntry = {
      ...entry,
      id: `${Date.now()}_${Math.random().toString(36)}`,
      deviceId: this.deviceId,
      date: new Date().toISOString(),
    };
    
    // Add to global leaderboard
    this.globalLeaderboard.push(newEntry);
    this.globalLeaderboard.sort((a, b) => b.score - a.score);
    this.globalLeaderboard = this.globalLeaderboard.slice(0, 100); // Keep top 100
    
    // Add to daily challenge if it matches today's seed
    const today = new Date().toDateString();
    const challenge = this.dailyChallenges.get(today);
    if (challenge && challenge.seed === entry.seed) {
      challenge.entries.push(newEntry);
      challenge.entries.sort((a, b) => b.score - a.score);
      challenge.entries = challenge.entries.slice(0, 50); // Keep top 50
      this.dailyChallenges.set(today, challenge);
    }
    
    await this.saveLeaderboards();
    return this.getRank(newEntry.score);
  }
  
  getRank(score: number): { global: number; daily: number | null } {
    const globalRank = this.globalLeaderboard.findIndex(e => e.score <= score) + 1;
    
    const today = new Date().toDateString();
    const challenge = this.dailyChallenges.get(today);
    const dailyRank = challenge 
      ? challenge.entries.findIndex(e => e.score <= score) + 1
      : null;
    
    return {
      global: globalRank || this.globalLeaderboard.length + 1,
      daily: dailyRank && dailyRank > 0 ? dailyRank : null,
    };
  }
  
  getGlobalLeaderboard(): LeaderboardEntry[] {
    return this.globalLeaderboard;
  }
  
  getDailyChallenge(): DailyChallenge | null {
    const today = new Date().toDateString();
    return this.dailyChallenges.get(today) || null;
  }
  
  async shareScore(entry: LeaderboardEntry) {
    try {
      const message = `I just scored ${entry.score} in Echo Drift! 🌌\n` +
                     `Shards: ${entry.shardsCollected} | Max Multiplier: ${entry.maxMultiplier}x\n` +
                     `Time: ${Math.floor(entry.timeAlive)}s\n\n` +
                     `Can you beat my score? #EchoDrift`;
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(message);
      }
    } catch (error) {
      console.warn('Failed to share score', error);
    }
  }
  
  async exportReplay(entry: LeaderboardEntry, events: any[]) {
    try {
      const replayData = {
        entry,
        events,
        version: '1.0',
        timestamp: Date.now(),
      };
      
      const filename = `echo_drift_replay_${Date.now()}.json`;
      const filepath = FileSystem.documentDirectory + filename;
      
      await FileSystem.writeAsStringAsync(filepath, JSON.stringify(replayData));
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filepath);
      }
    } catch (error) {
      console.warn('Failed to export replay', error);
    }
  }
}