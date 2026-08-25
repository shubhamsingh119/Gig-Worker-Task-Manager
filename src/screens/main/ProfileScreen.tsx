import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { CustomButton } from '../../components/CustomButton';

export const ProfileScreen: React.FC = () => {
  const { user, signOut, updateUserDisplayName } = useAuth();
  const { stats, tasks } = useTasks();

  const handleSignOut = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out from your account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut();
          } catch (error) {
            console.error('Sign-out action failed', error);
            Alert.alert('Sign out failed', 'Unable to sign out. Please try again.');
          }
        },
      },
    ]);
  };

  const handleEditName = () => {
    Alert.prompt
      ? Alert.prompt(
          'Update Name',
          'Enter your display name:',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Save',
              onPress: async (text?: string) => {
                if (text && text.trim()) {
                  try {
                    await updateUserDisplayName(text.trim());
                  } catch (error) {
                    console.error('Profile update action failed', error);
                    Alert.alert('Update failed', 'Unable to update your profile. Please try again.');
                  }
                }
              },
            },
          ],
          'plain-text',
          user?.displayName || ''
        )
      : Alert.alert('User Profile', `Logged in as ${user?.displayName || user?.email}`);
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>Account & Stats</Text>
          <Text style={styles.headerTitle}>Gig Dashboard</Text>
        </View>

        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'G'}
            </Text>
          </View>

          <View style={styles.userInfo}>
            <View style={styles.userNameRow}>
              <Text style={styles.userName}>{user?.displayName || 'Gig Worker'}</Text>
              <TouchableOpacity onPress={handleEditName} style={styles.editIconBtn}>
                <Ionicons name="pencil-outline" size={16} color={Colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.userEmail}>{user?.email || 'demo.worker@whatbytes.com'}</Text>
            {user?.isGuest && (
              <View style={styles.guestBadge}>
                <Text style={styles.guestBadgeText}>Quick Demo Mode</Text>
              </View>
            )}
          </View>
        </View>

        {/* Productivity & Gig Metrics */}
        <Text style={styles.sectionHeading}>Productivity Overview</Text>
        <View style={styles.statsGrid}>
          {/* Total Tasks */}
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: Colors.primarySoft }]}>
              <Ionicons name="list" size={20} color={Colors.primary} />
            </View>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>

          {/* Completed */}
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: '#E9FAF3' }]}>
              <Ionicons name="checkmark-done" size={20} color={Colors.success} />
            </View>
            <Text style={[styles.statNumber, { color: Colors.success }]}>
              {stats.completed}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          {/* Pending */}
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: '#FFF3E8' }]}>
              <Ionicons name="time" size={20} color={Colors.warning} />
            </View>
            <Text style={[styles.statNumber, { color: Colors.warning }]}>
              {stats.pending}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          {/* High Priority */}
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: '#FFEBEB' }]}>
              <Ionicons name="flame" size={20} color={Colors.priorityHigh} />
            </View>
            <Text style={[styles.statNumber, { color: Colors.priorityHigh }]}>
              {stats.highPriority}
            </Text>
            <Text style={styles.statLabel}>Urgent Tasks</Text>
          </View>
        </View>

        {/* Gig Earnings & Completion Progress */}
        <View style={styles.highlightBanner}>
          <View style={styles.highlightRow}>
            <View>
              <Text style={styles.highlightLabel}>Completion Rate</Text>
              <Text style={styles.highlightValue}>{stats.completionRate}%</Text>
            </View>
            <View style={styles.highlightDivider} />
            <View>
              <Text style={styles.highlightLabel}>Gig Payouts</Text>
              <Text style={[styles.highlightValue, { color: Colors.success }]}>
                ${stats.totalEarnings}
              </Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(stats.completionRate, 100)}%` },
              ]}
            />
          </View>
        </View>

        {/* Account Actions */}
        <Text style={styles.sectionHeading}>Preferences & Actions</Text>
        <View style={styles.actionList}>
          <View style={styles.actionItem}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} />
            <Text style={styles.actionText}>Firebase Authentication</Text>
            <Text style={styles.actionStatusText}>Connected</Text>
          </View>

          <View style={styles.actionItem}>
            <Ionicons name="cloud-done-outline" size={20} color={Colors.success} />
            <Text style={styles.actionText}>Local & Cloud Sync</Text>
            <Text style={styles.actionStatusText}>Active</Text>
          </View>

          <View style={styles.actionItem}>
            <Ionicons name="phone-portrait-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.actionText}>App Version</Text>
            <Text style={styles.actionStatusText}>v1.0.0 (Expo SDK 57)</Text>
          </View>
        </View>

        {/* Logout Button */}
        <CustomButton
          title="Sign Out"
          variant="outline"
          size="lg"
          icon={<Ionicons name="log-out-outline" size={20} color={Colors.error} />}
          style={styles.signOutBtn}
          textStyle={{ color: Colors.error }}
          onPress={handleSignOut}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 24 : 14,
    paddingBottom: 110,
  },
  header: {
    marginBottom: 20,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#EEF0F8',
    marginBottom: 24,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  editIconBtn: {
    padding: 2,
  },
  userEmail: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  guestBadge: {
    backgroundColor: Colors.primarySoft,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 6,
  },
  guestBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
  },
  sectionHeading: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF0F8',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
  },
  highlightBanner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EEF0F8',
    marginBottom: 24,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 14,
  },
  highlightLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  highlightValue: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: '800',
    color: Colors.primary,
    textAlign: 'center',
  },
  highlightDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#E8ECF5',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F0F2F8',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  actionList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#EEF0F8',
    marginBottom: 24,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F4F6FC',
  },
  actionText: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginLeft: 12,
  },
  actionStatusText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
  },
  signOutBtn: {
    borderColor: '#FFD7D7',
    backgroundColor: '#FFF8F8',
  },
});
