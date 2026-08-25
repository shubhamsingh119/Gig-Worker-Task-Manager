import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/colors';
import { Task } from '../types/task';
import { CustomButton } from './CustomButton';
import { formatDisplayDate } from '../utils/dateUtils';

interface TaskDetailModalProps {
  task: Task | null;
  visible: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggleComplete: (taskId: string) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  visible,
  onClose,
  onEdit,
  onDelete,
  onToggleComplete,
}) => {
  if (!task) return null;

  const handleDeletePrompt = () => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete(task.id);
            onClose();
          },
        },
      ]
    );
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return { color: Colors.priorityHigh, bg: Colors.priorityHighBg, label: 'High Priority' };
      case 'medium':
        return { color: Colors.priorityMedium, bg: Colors.priorityMediumBg, label: 'Medium Priority' };
      case 'low':
        return { color: Colors.priorityLow, bg: Colors.priorityLowBg, label: 'Low Priority' };
    }
  };

  const priorityMeta = getPriorityColor();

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
            <View style={styles.headerRow}>
              <View
                style={[
                  styles.statusBadge,
                  task.isCompleted ? styles.statusBadgeCompleted : styles.statusBadgePending,
                ]}
              >
                <Ionicons
                  name={task.isCompleted ? 'checkmark-circle' : 'time-outline'}
                  size={14}
                  color={task.isCompleted ? Colors.success : Colors.primary}
                />
                <Text
                  style={[
                    styles.statusBadgeText,
                    { color: task.isCompleted ? Colors.success : Colors.primary },
                  ]}
                >
                  {task.isCompleted ? 'Completed' : 'In Progress'}
                </Text>
              </View>

              <View style={styles.headerActionIcons}>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => {
                    onClose();
                    onEdit(task);
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="pencil" size={18} color={Colors.primary} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.iconBtn, styles.deleteIconBtn]}
                  onPress={handleDeletePrompt}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash-outline" size={18} color={Colors.error} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.iconBtn} onPress={onClose} activeOpacity={0.7}>
                  <Ionicons name="close" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Body Content with smooth unblocked scrolling */}
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
            decelerationRate="normal"
          >
            {/* Title */}
            <Text style={styles.taskTitle}>{task.title}</Text>

            {/* Badges Row */}
            <View style={styles.badgesRow}>
              <View
                style={[
                  styles.badgePill,
                  { backgroundColor: priorityMeta.bg, borderColor: priorityMeta.color },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: priorityMeta.color }]} />
                <Text style={[styles.badgeText, { color: priorityMeta.color }]}>
                  {priorityMeta.label}
                </Text>
              </View>

              <View style={[styles.badgePill, styles.categoryBadge]}>
                <Ionicons name="folder-outline" size={12} color={Colors.primary} />
                <Text style={[styles.badgeText, { color: Colors.primary, marginLeft: 4 }]}>
                  {task.category}
                </Text>
              </View>

              {task.earnings ? (
                <View style={[styles.badgePill, styles.earningsBadge]}>
                  <Ionicons name="cash-outline" size={13} color={Colors.success} />
                  <Text style={[styles.badgeText, { color: Colors.success, marginLeft: 4 }]}>
                    ${task.earnings} Payout
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Due Date Card */}
            <View style={styles.infoCard}>
              <Ionicons name="calendar" size={20} color={Colors.primary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Due Date</Text>
                <Text style={styles.infoValue}>
                  {formatDisplayDate(task.dueDate)}
                  {task.dueTime ? ` at ${task.dueTime}` : ''}
                </Text>
              </View>
            </View>

            {/* Description / Notes */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionHeading}>Description & Notes</Text>
              <View style={styles.descriptionBox}>
                <Text style={styles.descriptionText}>
                  {task.description || 'No additional notes provided for this task.'}
                </Text>
              </View>
            </View>

            {/* Tags Section */}
            {task.tags && task.tags.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeading}>Tags</Text>
                <View style={styles.tagsRow}>
                  {task.tags.map((t, idx) => (
                    <View key={`${t}-${idx}`} style={styles.tagPill}>
                      <Text style={styles.tagText}>{t}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer Action */}
          <View style={styles.footerActions}>
            <CustomButton
              title={task.isCompleted ? 'Mark as Incomplete' : 'Mark as Complete ✓'}
              variant={task.isCompleted ? 'outline' : 'primary'}
              size="lg"
              onPress={() => {
                onToggleComplete(task.id);
                onClose();
              }}
              style={{ width: '100%' }}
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
    maxHeight: '88%',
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F8',
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5E2',
    marginBottom: 10,
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgePending: {
    backgroundColor: Colors.primarySoft,
  },
  statusBadgeCompleted: {
    backgroundColor: '#E9FAF3',
  },
  statusBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
  },
  headerActionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F5FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIconBtn: {
    backgroundColor: '#FFEBEB',
  },
  scrollContainer: {
    maxHeight: 460,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  taskTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
    lineHeight: 28,
    marginBottom: 14,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  categoryBadge: {
    backgroundColor: Colors.primarySoft,
    borderColor: '#D4CEFD',
  },
  earningsBadge: {
    backgroundColor: '#E6F9F0',
    borderColor: '#B8ECCB',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FE',
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#EAEFF8',
    gap: 12,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: 2,
  },
  sectionContainer: {
    marginBottom: 18,
  },
  sectionHeading: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  descriptionBox: {
    backgroundColor: '#F8F9FE',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EAEFF8',
  },
  descriptionText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagPill: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  tagText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  footerActions: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F8',
  },
});
