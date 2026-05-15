import AsyncStorage from '@react-native-async-storage/async-storage';
import { AudioManager } from './AudioManager';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: number;
  progress: number;
  completed: boolean;
  reward?: {
    type: 'color' | 'trail' | 'echo';
    value: string;
  };
}

interface AchievementCategory {
  name: string;
  achievements: Achievement[];
}

export class AchievementSystem {
  private static instance: AchievementSystem;
  private categories: AchievementCategory[] = [];
  private listeners: ((achievement: Achievement) => void)[] = [];
  
  static getInstance(): AchievementSystem {
    if (!AchievementSystem.instance) {
      AchievementSystem.instance = new AchievementSystem();
    }
    return AchievementSystem.instance;
  }
  
  constructor() {
    this.initializeAchievements();
  }
  
  private initializeAchievements() {
    this.categories = [
      {
        name: 'SURVIVAL',
        achievements: [
          {
            id: 'survive_1min',
            title: 'First Steps',
            description: 'Survive for 1 minute',
            icon: '⏱️',
            requirement: 60,
            progress: 0,
            completed: false,
          },
          {
            id: 'survive_5min',
            title: 'Endurance',
            description: 'Survive for 5 minutes',
            icon: '⌛',
            requirement: 300,
            progress: 0,
            completed: false,
          },
          {
            id: 'survive_10min',
            title: 'Drift Master',
            description: 'Survive for 10 minutes',
            icon: '🏆',
            requirement: 600,
            progress: 0,
            completed: false,
            reward: { type: 'color', value: 'gold' },
          },
        ],
      },
      {
        name: 'COLLECTOR',
        achievements: [
          {
            id: 'shards_100',
            title: 'Memory Seeker',
            description: 'Collect 100 Memory Shards',
            icon: '💎',
            requirement: 100,
            progress: 0,
            completed: false,
          },
          {
            id: 'shards_500',
            title: 'Shard Hoarder',
            description: 'Collect 500 Memory Shards',
            icon: '💠',
            requirement: 500,
            progress: 0,
            completed: false,
          },
          {
            id: 'shards_1000',
            title: 'Memory Keeper',
            description: 'Collect 1000 Memory Shards',
            icon: '👑',
            requirement: 1000,
            progress: 0,
            completed: false,
            reward: { type: 'trail', value: 'rainbow' },
          },
        ],
      },
      {
        name: 'ECHO MASTERY',
        achievements: [
          {
            id: 'echo_100',
            title: 'Echo Novice',
            description: 'Create 100 Echoes',
            icon: '🔮',
            requirement: 100,
            progress: 0,
            completed: false,
          },
          {
            id: 'echo_perfect',
            title: 'Perfect Echo',
            description: 'Dodge 10 obstacles in a row using only Echoes',
            icon: '✨',
            requirement: 10,
            progress: 0,
            completed: false,
          },
          {
            id: 'echo_trinity',
            title: 'Trinity',
            description: 'Have 3 active Echoes at once',
            icon: '🔱',
            requirement: 1,
            progress: 0,
            completed: false,
            reward: { type: 'echo', value: 'triple' },
          },
        ],
      },
      {
        name: 'MULTIPLIER',
        achievements: [
          {
            id: 'multiplier_2x',
            title: 'Doubled',
            description: 'Reach 2x multiplier',
            icon: '2️⃣',
            requirement: 2,
            progress: 0,
            completed: false,
          },
          {
            id: 'multiplier_3x',
            title: 'Triple Threat',
            description: 'Reach 3x multiplier',
            icon: '3️⃣',
            requirement: 3,
            progress: 0,
            completed: false,
          },
          {
            id: 'multiplier_5x',
            title: 'Maximum Drift',
            description: 'Reach 5x multiplier',
            icon: '5️⃣',
            requirement: 5,
            progress: 0,
            completed: false,
            reward: { type: 'color', value: 'rainbow' },
          },
        ],
      },
      {
        name: 'CHALLENGES',
        achievements: [
          {
            id: 'daily_first',
            title: 'Daily Drifter',
            description: 'Complete your first daily challenge',
            icon: '📅',
            requirement: 1,
            progress: 0,
            completed: false,
          },
          {
            id: 'daily_7',
            title: 'Week of Drift',
            description: 'Complete 7 daily challenges',
            icon: '📆',
            requirement: 7,
            progress: 0,
            completed: false,
          },
          {
            id: 'daily_30',
            title: 'Monthly Drifter',
            description: 'Complete 30 daily challenges',
            icon: '🗓️',
            requirement: 30,
            progress: 0,
            completed: false,
            reward: { type: 'trail', value: 'cosmic' },
          },
        ],
      },
    ];
  }
  
  async loadProgress() {
    try {
      const saved = await AsyncStorage.getItem('echoDrift_achievements');
      if (saved) {
        const progress = JSON.parse(saved);
        
        for (const category of this.categories) {
          for (const achievement of category.achievements) {
            const saved = progress[achievement.id];
            if (saved) {
              achievement.progress = saved.progress;
              achievement.completed = saved.completed;
            }
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load achievements', error);
    }
  }
  
  async saveProgress() {
    try {
      const progress: any = {};
      
      for (const category of this.categories) {
        for (const achievement of category.achievements) {
          progress[achievement.id] = {
            progress: achievement.progress,
            completed: achievement.completed,
          };
        }
      }
      
      await AsyncStorage.setItem('echoDrift_achievements', JSON.stringify(progress));
    } catch (error) {
      console.warn('Failed to save achievements', error);
    }
  }
  
  updateProgress(achievementId: string, increment: number = 1) {
    for (const category of this.categories) {
      const achievement = category.achievements.find(a => a.id === achievementId);
      if (achievement && !achievement.completed) {
        achievement.progress += increment;
        
        if (achievement.progress >= achievement.requirement) {
          achievement.completed = true;
          achievement.progress = achievement.requirement;
          this.notifyAchievement(achievement);
          
          // Play achievement sound
          AudioManager.getInstance().playSound('achievement');
        }
        
        this.saveProgress();
        break;
      }
    }
  }
  
  private notifyAchievement(achievement: Achievement) {
    for (const listener of this.listeners) {
      listener(achievement);
    }
  }
  
  onAchievement(listener: (achievement: Achievement) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
  
  getCategories(): AchievementCategory[] {
    return this.categories;
  }
  
  getCompletionPercentage(): number {
    let total = 0;
    let completed = 0;
    
    for (const category of this.categories) {
      for (const achievement of category.achievements) {
        total++;
        if (achievement.completed) completed++;
      }
    }
    
    return total > 0 ? (completed / total) * 100 : 0;
  }
  
  getUnlockedRewards(): { type: string; value: string }[] {
    const rewards: { type: string; value: string }[] = [];
    
    for (const category of this.categories) {
      for (const achievement of category.achievements) {
        if (achievement.completed && achievement.reward) {
          rewards.push(achievement.reward);
        }
      }
    }
    
    return rewards;
  }
}