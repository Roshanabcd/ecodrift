import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Modal,
  TextInput,
} from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { LeaderboardSystem } from '../systems/LeaderboardSystem';

const { width } = Dimensions.get('window');

interface LeaderboardProps {
  visible: boolean;
  onClose: () => void;
}

export default function LeaderboardScreen({ visible, onClose }: LeaderboardProps) {
  const [activeTab, setActiveTab] = useState<'global' | 'daily'>('global');
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [dailyChallenge, setDailyChallenge] = useState<any>(null);
  const [playerName, setPlayerName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  
  const leaderboardSystem = LeaderboardSystem.getInstance();
  
  useEffect(() => {
    if (visible) {
      loadLeaderboards();
    }
  }, [visible, activeTab]);
  
  const loadLeaderboards = async () => {
    if (activeTab === 'global') {
      const data = leaderboardSystem.getGlobalLeaderboard();
      setLeaderboardData(data);
    } else {
      const challenge = leaderboardSystem.getDailyChallenge();
      setDailyChallenge(challenge);
      setLeaderboardData(challenge?.entries || []);
    }
  };
  
  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'global' && styles.activeTab]}
          onPress={() => setActiveTab('global')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'global' && styles.activeTabText
          ]}>
            GLOBAL
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'daily' && styles.activeTab]}
          onPress={() => setActiveTab('daily')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'daily' && styles.activeTabText
          ]}>
            DAILY
          </Text>
        </TouchableOpacity>
      </View>
      
      {activeTab === 'daily' && dailyChallenge && (
        <View style={styles.challengeInfo}>
          <Text style={styles.challengeTitle}>Today's Challenge</Text>
          <Text style={styles.challengeDesc}>{dailyChallenge.description}</Text>
          <View style={styles.challengeModifier}>
            <Text style={styles.modifierText}>
              Modifier: {dailyChallenge.modifier.toUpperCase()}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
  
  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const isTopThree = index < 3;
    
    return (
      <View style={[
        styles.row,
        isTopThree && styles.topRow,
        index % 2 === 0 && styles.rowAlt,
      ]}>
        <View style={styles.rankContainer}>
          {isTopThree ? (
            <Svg width={30} height={30} viewBox="0 0 30 30">
              <Circle
                cx="15"
                cy="15"
                r="12"
                fill={index === 0 ? '#FFAA00' : index === 1 ? '#C0C0C0' : '#CD7F32'}
              />
              <Text style={styles.rankIcon}>{index + 1}</Text>
            </Svg>
          ) : (
            <Text style={styles.rank}>{index + 1}</Text>
          )}
        </View>
        
        <View style={styles.playerInfo}>
          <Text style={styles.playerName}>
            {item.playerName || 'Anonymous Drifter'}
          </Text>
          <Text style={styles.playerStats}>
            {item.shardsCollected} shards • {item.maxMultiplier}x max
          </Text>
        </View>
        
        <View style={styles.scoreContainer}>
          <Text style={styles.score}>{item.score.toLocaleString()}</Text>
          <Text style={styles.time}>{Math.floor(item.timeAlive)}s</Text>
        </View>
      </View>
    );
  };
  
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalContainer}>
        <View style={styles.content}>
          <Svg width={width - 40} height={2} style={styles.divider}>
            <Line
              x1={0}
              y1={1}
              x2={width - 40}
              y2={1}
              stroke="#00FFFF"
              strokeWidth={1}
              strokeDasharray="5,5"
            />
          </Svg>
          
          <FlatList
            data={leaderboardData}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={renderHeader}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No scores yet</Text>
                <Text style={styles.emptySubtext}>Be the first to make your mark!</Text>
              </View>
            }
            contentContainerStyle={styles.list}
          />
          
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Text style={styles.closeText}>CLOSE</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Name Input Modal */}
      <Modal visible={showNameInput} transparent>
        <View style={styles.nameModal}>
          <View style={styles.nameContent}>
            <Text style={styles.nameTitle}>ENTER YOUR NAME</Text>
            <TextInput
              style={styles.nameInput}
              value={playerName}
              onChangeText={setPlayerName}
              maxLength={20}
              placeholder="Drifter"
              placeholderTextColor="#666"
            />
            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => {
                // Save name
                setShowNameInput(false);
              }}
            >
              <Text style={styles.saveText}>SAVE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: width - 40,
    maxHeight: '80%',
    backgroundColor: '#111',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#00FFFF',
    padding: 20,
  },
  divider: {
    position: 'absolute',
    top: 10,
    left: 20,
  },
  header: {
    marginBottom: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 20,
  },
  activeTab: {
    borderColor: '#FF00FF',
    backgroundColor: 'rgba(255,0,255,0.1)',
  },
  tabText: {
    color: '#666',
    fontSize: 14,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#FF00FF',
  },
  challengeInfo: {
    alignItems: 'center',
    marginBottom: 15,
  },
  challengeTitle: {
    color: '#00FFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  challengeDesc: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 10,
  },
  challengeModifier: {
    backgroundColor: 'rgba(255,170,0,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FFAA00',
  },
  modifierText: {
    color: '#FFAA00',
    fontSize: 12,
    fontWeight: 'bold',
  },
  list: {
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  rowAlt: {
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  topRow: {
    backgroundColor: 'rgba(255,215,0,0.1)',
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rank: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rankIcon: {
    position: 'absolute',
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    top: 8,
    left: 11,
  },
  playerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  playerName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  playerStats: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  score: {
    color: '#00FFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  time: {
    color: '#666',
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    color: '#666',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  emptySubtext: {
    color: '#444',
    fontSize: 14,
  },
  closeButton: {
    marginTop: 20,
    paddingVertical: 15,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  closeText: {
    color: '#00FFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nameModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameContent: {
    width: width * 0.8,
    backgroundColor: '#111',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#00FFFF',
    padding: 30,
    alignItems: 'center',
  },
  nameTitle: {
    color: '#00FFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  nameInput: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    paddingHorizontal: 15,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 20,
  },
  saveButton: {
    backgroundColor: '#FF00FF',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});