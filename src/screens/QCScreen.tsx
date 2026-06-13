import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';

export default function QCScreen() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPoints, setSelectedPoints] = useState<{[key: string]: number}>({});
  const [submitting, setSubmitting] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('tasks')
      .where('status', '==', 'In Review')
      .onSnapshot(
        querySnapshot => {
          if (querySnapshot) {
            const tasksData: any[] = [];
            querySnapshot.forEach(documentSnapshot => {
              tasksData.push({
                id: documentSnapshot.id,
                ...documentSnapshot.data(),
              });
            });
            setTasks(tasksData);
          }
          setLoading(false);
        },
        error => {
          console.error("Error fetching QC tasks:", error);
          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  const handleSelectPoint = (taskId: string, point: number) => {
    setSelectedPoints(prev => ({ ...prev, [taskId]: point }));
  };

  const submitReview = async (task: any) => {
    const points = selectedPoints[task.id];
    if (!points) {
      Alert.alert("Error", "Please select a QC score before submitting.");
      return;
    }

    setSubmitting(prev => ({ ...prev, [task.id]: true }));

    try {
      // 1. Update task status and add qcPoints
      await firestore().collection('tasks').doc(task.id).update({
        status: 'Done',
        qcPoints: points
      });

      // 2. Update user score based on assignee name
      const assigneeName = task.assignee;
      if (assigneeName) {
        const usersSnapshot = await firestore()
          .collection('users')
          .where('name', '==', assigneeName)
          .get();

        if (!usersSnapshot.empty) {
          const userDoc = usersSnapshot.docs[0];
          await firestore().collection('users').doc(userDoc.id).update({
            qcPoints: firestore.FieldValue.increment(points)
          });
        } else {
          // If user doesn't exist, create them
          await firestore().collection('users').add({
            name: assigneeName,
            qcPoints: points
          });
        }
      }
    } catch (error) {
      console.error("Error submitting QC review:", error);
      Alert.alert("Error", "Failed to submit review. Please try again.");
    } finally {
      setSubmitting(prev => ({ ...prev, [task.id]: false }));
    }
  };

  const renderQCCard = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.taskTitle}>{item.title}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.assignee}>Submitted by: {item.assignee || 'Unassigned'}</Text>
      
      <View style={styles.actionContainer}>
        <Text style={styles.rateLabel}>Assign QC Points:</Text>
        <View style={styles.pointsRow}>
          {[1, 2, 3, 4, 5].map((point) => {
            const isSelected = selectedPoints[item.id] === point;
            return (
              <TouchableOpacity 
                key={point} 
                style={[styles.pointButton, isSelected && styles.pointButtonSelected]}
                onPress={() => handleSelectPoint(item.id, point)}
              >
                <Text style={[styles.pointButtonText, isSelected && styles.pointButtonTextSelected]}>
                  {point}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity 
          style={[styles.submitButton, submitting[item.id] && styles.submitButtonDisabled]}
          onPress={() => submitReview(item)}
          disabled={submitting[item.id]}
        >
          {submitting[item.id] ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.submitButtonText}>Submit Review</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Tasks Awaiting QC</Text>
      <Text style={styles.headerSubtitle}>Review peer deliverables and assign quality points.</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#3182CE" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={renderQCCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 20, color: '#718096' }}>No tasks awaiting QC.</Text>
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
    padding: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
    marginRight: 12,
  },
  statusBadge: {
    backgroundColor: '#FEFCBF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#D69E2E',
  },
  assignee: {
    fontSize: 14,
    color: '#4A5568',
    marginBottom: 16,
  },
  actionContainer: {
    backgroundColor: '#F7FAFC',
    borderRadius: 8,
    padding: 16,
  },
  rateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 12,
  },
  pointsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pointButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EDF2F7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pointButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A5568',
  },
  submitButton: {
    backgroundColor: '#3182CE',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  pointButtonSelected: {
    backgroundColor: '#3182CE',
    borderColor: '#3182CE',
  },
  pointButtonTextSelected: {
    color: '#FFFFFF',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
});
