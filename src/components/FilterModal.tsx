import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/colors';
import { useTasks } from '../context/TaskContext';
import { TaskPriorityFilter, TaskStatusFilter } from '../types/task';
import { CustomButton } from './CustomButton';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
}

const CATEGORIES = ['all', 'Work', 'Personal', 'Gig Shift', 'Delivery', 'Study', 'Habit', 'Finance'];

export const FilterModal: React.FC<FilterModalProps> = ({ visible, onClose }) => {
  const { filters, setStatusFilter, setPriorityFilter, setCategoryFilter, resetFilters } = useTasks();

  const [tempStatus, setTempStatus] = useState<TaskStatusFilter>(filters.status);
  const [tempPriority, setTempPriority] = useState<TaskPriorityFilter>(filters.priority);
  const [tempCategory, setTempCategory] = useState<string>(filters.category);

  // Sync state when opening
  React.useEffect(() => {
    if (visible) {
      setTempStatus(filters.status);
      setTempPriority(filters.priority);
      setTempCategory(filters.category);
    }
  }, [visible, filters]);

  const handleApply = () => {
    setStatusFilter(tempStatus);
    setPriorityFilter(tempPriority);
    setCategoryFilter(tempCategory);
    onClose();
  };

  const handleReset = () => {
    resetFilters();
    setTempStatus('all');
    setTempPriority('all');
    setTempCategory('all');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        {/* Background tap to close */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.dragHandle} />
            <View style={styles.titleRow}>
              <Text style={styles.sheetTitle}>Filter Tasks</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                <Ionicons name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Smooth Scrollable content */}
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={true}
            bounces={true}
          >
            {/* Status Section */}
            <View style={styles.filterGroup}>
              <Text style={styles.groupLabel}>Task Status</Text>
              <View style={styles.chipRow}>
                {(['all', 'pending', 'completed'] as TaskStatusFilter[]).map((status) => {
                  const isSelected = tempStatus === status;
                  return (
                    <TouchableOpacity
                      key={status}
                      onPress={() => setTempStatus(status)}
                      activeOpacity={0.7}
                      style={[
                        styles.filterChip,
                        isSelected && styles.filterChipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextSelected,
                        ]}
                      >
                        {status === 'all'
                          ? 'All Tasks'
                          : status === 'pending'
                          ? 'Incomplete / Pending'
                          : 'Completed'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Priority Section */}
            <View style={styles.filterGroup}>
              <Text style={styles.groupLabel}>Priority Level</Text>
              <View style={styles.chipRow}>
                {(['all', 'high', 'medium', 'low'] as TaskPriorityFilter[]).map((priority) => {
                  const isSelected = tempPriority === priority;
                  return (
                    <TouchableOpacity
                      key={priority}
                      onPress={() => setTempPriority(priority)}
                      activeOpacity={0.7}
                      style={[
                        styles.filterChip,
                        isSelected && styles.filterChipSelected,
                        isSelected && priority === 'high' && styles.highPrioritySelected,
                        isSelected && priority === 'medium' && styles.medPrioritySelected,
                        isSelected && priority === 'low' && styles.lowPrioritySelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextSelected,
                        ]}
                      >
                        {priority === 'all'
                          ? 'All Priorities'
                          : priority.charAt(0).toUpperCase() + priority.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Category Section */}
            <View style={styles.filterGroup}>
              <Text style={styles.groupLabel}>Category</Text>
              <View style={styles.chipRow}>
                {CATEGORIES.map((cat) => {
                  const isSelected = tempCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setTempCategory(cat)}
                      activeOpacity={0.7}
                      style={[
                        styles.filterChip,
                        isSelected && styles.filterChipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextSelected,
                        ]}
                      >
                        {cat === 'all' ? 'All Categories' : cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.footerActions}>
            <CustomButton
              title="Reset"
              variant="outline"
              size="md"
              onPress={handleReset}
              style={{ flex: 1, marginRight: 10 }}
            />
            <CustomButton
              title="Apply Filters"
              variant="primary"
              size="md"
              onPress={handleApply}
              style={{ flex: 2 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 12,
  },
  sheetHeader: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F8',
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5E2',
    marginBottom: 12,
  },
  titleRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  scrollContainer: {
    maxHeight: 440,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  filterGroup: {
    marginBottom: 22,
  },
  groupLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.textTertiary,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#F3F5FA',
    borderWidth: 1,
    borderColor: '#E8ECF5',
  },
  filterChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  highPrioritySelected: {
    backgroundColor: Colors.priorityHigh,
    borderColor: Colors.priorityHigh,
  },
  medPrioritySelected: {
    backgroundColor: Colors.priorityMedium,
    borderColor: Colors.priorityMedium,
  },
  lowPrioritySelected: {
    backgroundColor: Colors.priorityLow,
    borderColor: Colors.priorityLow,
  },
  filterChipText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F8',
  },
});
