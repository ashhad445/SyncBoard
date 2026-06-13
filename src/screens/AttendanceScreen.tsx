import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';

export default function AttendanceScreen() {
  const [logs, setLogs] = useState<any[]>([]);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [activeLogId, setActiveLogId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Since we don't have Auth yet, hardcode a user ID
  const USER_ID = 'test-user-1';

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('attendance_logs')
      .where('userId', '==', USER_ID)
      // Removed .orderBy('date', 'desc') to avoid needing a composite index in Firestore
      .onSnapshot(
        querySnapshot => {
          if (querySnapshot) {
            const logsData: any[] = [];
            let currentlyClockedIn = false;
            let currentLogId = null;

            querySnapshot.forEach(documentSnapshot => {
              const data = documentSnapshot.data();
              logsData.push({
                id: documentSnapshot.id,
                ...data,
              });
            });

            // Sort locally (descending by timestamp)
            logsData.sort((a, b) => {
              const timeA = a.clockInTimestamp ? a.clockInTimestamp.toMillis() : Date.now();
              const timeB = b.clockInTimestamp ? b.clockInTimestamp.toMillis() : Date.now();
              return timeB - timeA;
            });

            // Check the most recent log (which is now at index 0 after sorting)
            if (logsData.length > 0 && !logsData[0].clockOut) {
              currentlyClockedIn = true;
              currentLogId = logsData[0].id;
            }

            setLogs(logsData);
            setIsClockedIn(currentlyClockedIn);
            setActiveLogId(currentLogId);
          }
          setLoading(false);
        },
        error => {
          console.error("Error fetching attendance logs:", error);
          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  const toggleStatus = async () => {
    if (actionLoading) return;
    setActionLoading(true);

    try {
      const now = new Date();
      const dateString = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

      if (isClockedIn && activeLogId) {
        // Clock Out
        await firestore().collection('attendance_logs').doc(activeLogId).update({
          clockOut: timeString,
          clockOutTimestamp: firestore.FieldValue.serverTimestamp(),
          status: 'Present'
        });
      } else {
        // Clock In
        await firestore().collection('attendance_logs').add({
          userId: USER_ID,
          date: dateString,
          clockIn: timeString,
          clockInTimestamp: firestore.FieldValue.serverTimestamp(),
          clockOut: null,
          status: 'In Progress'
        });
      }
    } catch (error) {
      console.error("Error updating attendance:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const renderLog = ({ item }: { item: any }) => (
    <View style={styles.logCard}>
      <View style={styles.logHeader}>
        <Text style={styles.logDate}>{item.date}</Text>
        <Text style={[
          styles.logStatus,
          item.status === 'Absent' && styles.logStatusAbsent,
          item.status === 'In Progress' && styles.logStatusInProgress
        ]}>
          {item.status}
        </Text>
      </View>
      <View style={styles.logDetails}>
        <View style={styles.timeBlock}>
          <Text style={styles.timeLabel}>Clock In</Text>
          <Text style={styles.timeValue}>{item.clockIn}</Text>
        </View>
        <View style={styles.timeBlock}>
          <Text style={styles.timeLabel}>Clock Out</Text>
          <Text style={styles.timeValue}>{item.clockOut || '--:--'}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.greeting}>Good Morning, Mohammad</Text>
        <Text style={styles.dateText}>Today is {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>

        <TouchableOpacity
          style={[styles.clockButton, isClockedIn ? styles.clockOutButton : styles.clockInButton, actionLoading && styles.clockButtonDisabled]}
          onPress={toggleStatus}
          disabled={actionLoading}
        >
          {actionLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.clockButtonText}>
              {isClockedIn ? 'Clock Out' : 'Clock In'}
            </Text>
          )}
        </TouchableOpacity>
        <Text style={styles.statusText}>
          Current Status: {isClockedIn ? 'Clocked In' : 'Not Clocked In'}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Attendance History</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#3182CE" style={styles.loadingIndicator} />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id}
          renderItem={renderLog}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No attendance logs found.</Text>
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
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 24,
  },
  clockButton: {
    width: 200,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  clockInButton: {
    backgroundColor: '#38A169',
  },
  clockOutButton: {
    backgroundColor: '#E53E3E',
  },
  clockButtonDisabled: {
    opacity: 0.7,
  },
  clockButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusText: {
    fontSize: 14,
    color: '#4A5568',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  listContent: {
    paddingBottom: 20,
  },
  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
    paddingBottom: 12,
  },
  logDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A202C',
  },
  logStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#38A169',
    backgroundColor: '#C6F6D5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  logStatusAbsent: {
    color: '#E53E3E',
    backgroundColor: '#FED7D7',
  },
  logStatusInProgress: {
    color: '#D69E2E',
    backgroundColor: '#FEFCBF',
  },
  logDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeBlock: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3748',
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
