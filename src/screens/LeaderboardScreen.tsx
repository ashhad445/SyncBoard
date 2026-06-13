import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';

export default function LeaderboardScreen() {
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('users')
      .orderBy('qcPoints', 'desc')
      .onSnapshot(
        querySnapshot => {
          if (querySnapshot) {
            const usersData: any[] = [];
            let index = 0;
            querySnapshot.forEach(documentSnapshot => {
              usersData.push({
                id: documentSnapshot.id,
                rank: index + 1,
                name: documentSnapshot.data().name || 'Unknown',
                points: documentSnapshot.data().qcPoints || 0,
              });
              index++;
            });
            setLeaderboardData(usersData);
          }
          setLoading(false);
        },
        error => {
          console.error("Error fetching leaderboard data:", error);
          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  const renderItem = ({ item }: { item: any }) => {
    return (
      <View style={[styles.card, item.rank === 1 && styles.firstPlaceCard]}>
        <View style={styles.rankContainer}>
          <Text style={[styles.rankText, item.rank === 1 && styles.firstPlaceText]}>
            #{item.rank}
          </Text>
        </View>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(item.name || 'U').charAt(0).toUpperCase()}</Text>
        </View>

        <View style={styles.infoContainer}>
          <Text style={[styles.nameText, item.rank === 1 && styles.firstPlaceText]}>
            {item.name}
          </Text>
        </View>

        <View style={styles.pointsContainer}>
          <Text style={[styles.pointsText, item.rank === 1 && styles.firstPlaceText]}>
            {item.points}
          </Text>
          <Text style={styles.pointsLabel}>pts</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leaderboard</Text>
        <Text style={styles.headerSubtitle}>Top performers based on Quality Control points</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#3182CE" style={styles.loadingIndicator} />
      ) : (
        <FlatList
          data={leaderboardData}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No leaderboard data found.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  header: {
    padding: 24,
    backgroundColor: '#3182CE',
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#EBF8FF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  firstPlaceCard: {
    backgroundColor: '#FEFCBF',
    borderColor: '#D69E2E',
    borderWidth: 1,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#718096',
  },
  firstPlaceText: {
    color: '#B7791F',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A5568',
  },
  infoContainer: {
    flex: 1,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
  },
  pointsContainer: {
    alignItems: 'flex-end',
  },
  pointsText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#3182CE',
  },
  pointsLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
  },
  loadingIndicator: {
    marginTop: 40,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#718096',
  },
});
