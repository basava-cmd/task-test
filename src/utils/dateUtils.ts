import { Task } from '../types/task';

/**
 * Returns local calendar date string in YYYY-MM-DD format.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Adds or subtracts days from a Date object and returns a new Date.
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Parses a YYYY-MM-DD string into a local Date at midnight.
 */
export function parseLocalDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null;
  }
  return parsed;
}

/**
 * Checks whether a task is overdue relative to the current local date & time.
 */
export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.completed || !task.dueDate) return false;
  const todayKey = toLocalDateKey(now);

  if (task.dueDate < todayKey) return true;
  if (task.dueDate > todayKey) return false;

  // Due today: check dueTime if provided
  if (task.dueTime && /^\d{2}:\d{2}$/.test(task.dueTime)) {
    const [hours, minutes] = task.dueTime.split(':').map(Number);
    const dueMoment = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes,
      0,
      0
    );
    return now.getTime() > dueMoment.getTime();
  }

  return false;
}

export function isTaskDueToday(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate) return false;
  return task.dueDate === toLocalDateKey(now);
}

export function isTaskUpcoming(task: Task, now: Date = new Date()): boolean {
  if (task.completed || !task.dueDate) return false;
  return task.dueDate > toLocalDateKey(now);
}

/**
 * Formats a YYYY-MM-DD string into a readable label (Today, Tomorrow, Yesterday, or Mon, Nov 24).
 */
export function formatDueDate(dateStr: string, now: Date = new Date()): string {
  if (!dateStr) return 'No due date';
  const todayKey = toLocalDateKey(now);
  const tomorrowKey = toLocalDateKey(addDays(now, 1));
  const yesterdayKey = toLocalDateKey(addDays(now, -1));

  if (dateStr === todayKey) return 'Today';
  if (dateStr === tomorrowKey) return 'Tomorrow';
  if (dateStr === yesterdayKey) return 'Yesterday';

  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;

  const sameYear = parsed.getFullYear() === now.getFullYear();
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatIsoDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Computes consecutive daily completion streak ending today (or yesterday if none completed today yet).
 */
export function calculateCompletionStreak(tasks: Task[], now: Date = new Date()): number {
  const completedDayKeys = new Set<string>();
  for (const task of tasks) {
    if (task.completed && task.completedAt) {
      const dt = new Date(task.completedAt);
      if (!Number.isNaN(dt.getTime())) {
        completedDayKeys.add(toLocalDateKey(dt));
      }
    }
  }

  if (completedDayKeys.size === 0) return 0;

  const todayKey = toLocalDateKey(now);
  const yesterdayKey = toLocalDateKey(addDays(now, -1));

  let cursor: Date;
  if (completedDayKeys.has(todayKey)) {
    cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (completedDayKeys.has(yesterdayKey)) {
    cursor = addDays(now, -1);
  } else {
    return 0;
  }

  let streak = 0;
  while (completedDayKeys.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

/**
 * Returns a 42-cell (6 weeks x 7 days) calendar matrix for a given year and 0-indexed month.
 */
export function buildMonthGrid(year: number, month: number): {
  date: Date;
  dateKey: string;
  isCurrentMonth: boolean;
}[] {
  const firstOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
  const gridStart = addDays(firstOfMonth, -startDayOfWeek);

  const cells: { date: Date; dateKey: string; isCurrentMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = addDays(gridStart, i);
    cells.push({
      date: cellDate,
      dateKey: toLocalDateKey(cellDate),
      isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
    });
  }
  return cells;
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
