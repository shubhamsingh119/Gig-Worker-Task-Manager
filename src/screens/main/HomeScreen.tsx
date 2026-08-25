import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  RefreshControl,
  StatusBar,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Colors, Typography } from '../../constants/colors';
import { SearchHeader } from '../../components/SearchHeader';
import { TaskCard } from '../../components/TaskCard';
import { FilterModal } from '../../components/FilterModal';
import { TaskFormModal } from '../../components/TaskFormModal';
import { TaskDetailModal } from '../../components/TaskDetailModal';
import { EmptyState } from '../../components/EmptyState';
import { useTasks } from '../../context/TaskContext';
import { Task } from '../../types/task';

export const HomeScreen: React.FC = () => {
  const {
    groupedTasks,
    filteredTasks,
    isLoading,
    error: taskError,
    refreshTasks,
    toggleTaskCompletion,
    deleteTask,
    addTask,
    updateTask,
    filters,
    resetFilters,
  } = useTasks();

  const [isFilterVisible, setIsFilterVisible] = useState<boolean>(false);
  const [isFormVisible, setIsFormVisible] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState<Task | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshTasks();
    setIsRefreshing(false);
  };

  const handleTaskPress = (task: Task) => {
    setSelectedTaskDetail(task);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormVisible(true);
  };

  const handleDeleteTask = (taskId: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask(taskId);
            } catch (error) {
              console.error('Task deletion failed', error);
              Alert.alert('Delete failed', 'Unable to delete this task. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleToggleTask = async (taskId: string) => {
    try {
      await toggleTaskCompletion(taskId);
    } catch (error) {
      console.error('Task completion update failed', error);
      Alert.alert('Update failed', 'Unable to update this task. Please try again.');
    }
  };

  const handleFormSubmit = async (taskData: any) => {
    if (editingTask) {
      await updateTask(editingTask.id, taskData);
    } else {
      await addTask(taskData);
    }
  };

  const isFiltered =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.category !== 'all' ||
    filters.searchQuery.trim().length > 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryGradientStart} />

      {/* Header Banner matching UI Reference */}
      <SearchHeader
        onOpenFilter={() => setIsFilterVisible(true)}
        onOpenMenu={() => setIsFilterVisible(true)}
      />

      {/* Active Filter Chips indicator banner */}
      {isFiltered && (
        <View style={styles.activeFilterRow}>
          <Text style={styles.activeFilterText}>
            Filters active •{' '}
            {filters.status !== 'all' ? `Status: ${filters.status} ` : ''}
            {filters.priority !== 'all' ? `Priority: ${filters.priority} ` : ''}
            {filters.category !== 'all' ? `Category: ${filters.category} ` : ''}
            {filters.searchQuery ? `"${filters.searchQuery}"` : ''}
          </Text>
          <Text style={styles.clearFilterLink} onPress={resetFilters}>
            Clear
          </Text>
        </View>
      )}

      {taskError ? (
        <View style={styles.errorRow}>
          <Text style={styles.errorText}>{taskError}</Text>
          <TouchableOpacity onPress={handleRefresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Task List Grouped by Date */}
      <SectionList
        sections={groupedTasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        renderSectionHeader={({ section: { title, subtitle } }) => (
          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
          </View>
        )}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggleComplete={handleToggleTask}
            onPress={handleTaskPress}
            onDelete={handleDeleteTask}
          />
        )}
        ListEmptyComponent={
          !isLoading && !taskError ? (
            <EmptyState
              title={isFiltered ? 'No matching tasks' : 'No tasks scheduled'}
              subtitle={
                isFiltered
                  ? 'Try adjusting your search query or active filters.'
                  : 'Get started by creating your first gig task or daily goal!'
              }
              actionTitle={isFiltered ? 'Reset Filters' : '+ Add New Task'}
              onAction={() => {
                if (isFiltered) {
                  resetFilters();
                } else {
                  setEditingTask(null);
                  setIsFormVisible(true);
                }
              }}
            />
          ) : null
        }
      />

      {/* Filter Modal */}
      <FilterModal
        visible={isFilterVisible}
        onClose={() => setIsFilterVisible(false)}
      />

      {/* Task Creation & Edit Modal */}
      <TaskFormModal
        visible={isFormVisible}
        onClose={() => {
          setIsFormVisible(false);
          setEditingTask(null);
        }}
        onSubmit={handleFormSubmit}
        initialTask={editingTask}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={selectedTaskDetail}
        visible={Boolean(selectedTaskDetail)}
        onClose={() => setSelectedTaskDetail(null)}
        onEdit={handleEditTask}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  activeFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF5EA',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0C2',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 18,
    marginTop: 10,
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
  activeFilterText: {
    fontSize: Typography.fontSize.xs,
    color: '#D97706',
    fontWeight: '600',
    flex: 1,
  },
  clearFilterLink: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary,
    fontWeight: '700',
    marginLeft: 8,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 100, // Space for bottom tab bar
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
  },
});
