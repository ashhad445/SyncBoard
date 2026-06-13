import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import QCScreen from '../screens/QCScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import TaskDetailsScreen from '../screens/TaskDetailsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTitleStyle: { fontWeight: 'bold', color: '#1A202C' },
        tabBarActiveTintColor: '#3182CE',
        tabBarInactiveTintColor: '#A0AEC0',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          elevation: 5,
          paddingBottom: 5,
          height: 60,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Board') {
            iconName = '📋';
          } else if (route.name === 'Attendance') {
            iconName = '🕒';
          } else if (route.name === 'QCHub') {
            iconName = '🔍';
          } else if (route.name === 'Leaderboard') {
            iconName = '🏆';
          }

          return <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.5 }}>{iconName}</Text>;
        },
      })}
    >
      <Tab.Screen 
        name="Board" 
        component={HomeScreen} 
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen 
        name="Attendance" 
        component={AttendanceScreen} 
        options={{ tabBarLabel: 'Attendance' }}
      />
      <Tab.Screen 
        name="QCHub" 
        component={QCScreen} 
        options={{ title: 'QC Hub', tabBarLabel: 'QC' }}
      />
      <Tab.Screen 
        name="Leaderboard" 
        component={LeaderboardScreen} 
        options={{ tabBarLabel: 'Leaderboard' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen 
          name="TaskDetails" 
          component={TaskDetailsScreen} 
          options={{ presentation: 'modal' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
