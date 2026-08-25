import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task, PriorityLevel } from '../types/task';
import { Colors, Typography } from '../constants/colors';
import { formatDisplayDate } from '../utils/dateUtils';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (taskId: string) => void;
  onPress: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

// Tag color palette generator
const getTagColor = (tag: string, index: number) => {
  const normalized = tag.toLowerCase();
  if (normalized.includes('work') || normalized.includes('app') || normalized.includes('gig')) {
    return { bg: '#FFF0E6', text: '#FF8A3D', border: '#FFE0CC' };
  }
  if (normalized.includes('personal') || normalized.includes('client')) {
    return { bg: '#FFF8E7', text: '#FFA726', border: '#FFECC0' };
  }
  if (normalized.includes('study') || normalized.includes('cf')) {
    return { bg: '#EEF2FF', text: '#6366F1', border: '#E0E7FF' };
  }
  if (normalized.includes('habit') || normalized.includes('health')) {
    return { bg: '#ECFDF5', text: '#10B981', border: '#D1FAE5' };
  }
  if (normalized.includes('delivery')) {
    return { bg: '#FDF2F8', text: '#EC4899', border: '#FCE7F3' };
  }

  // Fallback cycled colors
  const palette = [
    { bg: '#FFF0E6', text: '#FF8A3D', border: '#FFE0CC' },
    { bg: '#EEF2FF', text: '#6366F1', border: '#E0E7FF' },
    { bg: '#FFF8E7', text: '#FFA726', border: '#FFECC0' },
    { bg: '#ECFDF5', text: '#10B981', border: '#D1FAE5' },
  ];
  return palette[index % palette.length];
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onPress,
  onDelete,
}) => {
  const [showDeleteAction, setShowDeleteAction] = useState<boolean>(false);

  const getPriorityBadge = (priority: PriorityLevel) => {
    switch (priority) {
      case 'high':
        return { label: 'High', color: Colors.priorityHigh, bg: Colors.priorityHighBg };
      case 'medium':
        return { label: 'Med', color: Colors.priorityMedium, bg: Colors.priorityMediumBg };
      case 'low':
        return { label: 'Low', color: Colors.priorityLow, bg: Colors.priorityLowBg };
    }
  };

  const priorityMeta = getPriorityBadge(task.priority);

  return (
    <Pressable
      onPress={() => onPress(task)}
      onLongPress={() => setShowDeleteAction(!showDeleteAction)}
      style={({ pressed }) => [
        styles.cardContainer,
        task.isCompleted && styles.cardCompleted,
        pressed && styles.cardPressed,
      ]}
    >
      {/* Left: Circle Checkbox matching UI screenshot */}
      <TouchableOpacity
        style={styles.checkboxTouch}
        activeOpacity={0.7}
        onPress={() => onToggleComplete(task.id)}
      >
        <View
          style={[
            styles.checkboxCircle,
            task.isCompleted && styles.checkboxCircleCompleted,
          ]}
        >
          {task.isCompleted ? (
            <Ionicons name="checkmark" size={14} color="#FFFFFF" />
          ) : (
            <View style={styles.checkboxInnerDot} />
          )}
        </View>
      </TouchableOpacity>

      {/* Middle: Title & Subtitle Info */}
      <View style={styles.contentSection}>
        <Text
          style={[
            styles.titleText,
            task.isCompleted && styles.titleTextCompleted,
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        <View style={styles.metaRow}>
          <Text
            style={[
              styles.subtitleDate,
              task.isCompleted && styles.subtitleCompleted,
            ]}
          >
            {formatDisplayDate(task.dueDate)}
            {task.dueTime ? ` • ${task.dueTime}` : ''}
          </Text>

          {task.earnings ? (
            <View style={styles.earningsPill}>
              <Text style={styles.earningsText}>${task.earnings}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Right: Colored Pill Tags & Priority */}
      <View style={styles.rightSection}>
        {showDeleteAction ? (
          <TouchableOpacity
            style={styles.deleteCircleBtn}
            onPress={() => onDelete(task.id)}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.tagsContainer}>
            {/* Priority Indicator Dot */}
            <View
              style={[
                styles.priorityDotBadge,
                { backgroundColor: priorityMeta.bg, borderColor: priorityMeta.color },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: priorityMeta.color }]} />
              <Text style={[styles.priorityText, { color: priorityMeta.color }]}>
                {priorityMeta.label}
              </Text>
            </View>

            {/* Category / Tags Pills from UI screenshot */}
            {task.tags &&
              task.tags.slice(0, 2).map((tag, idx) => {
                const colors = getTagColor(tag, idx);
                return (
                  <View
                    key={`${tag}-${idx}`}
                    style={[
                      styles.tagPill,
                      { backgroundColor: colors.bg, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: colors.text }]}>{tag}</Text>
                  </View>
                );
              })}
          </View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F2F9',
  },
  cardCompleted: {
    backgroundColor: '#FAFBFD',
    opacity: 0.75,
    borderColor: '#E8ECF5',
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  checkboxTouch: {
    padding: 4,
    marginRight: 10,
  },
  checkboxCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkboxInnerDot: {
    width: 0,
    height: 0,
  },
  checkboxCircleCompleted: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  contentSection: {
    flex: 1,
    justifyContent: 'center',
    marginRight: 8,
  },
  titleText: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 20,
    marginBottom: 4,
  },
  titleTextCompleted: {
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtitleDate: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  subtitleCompleted: {
    color: '#B0B5C6',
  },
  earningsPill: {
    backgroundColor: '#E6F9F0',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 8,
  },
  earningsText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.success,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    maxWidth: 130,
  },
  priorityDotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  tagPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  deleteCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF5959',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF5959',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
});
