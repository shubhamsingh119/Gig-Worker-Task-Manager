import { Task, TaskGroup } from '../types/task';

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Format a Date object to YYYY-MM-DD
 */
export const toDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getTodayString = (): string => toDateString(new Date());

export const getTomorrowString = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toDateString(d);
};

export const getDaysFromNowString = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toDateString(d);
};

/**
 * Returns formatted string like "Today, 1 May" for the top header
 */
export const getHeaderDateString = (date: Date = new Date()): string => {
  const day = date.getDate();
  const month = MONTH_NAMES_SHORT[date.getMonth()];
  return `Today, ${day} ${month}`;
};

/**
 * Formats a YYYY-MM-DD string into "1 May" or "1 May 2026"
 */
export const formatDisplayDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length < 3) return dateStr;
  
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  
  const currentYear = new Date().getFullYear();
  const monthName = MONTH_NAMES_SHORT[month] || '';
  
  if (year === currentYear) {
    return `${day} ${monthName}`;
  }
  return `${day} ${monthName} ${year}`;
};

/**
 * Check if a date string is today
 */
export const isDateToday = (dateStr: string): boolean => {
  return dateStr === getTodayString();
};

/**
 * Check if a date string is tomorrow
 */
export const isDateTomorrow = (dateStr: string): boolean => {
  return dateStr === getTomorrowString();
};

/**
 * Check if date falls in current week (within next 7 days, excluding today & tomorrow)
 */
export const isDateThisWeek = (dateStr: string): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dateStr.split('-');
  if (parts.length < 3) return false;
  const targetDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays >= 2 && diffDays <= 7;
};

/**
 * Check if date is overdue
 */
export const isDateOverdue = (dateStr: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const todayStr = getTodayString();
  return dateStr < todayStr;
};

/**
 * Sort tasks by due date (earliest to latest)
 */
export const sortTasksByDueDate = (tasks: Task[], ascending: boolean = true): Task[] => {
  return [...tasks].sort((a, b) => {
    const validDatePattern = /^\d{4}-\d{2}-\d{2}$/;
    const aHasValidDate = validDatePattern.test(a.dueDate);
    const bHasValidDate = validDatePattern.test(b.dueDate);
    if (aHasValidDate !== bHasValidDate) return aHasValidDate ? -1 : 1;

    const dateComp = a.dueDate.localeCompare(b.dueDate);
    if (dateComp !== 0) {
      return ascending ? dateComp : -dateComp;
    }
    
    // If due dates match, sort by due time if present
    const timeA = a.dueTime || '23:59';
    const timeB = b.dueTime || '23:59';
    return timeA.localeCompare(timeB);
  });
};

/**
 * Group active and completed tasks into sections matching design:
 * "Today", "Tomorrow", "This week", "Later", and "Completed"
 */
export const groupTasksForDisplay = (tasks: Task[]): TaskGroup[] => {
  const sorted = sortTasksByDueDate(tasks, true);
  
  const overdue: Task[] = [];
  const today: Task[] = [];
  const tomorrow: Task[] = [];
  const thisWeek: Task[] = [];
  const later: Task[] = [];

  sorted.forEach((task) => {
    if (isDateOverdue(task.dueDate)) {
      overdue.push(task);
    } else if (isDateToday(task.dueDate)) {
      today.push(task);
    } else if (isDateTomorrow(task.dueDate)) {
      tomorrow.push(task);
    } else if (isDateThisWeek(task.dueDate)) {
      thisWeek.push(task);
    } else {
      later.push(task);
    }
  });

  const groups: TaskGroup[] = [];

  if (overdue.length > 0) {
    groups.push({
      title: 'Overdue',
      subtitle: `${overdue.length} pending`,
      data: overdue,
    });
  }

  if (today.length > 0) {
    groups.push({
      title: 'Today',
      subtitle: formatDisplayDate(getTodayString()),
      data: today,
    });
  }

  if (tomorrow.length > 0) {
    groups.push({
      title: 'Tomorrow',
      subtitle: formatDisplayDate(getTomorrowString()),
      data: tomorrow,
    });
  }

  if (thisWeek.length > 0) {
    groups.push({
      title: 'This week',
      subtitle: 'Next 7 days',
      data: thisWeek,
    });
  }

  if (later.length > 0) {
    groups.push({
      title: 'Upcoming',
      subtitle: 'Later dates',
      data: later,
    });
  }

  return groups;
};
