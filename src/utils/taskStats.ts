import { Priority, SortOption, Task, TaskFilterPreset } from '../types/task';
import {
  addDays,
  calculateCompletionStreak,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcoming,
  toLocalDateKey,
} from './dateUtils';

export interface DailyChartPoint {
  dateKey: string;
  label: string;
  shortDate: string;
  completedCount: number;
  dueCount: number;
}

export interface DashboardMetrics {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
  todayTotal: number;
  todayCompleted: number;
  todayProgressRate: number;
  streak: number;
  weeklyCompleted: number;
  weeklyCreated: number;
  todaysTasks: Task[];
  upcomingDeadlines: Task[];
  weeklySeries: DailyChartPoint[];
  motivation: {
    headline: string;
    detail: string;
  };
}

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function sortTasks(tasks: Task[], sortBy: SortOption): Task[] {
  const copy = [...tasks];

  copy.sort((a, b) => {
    // Keep incomplete tasks before completed ones when sorting by dueDate or priority
    if (sortBy === 'dueDate') {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (!a.dueDate && !b.dueDate) {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueTime !== b.dueTime) {
        if (!a.dueTime) return 1;
        if (!b.dueTime) return -1;
        return a.dueTime.localeCompare(b.dueTime);
      }
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    }

    if (sortBy === 'priority') {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (diff !== 0) return diff;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    }

    if (sortBy === 'alphabetical') {
      return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
    }

    // createdAt (newest first)
    return b.createdAt.localeCompare(a.createdAt);
  });

  return copy;
}

export function filterTasks(
  tasks: Task[],
  options: {
    preset: TaskFilterPreset;
    category: string;
    searchQuery: string;
  },
  now: Date = new Date()
): Task[] {
  const query = options.searchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    // Preset filter
    switch (options.preset) {
      case 'today':
        if (!isTaskDueToday(task, now)) return false;
        break;
      case 'upcoming':
        if (!isTaskUpcoming(task, now)) return false;
        break;
      case 'completed':
        if (!task.completed) return false;
        break;
      case 'pending':
        if (task.completed) return false;
        break;
      case 'overdue':
        if (!isTaskOverdue(task, now)) return false;
        break;
      case 'high':
        if (task.priority !== 'high' || task.completed) return false;
        break;
      case 'all':
      default:
        break;
    }

    // Category filter
    if (options.category && options.category !== 'All') {
      if (task.category.toLowerCase() !== options.category.toLowerCase()) {
        return false;
      }
    }

    // Search query across title, description, tags, and category
    if (query) {
      const inTitle = task.title.toLowerCase().includes(query);
      const inDesc = task.description.toLowerCase().includes(query);
      const inTags = task.tags.some((tag) => tag.toLowerCase().includes(query));
      const inCat = task.category.toLowerCase().includes(query);
      if (!inTitle && !inDesc && !inTags && !inCat) return false;
    }

    return true;
  });
}

export function computeDashboardMetrics(
  tasks: Task[],
  now: Date = new Date()
): DashboardMetrics {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const overdue = tasks.filter((t) => isTaskOverdue(t, now)).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const todaysAll = tasks.filter((t) => isTaskDueToday(t, now));
  const todayTotal = todaysAll.length;
  const todayCompleted = todaysAll.filter((t) => t.completed).length;
  const todayProgressRate =
    todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  const todaysTasks = sortTasks(todaysAll, 'dueDate');

  const upcomingDeadlines = sortTasks(
    tasks.filter((t) => isTaskUpcoming(t, now)),
    'dueDate'
  ).slice(0, 6);

  const streak = calculateCompletionStreak(tasks, now);

  // Build 7-day productivity series (last 6 days + today)
  const weeklySeries: DailyChartPoint[] = [];
  const sevenDaysAgoKey = toLocalDateKey(addDays(now, -6));
  const todayKey = toLocalDateKey(now);

  for (let offset = -6; offset <= 0; offset++) {
    const dayDate = addDays(now, offset);
    const dayKey = toLocalDateKey(dayDate);

    const completedCount = tasks.filter((t) => {
      if (!t.completed || !t.completedAt) return false;
      const dt = new Date(t.completedAt);
      return !Number.isNaN(dt.getTime()) && toLocalDateKey(dt) === dayKey;
    }).length;

    const dueCount = tasks.filter((t) => t.dueDate === dayKey).length;

    weeklySeries.push({
      dateKey: dayKey,
      label:
        offset === 0
          ? 'Today'
          : dayDate.toLocaleDateString(undefined, { weekday: 'short' }),
      shortDate: dayDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      completedCount,
      dueCount,
    });
  }

  const weeklyCompleted = tasks.filter((t) => {
    if (!t.completed || !t.completedAt) return false;
    const dt = new Date(t.completedAt);
    if (Number.isNaN(dt.getTime())) return false;
    const key = toLocalDateKey(dt);
    return key >= sevenDaysAgoKey && key <= todayKey;
  }).length;

  const weeklyCreated = tasks.filter((t) => {
    const dt = new Date(t.createdAt);
    if (Number.isNaN(dt.getTime())) return false;
    const key = toLocalDateKey(dt);
    return key >= sevenDaysAgoKey && key <= todayKey;
  }).length;

  let motivation: { headline: string; detail: string };
  if (total === 0) {
    motivation = {
      headline: 'A clean slate awaits',
      detail: 'Add your first task to start tracking daily progress and streaks.',
    };
  } else if (overdue > 0) {
    motivation = {
      headline: `${overdue} overdue ${overdue === 1 ? 'task needs' : 'tasks need'} attention`,
      detail: 'Tackle one overdue item first to regain momentum and clear your queue.',
    };
  } else if (todayTotal > 0 && todayCompleted === todayTotal) {
    motivation = {
      headline: 'All today’s tasks completed',
      detail:
        streak > 1
          ? `Outstanding focus — you have kept your completion streak alive for ${streak} days.`
          : 'Everything scheduled for today is wrapped up.',
    };
  } else if (streak >= 3) {
    motivation = {
      headline: `${streak}-day completion streak active`,
      detail: `${weeklyCompleted} tasks finished in the last 7 days. Keep the steady rhythm going.`,
    };
  } else if (completionRate >= 70) {
    motivation = {
      headline: 'Strong execution across your list',
      detail: `${completionRate}% of all tracked tasks are complete with ${pending} remaining.`,
    };
  } else {
    motivation = {
      headline: 'Focus on your top priority first',
      detail:
        todayTotal > 0
          ? `${todayTotal - todayCompleted} of ${todayTotal} tasks due today are still open.`
          : `${pending} active ${pending === 1 ? 'task' : 'tasks'} ready for your schedule.`,
    };
  }

  return {
    total,
    completed,
    pending,
    overdue,
    completionRate,
    todayTotal,
    todayCompleted,
    todayProgressRate,
    streak,
    weeklyCompleted,
    weeklyCreated,
    todaysTasks,
    upcomingDeadlines,
    weeklySeries,
    motivation,
  };
}
