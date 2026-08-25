import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/colors';
import { useTasks } from '../../context/TaskContext';
import { TaskCard } from '../../components/TaskCard';
import { TaskDetailModal } from '../../components/TaskDetailModal';
import { TaskFormModal } from '../../components/TaskFormModal';
import { EmptyState } from '../../components/EmptyState';
import { Task } from '../../types/task';
import { toDateString, formatDisplayDate, getTodayString } from '../../utils/dateUtils';

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarScreen: React.FC = () => {
  const { tasks, toggleTaskCompletion, deleteTask, updateTask, error: taskError, refreshTasks } = useTasks();

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [selectedTaskDetail, setSelectedTaskDetail] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isFormVisible, setIsFormVisible] = useState<boolean>(false);

  const handleToggleTask = async (taskId: string) => {
    try {
      await toggleTaskCompletion(taskId);
    } catch (error) {
      console.error('Task completion update failed', error);
      Alert.alert('Update failed', 'Unable to update this task. Please try again.');
    }
  };

  // Generate 14-day horizontal strip
  const dateStrip = useMemo(() => {
    const dates = [];
    const base = new Date();
    base.setDate(base.getDate() - 2); // Start 2 days ago

    for (let i = 0; i < 16; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      dates.push({
        dateObj: d,
        dateString: toDateString(d),
        dayNum: d.getDate(),
        dayName: DAYS_SHORT[d.getDay()],
        isToday: toDateString(d) === getTodayString(),
      });
    }
    return dates;
  }, []);

  // Filter tasks for the selected date
  const tasksForSelectedDate = useMemo(() => {
    return tasks.filter((t) => t.dueDate === selectedDate);
  }, [tasks, selectedDate]);

  return (
    <SafeAreaView style={styles.safeContainer}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerSubtitle}>Schedule & Deadlines</Text>
        <Text style={styles.headerTitle}>Calendar View</Text>
      </View>

      {/* Horizontal Date Picker Strip */}
      <View style={styles.stripWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stripContent}
        >
          {dateStrip.map((item) => {
            const isSelected = item.dateString === selectedDate;
            const taskCountForDay = tasks.filter((t) => t.dueDate === item.dateString).length;

            return (
              <TouchableOpacity
                key={item.dateString}
                onPress={() => setSelectedDate(item.dateString)}
                activeOpacity={0.7}
                style={[
                  styles.dayCard,
                  isSelected && styles.dayCardSelected,
                  item.isToday && !isSelected && styles.dayCardToday,
                ]}
              >
                <Text
                  style={[
                    styles.dayNameText,
                    isSelected && styles.dayNameTextSelected,
                  ]}
                >
                  {item.dayName}
                </Text>
                <Text
                  style={[
                    styles.dayNumText,
                    isSelected && styles.dayNumTextSelected,
                  ]}
                >
                  {item.dayNum}
                </Text>
                {taskCountForDay > 0 && (
                  <View
                    style={[
                      styles.dotIndicator,
                      isSelected && styles.dotIndicatorSelected,
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Selected Day Info */}
      <View style={styles.selectedDayHeader}>
        <Text style={styles.selectedDayTitle}>
          {formatDisplayDate(selectedDate)}
        </Text>
        <Text style={styles.taskCountBadge}>
          {tasksForSelectedDate.length} {tasksForSelectedDate.length === 1 ? 'task' : 'tasks'}
        </Text>
      </View>

      {taskError ? (
        <View style={styles.errorRow}>
          <Text style={styles.errorText}>{taskError}</Text>
          <TouchableOpacity onPress={refreshTasks}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Tasks List for Date */}
      <ScrollView
        style={styles.tasksScrollView}
        contentContainerStyle={styles.tasksScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {taskError ? null : tasksForSelectedDate.length > 0 ? (
          tasksForSelectedDate.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={handleToggleTask}
              onPress={(t) => setSelectedTaskDetail(t)}
              onDelete={(id) => {
                Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await deleteTask(id);
                      } catch (error) {
                        console.error('Task deletion failed', error);
                        Alert.alert('Delete failed', 'Unable to delete this task. Please try again.');
                      }
                    },
                  },
                ]);
              }}
            />
          ))
        ) : (
          <EmptyState
            title="No tasks scheduled"
            subtitle={`You have no tasks scheduled for ${formatDisplayDate(selectedDate)}.`}
            iconName="calendar-outline"
          />
        )}
      </ScrollView>

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={selectedTaskDetail}
        visible={Boolean(selectedTaskDetail)}
        onClose={() => setSelectedTaskDetail(null)}
        onEdit={(t) => {
          setEditingTask(t);
          setIsFormVisible(true);
        }}
        onDelete={async (taskId) => {
          try {
            await deleteTask(taskId);
          } catch (error) {
            console.error('Task deletion failed', error);
            Alert.alert('Delete failed', 'Unable to delete this task. Please try again.');
          }
        }}
        onToggleComplete={handleToggleTask}
      />

      {/* Task Form Modal for editing */}
      <TaskFormModal
        visible={isFormVisible}
        onClose={() => {
          setIsFormVisible(false);
          setEditingTask(null);
        }}
        onSubmit={async (data) => {
          if (editingTask) {
            await updateTask(editingTask.id, data);
          }
        }}
        initialTask={editingTask}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 24 : 14,
    paddingBottom: 12,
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
  stripWrapper: {
    paddingVertical: 10,
  },
  stripContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  dayCard: {
    width: 58,
    height: 78,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8ECF5',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dayCardToday: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  dayCardSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  dayNameText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  dayNameTextSelected: {
    color: '#FFFFFF',
  },
  dayNumText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  dayNumTextSelected: {
    color: '#FFFFFF',
  },
  dotIndicator: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.primary,
    marginTop: 4,
  },
  dotIndicatorSelected: {
    backgroundColor: '#FFFFFF',
  },
  selectedDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 12,
    backgroundColor: '#FFF1F2',
    borderRadius: 12,
  },
  errorText: {
    flex: 1,
    color: Colors.error,
    fontSize: Typography.fontSize.xs,
    fontWeight: '600',
  },
  retryText: {
    color: Colors.primary,
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    marginLeft: 12,
  },
  selectedDayTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  taskCountBadge: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '600',
    color: Colors.primary,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tasksScrollView: {
    flex: 1,
  },
  tasksScrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 100,
  },
});
