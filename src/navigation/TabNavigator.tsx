import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/main/HomeScreen';
import { CalendarScreen } from '../screens/main/CalendarScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { Colors } from '../constants/colors';
import { TaskFormModal } from '../components/TaskFormModal';
import { useTasks } from '../context/TaskContext';

export type MainTabParamList = {
  HomeTab: undefined;
  CalendarTab: undefined;
  ProfileTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export const TabNavigator: React.FC = () => {
  const { addTask } = useTasks();
  const [isFormVisible, setIsFormVisible] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: '#A6ADC4',
        }}
      >
        {/* Home / Tasks Feed */}
        <Tab.Screen
          name="HomeTab"
          component={HomeScreen}
          options={{
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'list' : 'list-outline'}
                size={26}
                color={color}
              />
            ),
          }}
        />

        {/* Calendar Schedule */}
        <Tab.Screen
          name="CalendarTab"
          component={CalendarScreen}
          options={{
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'calendar' : 'calendar-outline'}
                size={24}
                color={color}
              />
            ),
          }}
        />

        {/* Profile / Stats */}
        <Tab.Screen
          name="ProfileTab"
          component={ProfileScreen}
          options={{
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={24}
                color={color}
              />
            ),
          }}
        />
      </Tab.Navigator>

      {/* Floating Center Plus/Pencil Button matching UI screenshot */}
      <View style={styles.fabWrapper} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.fabButton}
          activeOpacity={0.85}
          onPress={() => setIsFormVisible(true)}
        >
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Global Task Creation Modal */}
      <TaskFormModal
        visible={isFormVisible}
        onClose={() => setIsFormVisible(false)}
        onSubmit={async (taskData) => {
          await addTask(taskData);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 20,
    right: 20,
    height: 64,
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    borderTopWidth: 0,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#EEF0F8',
  },
  fabWrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 52 : 44,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
});
