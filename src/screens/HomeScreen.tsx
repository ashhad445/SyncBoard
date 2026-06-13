import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';

const COLUMNS = ['To Do', 'In Progress', 'In Review', 'Done'];

export default function HomeScreen({ navigation }: any) {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('tasks')
      .onSnapshot(
        querySnapshot => {
          const tasksData: any[] = [];
          if (querySnapshot) {
            querySnapshot.forEach(documentSnapshot => {
              tasksData.push({
                id: documentSnapshot.id,
                ...documentSnapshot.data(),
              });
            });
          }
          setTasks(tasksData);
          setLoading(false);
        },
        error => {
          console.error("Error fetching tasks:", error);
          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  const renderTaskCard = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('TaskDetails', { id: item.id, task: item })}
    >
      <Text style={styles.cardTitle}>{item.title}</Text>
      <View style={styles.cardFooter}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(item.assignee || 'U').charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.assigneeText}>{item.assignee || 'Unassigned'}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#3182CE" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.board}>
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter((t) => t.status === column);
          return (
            <View key={column} style={styles.column}>
              <View style={styles.columnHeader}>
                <Text style={styles.columnTitle}>{column}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{columnTasks.length}</Text>
                </View>
              </View>
              <FlatList
                data={columnTasks}
                keyExtractor={(item) => item.id}
                renderItem={renderTaskCard}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                scrollEnabled={false} // Prevent inner scrolling issues while dragging
              />
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('TaskDetails', { id: 'new' })}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  board: {
    padding: 16,
  },
  column: {
    width: 280,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    marginRight: 16,
    padding: 12,
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3748',
  },
  badge: {
    backgroundColor: '#CBD5E0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4A5568',
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A202C',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3182CE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  assigneeText: {
    fontSize: 12,
    color: '#718096',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3182CE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '300',
  },
  draxCardContainer: {
    margin: 0,
    padding: 0,
  },
  receiving: {
    borderColor: '#3182CE',
    borderWidth: 2,
  },
  dragging: {
    opacity: 0.2,
  },
  hoverDragging: {
    borderColor: '#3182CE',
    borderWidth: 2,
  },
});
