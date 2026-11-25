import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { CategoryItem, Task } from '../types/task';
import {
  buildMonthGrid,
  formatDueDate,
  formatTime12h,
  isTaskOverdue,
  isTaskUpcoming,
  parseLocalDate,
  toLocalDateKey,
} from '../utils/dateUtils';
import { sortTasks } from '../utils/taskStats';
import { TaskRow } from './TaskRow';

interface CalendarViewProps {
  tasks: Task[];
  categories: CategoryItem[];
  onToggleComplete: (taskId: string) => void;
  onSelectTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onCreateTaskOnDate: (dateKey: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({
  tasks,
  categories,
  onToggleComplete,
  onSelectTask,
  onEditTask,
  onDeleteTask,
  onCreateTaskOnDate,
}: CalendarViewProps) {
  const today = new Date();
  const todayKey = toLocalDateKey(today);

  const [cursorYear, setCursorYear] = useState(today.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const cells = useMemo(
    () => buildMonthGrid(cursorYear, cursorMonth),
    [cursorYear, cursorMonth]
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const list = map.get(task.dueDate) || [];
      list.push(task);
      map.set(task.dueDate, list);
    }
    for (const [key, list] of map.entries()) {
      map.set(key, sortTasks(list, 'dueDate'));
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDateKey) || [];

  const upcomingDeadlines = useMemo(
    () => sortTasks(tasks.filter((t) => isTaskUpcoming(t)), 'dueDate').slice(0, 6),
    [tasks]
  );

  const monthLabel = new Date(cursorYear, cursorMonth, 1).toLocaleDateString(
    undefined,
    { month: 'long', year: 'numeric' }
  );

  const handlePrevMonth = () => {
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setCursorYear(now.getFullYear());
    setCursorMonth(now.getMonth());
    setSelectedDateKey(toLocalDateKey(now));
  };

  const selectedDateFormatted = useMemo(() => {
    const parsed = parseLocalDate(selectedDateKey);
    if (!parsed) return selectedDateKey;
    return parsed.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDateKey]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select any date to inspect scheduled tasks or add a new deadline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCreateTaskOnDate(selectedDateKey)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task on {formatDueDate(selectedDateKey)}</span>
        </button>
      </div>

      {/* Main Split: Calendar Grid + Selected Date & Upcoming Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Monthly Calendar */}
        <div className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {/* Calendar Toolbar */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
              {monthLabel}
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleJumpToday}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
              >
                Today
              </button>
              <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border-l border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800">
            {cells.map((cell) => {
              const dayTasks = tasksByDate.get(cell.dateKey) || [];
              const isSelected = cell.dateKey === selectedDateKey;
              const isToday = cell.dateKey === todayKey;
              const hasOverdue = dayTasks.some((t) => isTaskOverdue(t));
              const pendingCount = dayTasks.filter((t) => !t.completed).length;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => {
                    setSelectedDateKey(cell.dateKey);
                    if (!cell.isCurrentMonth) {
                      setCursorYear(cell.date.getFullYear());
                      setCursorMonth(cell.date.getMonth());
                    }
                  }}
                  aria-label={`${cell.date.toDateString()}, ${dayTasks.length} tasks`}
                  aria-pressed={isSelected}
                  className={`min-h-[76px] sm:min-h-[104px] p-1.5 sm:p-2 text-left flex flex-col justify-between transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-500 ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40'
                      : cell.isCurrentMonth
                      ? 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      : 'bg-slate-50/60 dark:bg-slate-950/60 text-slate-400 dark:text-slate-600 hover:bg-slate-100/60 dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium tabular-nums ${
                        isToday
                          ? 'bg-indigo-600 text-white font-semibold'
                          : isSelected
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                          : cell.isCurrentMonth
                          ? 'text-slate-700 dark:text-slate-300'
                          : 'text-slate-400 dark:text-slate-600'
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>

                    {dayTasks.length > 0 && (
                      <span
                        className={`text-[11px] font-mono-nums tabular-nums ${
                          hasOverdue
                            ? 'text-rose-600 dark:text-rose-400 font-semibold'
                            : pendingCount > 0
                            ? 'text-indigo-600 dark:text-indigo-400 font-medium'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {/* Desktop preview lines / mobile dots */}
                  {dayTasks.length > 0 && (
                    <div className="mt-1.5 space-y-1 w-full">
                      {/* Mobile indicator dots */}
                      <div className="flex sm:hidden items-center gap-1 flex-wrap">
                        {dayTasks.slice(0, 4).map((t) => (
                          <span
                            key={t.id}
                            className={`w-1.5 h-1.5 rounded-full ${
                              t.completed
                                ? 'bg-slate-300 dark:bg-slate-600'
                                : isTaskOverdue(t)
                                ? 'bg-rose-500'
                                : t.priority === 'high'
                                ? 'bg-amber-500'
                                : 'bg-indigo-500'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Desktop task titles */}
                      <div className="hidden sm:block space-y-0.5">
                        {dayTasks.slice(0, 2).map((t) => (
                          <div
                            key={t.id}
                            className={`text-[11px] truncate leading-tight px-1 py-0.5 rounded ${
                              t.completed
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : isTaskOverdue(t)
                                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-medium'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {t.title}
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 pl-1 tabular-nums">
                            +{dayTasks.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Day Tasks + Upcoming Deadlines */}
        <div className="space-y-6">
          {/* Selected Day Panel */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  <span>Selected Date</span>
                </div>
                <h3 className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {selectedDateFormatted}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onCreateTaskOnDate(selectedDateKey)}
                aria-label={`Add task on ${selectedDateFormatted}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            {selectedDayTasks.length > 0 ? (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {selectedDayTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    categories={categories}
                    compact
                    onToggleComplete={onToggleComplete}
                    onSelect={onSelectTask}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </div>
            ) : (
              <div className="px-5 py-8 text-center">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Nothing scheduled
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  No tasks are due on {formatDueDate(selectedDateKey)}.
                </p>
                <button
                  type="button"
                  onClick={() => onCreateTaskOnDate(selectedDateKey)}
                  className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Task for This Day</span>
                </button>
              </div>
            )}
          </div>

          {/* Upcoming Deadlines */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Upcoming Deadlines
              </h3>
            </div>
            {upcomingDeadlines.length > 0 ? (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {upcomingDeadlines.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      if (task.dueDate) {
                        setSelectedDateKey(task.dueDate);
                        const parsed = parseLocalDate(task.dueDate);
                        if (parsed) {
                          setCursorYear(parsed.getFullYear());
                          setCursorMonth(parsed.getMonth());
                        }
                      }
                      onSelectTask(task);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {task.category} ·{' '}
                        <span
                          className={
                            task.priority === 'high'
                              ? 'text-rose-600 dark:text-rose-400 font-medium'
                              : ''
                          }
                        >
                          {task.priority} priority
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {formatDueDate(task.dueDate)}
                      </p>
                      {task.dueTime && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                          {formatTime12h(task.dueTime)}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-5 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No upcoming deadlines scheduled.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
