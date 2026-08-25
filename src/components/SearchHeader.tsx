import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/colors';
import { getHeaderDateString } from '../utils/dateUtils';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';

interface SearchHeaderProps {
  onOpenFilter: () => void;
  onOpenMenu?: () => void;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  onOpenFilter,
  onOpenMenu,
}) => {
  const { user } = useAuth();
  const { filters, setSearchQuery, stats } = useTasks();

  const firstName = user?.displayName ? user.displayName.split(' ')[0] : 'My';

  return (
    <LinearGradient
      colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.headerGradient}
    >
      {/* Top Action Row */}
      <View style={styles.topRow}>
        {/* Grid / Menu Icon */}
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onOpenMenu}
          activeOpacity={0.7}
        >
          <Ionicons name="grid-outline" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Search Pill Input matching design */}
        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={18}
            color={Colors.primary}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks or tags..."
            placeholderTextColor="#A0A5B8"
            value={filters.searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {filters.searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearSearchBtn}
            >
              <Ionicons name="close-circle" size={16} color="#A0A5B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Options / Filter Modal Button */}
        <TouchableOpacity
          style={[
            styles.iconBtn,
            (filters.status !== 'all' || filters.priority !== 'all' || filters.category !== 'all') &&
              styles.filterActiveBtn,
          ]}
          onPress={onOpenFilter}
          activeOpacity={0.7}
        >
          <Ionicons
            name="ellipsis-horizontal-circle-outline"
            size={24}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>

      {/* Date and My Tasks Title */}
      <View style={styles.titleSection}>
        <Text style={styles.dateSubtitle}>{getHeaderDateString()}</Text>
        <View style={styles.titleRow}>
          <Text style={styles.titleMain}>
            {user?.displayName ? `${firstName}'s tasks` : 'My tasks'}
          </Text>

          {/* Quick status pill */}
          <View style={styles.statsBadge}>
            <Text style={styles.statsBadgeText}>
              {stats.pending} pending {stats.completed > 0 ? `• ${stats.completed} done` : ''}
            </Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 56 : 46,
    paddingHorizontal: 20,
    paddingBottom: 26,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterActiveBtn: {
    backgroundColor: '#FF9A3D',
  },
  searchBar: {
    flex: 1,
    height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  clearSearchBtn: {
    padding: 2,
  },
  titleSection: {
    marginTop: 4,
  },
  dateSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textLightMuted,
    fontWeight: '500',
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleMain: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: '800',
    color: Colors.textLight,
    letterSpacing: -0.5,
  },
  statsBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statsBadgeText: {
    fontSize: Typography.fontSize.xs,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
