import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  deleteField,
  onSnapshot, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { Task, TaskFilters, TaskGroup, PriorityLevel, TaskCategory } from '../types/task';
import { useAuth } from './AuthContext';
import { INITIAL_TASKS } from '../utils/mockData';
import { groupTasksForDisplay } from '../utils/dateUtils';

interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
  completionRate: number;
  totalEarnings: number;
}

interface TaskContextType {
  tasks: Task[];
  filteredTasks: Task[];
  groupedTasks: TaskGroup[];
  isLoading: boolean;
  error: string | null;
  filters: TaskFilters;
  stats: TaskStats;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: TaskFilters['status']) => void;
  setPriorityFilter: (priority: TaskFilters['priority']) => void;
  setCategoryFilter: (category: string) => void;
  resetFilters: () => void;
  addTask: (task: {
    title: string;
    description: string;
    dueDate: string;
    dueTime?: string;
    priority: PriorityLevel;
    category: TaskCategory;
    tags?: string[];
    earnings?: number;
  }) => Promise<string>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleTaskCompletion: (taskId: string) => Promise<void>;
  refreshTasks: () => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const initialFilters: TaskFilters = {
  status: 'all',
  priority: 'all',
  category: 'all',
  searchQuery: '',
};

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.uid || 'guest-user-101';

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [filters, setFilters] = useState<TaskFilters>(initialFilters);

  useEffect(() => {
    let isMounted = true;
    let unsubscribeFirestore: (() => void) | undefined;

    setTasks(user?.isGuest ? INITIAL_TASKS : []);
    setIsLoading(Boolean(user && !user.isGuest));
    setError(null);

    if (!user || user.isGuest || !isFirebaseConfigured()) {
      setIsLoading(false);
      return () => undefined;
    };

    const tasksRef = collection(db, 'users', userId, 'tasks');
    const tasksQuery = query(tasksRef, orderBy('createdAt', 'desc'));
    unsubscribeFirestore = onSnapshot(
      tasksQuery,
      (snapshot) => {
        if (!isMounted) return;
        const firestoreTasks: Task[] = snapshot.docs.map((docSnap) => ({
          ...(docSnap.data() as Task),
          id: docSnap.id,
        }));
        setTasks(firestoreTasks);
        setIsLoading(false);
      },
      (error) => {
        if (!isMounted) return;
        console.warn('Could not load tasks from Firestore:', error.message);
        setTasks([]);
        setError('Unable to load your tasks. Check your connection and try again.');
        setIsLoading(false);
      }
    );

    return () => {
      isMounted = false;
      if (unsubscribeFirestore) unsubscribeFirestore();
    };
  }, [userId, refreshVersion]);

  // Add a new task
  const addTask = async (taskData: {
    title: string;
    description: string;
    dueDate: string;
    dueTime?: string;
    priority: PriorityLevel;
    category: TaskCategory;
    tags?: string[];
    earnings?: number;
  }): Promise<string> => {
    const newId = 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();

    const newTask: Task = {
      id: newId,
      userId,
      title: taskData.title.trim(),
      description: taskData.description.trim(),
      dueDate: taskData.dueDate,
      dueTime: taskData.dueTime,
      priority: taskData.priority,
      category: taskData.category,
      tags: taskData.tags && taskData.tags.length > 0 ? taskData.tags : [taskData.category],
      earnings: taskData.earnings || 0,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    };

    if (isFirebaseConfigured() && user && !user.isGuest) {
      const taskDocRef = doc(db, 'users', userId, 'tasks', newId);
      await setDoc(taskDocRef, newTask);
    } else if (user?.isGuest) {
      setTasks((currentTasks) => [newTask, ...currentTasks]);
    }

    return newId;
  };

  // Update existing task
  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    const now = new Date().toISOString();
    if (isFirebaseConfigured() && user && !user.isGuest) {
      const taskPath = `users/${userId}/tasks/${taskId}`;
      const taskDocRef = doc(db, taskPath);
      const firestoreUpdates = Object.fromEntries(
        Object.entries(updates).map(([key, value]) => [key, value === undefined ? deleteField() : value])
      );

      try {
        await updateDoc(taskDocRef, { ...firestoreUpdates, updatedAt: now });
      } catch (error: any) {
        console.error('Firestore task update failed', {
          code: error?.code,
          message: error?.message,
          taskId,
          path: taskPath,
        });
        throw error;
      }
    } else if (user?.isGuest) {
      setTasks((currentTasks) => currentTasks.map((task) => task.id === taskId
        ? { ...task, ...updates, updatedAt: now }
        : task));
    }
  };

  // Delete a task
  const deleteTask = async (taskId: string) => {
    if (isFirebaseConfigured() && user && !user.isGuest) {
      const taskDocRef = doc(db, 'users', userId, 'tasks', taskId);
      await deleteDoc(taskDocRef);
    } else if (user?.isGuest) {
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
    }
  };

  // Toggle completion status
  const toggleTaskCompletion = async (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const nextCompleted = !target.isCompleted;
    const now = new Date().toISOString();

    if (isFirebaseConfigured() && user && !user.isGuest) {
      const taskDocRef = doc(db, 'users', userId, 'tasks', taskId);
      await updateDoc(taskDocRef, {
        isCompleted: nextCompleted,
        completedAt: nextCompleted ? now : null,
        updatedAt: now,
      });
    } else if (user?.isGuest) {
      setTasks((currentTasks) => currentTasks.map((task) => task.id === taskId
        ? { ...task, isCompleted: nextCompleted, completedAt: nextCompleted ? now : undefined, updatedAt: now }
        : task));
    }
  };

  // Refresh tasks
  const refreshTasks = async () => {
    setError(null);
    setIsLoading(Boolean(user && !user.isGuest));
    setRefreshVersion((version) => version + 1);
  };

  // Set individual filters
  const setSearchQuery = (searchQuery: string) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
  };

  const setStatusFilter = (status: TaskFilters['status']) => {
    setFilters((prev) => ({ ...prev, status }));
  };

  const setPriorityFilter = (priority: TaskFilters['priority']) => {
    setFilters((prev) => ({ ...prev, priority }));
  };

  const setCategoryFilter = (category: string) => {
    setFilters((prev) => ({ ...prev, category }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  // Filtered tasks computation
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // 1. Search Query Filter (Matches Title, Description, or Tags)
      if (filters.searchQuery.trim()) {
        const queryLower = filters.searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(queryLower);
        const matchesDesc = task.description.toLowerCase().includes(queryLower);
        const matchesTags = task.tags?.some((t) => t.toLowerCase().includes(queryLower));
        const matchesCategory = task.category?.toLowerCase().includes(queryLower);

        if (!matchesTitle && !matchesDesc && !matchesTags && !matchesCategory) {
          return false;
        }
      }

      // 2. Status Filter
      if (filters.status === 'completed' && !task.isCompleted) return false;
      if (filters.status === 'pending' && task.isCompleted) return false;

      // 3. Priority Filter
      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false;
      }

      // 4. Category Filter
      if (filters.category !== 'all' && task.category !== filters.category) {
        return false;
      }

      return true;
    });
  }, [tasks, filters]);

  // Grouped tasks computation
  const groupedTasks = useMemo(() => {
    return groupTasksForDisplay(filteredTasks);
  }, [filteredTasks]);

  // Gig Task Statistics
  const stats: TaskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.isCompleted).length;
    const pending = total - completed;
    const highPriority = tasks.filter((t) => !t.isCompleted && t.priority === 'high').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const totalEarnings = tasks
      .filter((t) => t.isCompleted && t.earnings)
      .reduce((sum, t) => sum + (t.earnings || 0), 0);

    return {
      total,
      completed,
      pending,
      highPriority,
      completionRate,
      totalEarnings,
    };
  }, [tasks]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        filteredTasks,
        groupedTasks,
        isLoading,
        error,
        filters,
        stats,
        setSearchQuery,
        setStatusFilter,
        setPriorityFilter,
        setCategoryFilter,
        resetFilters,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskCompletion,
        refreshTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
