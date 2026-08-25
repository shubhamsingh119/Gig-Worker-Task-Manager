export type PriorityLevel = 'low' | 'medium' | 'high';

export type TaskCategory = 
  | 'Work' 
  | 'Personal' 
  | 'Gig Shift' 
  | 'Delivery' 
  | 'Freelance' 
  | 'Study' 
  | 'Habit' 
  | 'Finance'
  | 'Other';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: PriorityLevel;
  category: TaskCategory;
  tags: string[];
  isCompleted: boolean;
  completedAt?: string;
  earnings?: number; // Optional gig worker earnings tracking
  createdAt: string;
  updatedAt: string;
}

export type TaskStatusFilter = 'all' | 'pending' | 'completed';
export type TaskPriorityFilter = 'all' | 'high' | 'medium' | 'low';

export interface TaskFilters {
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  category: string;
  searchQuery: string;
}

export interface TaskGroup {
  title: string;
  subtitle?: string;
  data: Task[];
}
