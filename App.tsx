import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { TaskProvider } from './src/context/TaskContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <TaskProvider>
          <View style={styles.rootWrapper}>
            <View style={styles.responsiveContainer}>
              <StatusBar style="light" />
              <AppNavigator />
            </View>
          </View>
        </TaskProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  rootWrapper: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#EDF0F8' : '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  responsiveContainer: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    height: '100%',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      web: {
        shadowColor: '#0B1536',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 25,
        overflow: 'hidden' as any,
      },
      default: {},
    }),
  },
});
