import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  ListTodo,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { AppView, CategoryItem, Task, TaskFilterPreset } from '../types/task';
import { formatDueDate, formatTime12h, getGreeting, toLocalDateKey } from '../utils/dateUtils';
import { sortTasks } from '../utils/taskStats';
import { DashboardMetrics } from '../utils/taskStats';
import { TaskRow } from './TaskRow';

interface DashboardViewProps {
  displayName: string;
  tasks: Task[];
  metrics: DashboardMetrics;
  categories: CategoryItem[];
  onToggleComplete: (taskId: string) => void;
  onSelectTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onOpenNewTask: (presetDate?: string) => void;
  onNavigateView: (view: AppView, preset?: TaskFilterPreset) => void;
}

export function DashboardView({
  displayName,
  tasks,
  metrics,
  categories,
  onToggleComplete,
  onSelectTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
  onNavigateView,
}: DashboardViewProps) {
  const greeting = getGreeting();
  const maxChartValue = Math.max(
    1,
    ...metrics.weeklySeries.map((d) => Math.max(d.completedCount, d.dueCount))
  );
  const pendingTasks = sortTasks(
    tasks.filter((t) => !t.completed),
    'dueDate'
  );

  return (
    <div className="space-y-8">
      {/* Hero Summary Row */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              {greeting}, {displayName.split(' ')[0] || displayName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              <span className="font-medium text-slate-900 dark:text-slate-200">
                {metrics.motivation.headline}.
              </span>{' '}
              {metrics.motivation.detail}
            </p>
          </div>

          {/* Streak & Daily Progress Summary */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 md:pl-6 shrink-0">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Flame
                  className={`w-4 h-4 ${
                    metrics.streak > 0
                      ? 'text-amber-500'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                />
                <span>Daily Streak</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {metrics.streak}{' '}
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {metrics.streak === 1 ? 'day' : 'days'}
                </span>
              </p>
            </div>

            <div className="min-w-[140px]">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                <span>Completion</span>
                <span className="font-mono-nums tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
                  {metrics.completionRate}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${metrics.completionRate}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {metrics.completed} of {metrics.total} tasks done
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Grid */}
      <section aria-label="Task metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateView('all', 'all')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Tasks</span>
            <ListTodo className="w-4 h-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across all categories
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('completed', 'completed')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {metrics.completed}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.completionRate}% overall rate
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('all', 'pending')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Pending Tasks</span>
            <CalendarClock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.pending}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.todayTotal - metrics.todayCompleted} remaining today
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('all', 'overdue')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Overdue Tasks</span>
            <AlertCircle
              className={`w-4 h-4 ${
                metrics.overdue > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-400'
              }`}
            />
          </div>
          <p
            className={`mt-2 font-display text-3xl font-bold tabular-nums ${
              metrics.overdue > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {metrics.overdue}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {metrics.overdue > 0 ? 'Requires immediate review' : 'All deadlines on track'}
          </p>
        </button>
      </section>

      {/* Productivity Progress Chart + Weekly Summary */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                7-Day Productivity Progress
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Completed tasks vs. scheduled deadlines across the past week
            </p>
          </div>

          <div className="flex items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-indigo-600 dark:bg-indigo-500" />
              <span>Completed ({metrics.weeklyCompleted})</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 dark:bg-slate-700" />
              <span>Scheduled</span>
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-4 gap-6 items-end">
          {/* Bar Chart */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-7 gap-2 sm:gap-4 h-44 items-end">
              {metrics.weeklySeries.map((point) => {
                const completedHeight = Math.round(
                  (point.completedCount / maxChartValue) * 100
                );
                const dueHeight = Math.round((point.dueCount / maxChartValue) * 100);
                const isToday = point.label === 'Today';

                return (
                  <div
                    key={point.dateKey}
                    className="flex flex-col items-center h-full justify-end group"
                    title={`${point.shortDate}: ${point.completedCount} completed, ${point.dueCount} scheduled`}
                  >
                    <span className="text-[11px] font-mono-nums tabular-nums text-slate-500 dark:text-slate-400 mb-1.5">
                      {point.completedCount}
                    </span>

                    <div className="w-full max-w-[44px] flex-1 flex items-end justify-center gap-1 pb-2 border-b border-slate-200 dark:border-slate-800">
                      <div
                        className="w-3 sm:w-4 rounded-t-sm bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                        style={{
                          height: `${point.completedCount > 0 ? Math.max(10, completedHeight) : 4}%`,
                          opacity: point.completedCount > 0 ? 1 : 0.2,
                        }}
                      />
                      <div
                        className="w-3 sm:w-4 rounded-t-sm bg-slate-200 dark:bg-slate-700 transition-all duration-300"
                        style={{
                          height: `${point.dueCount > 0 ? Math.max(10, dueHeight) : 4}%`,
                          opacity: point.dueCount > 0 ? 1 : 0.25,
                        }}
                      />
                    </div>

                    <span
                      className={`mt-2 text-xs whitespace-nowrap ${
                        isToday
                          ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {point.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly Summary Figures */}
          <div className="lg:border-l border-t lg:border-t-0 border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6 space-y-4">
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Completed this week
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {metrics.weeklyCompleted}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Created this week
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {metrics.weeklyCreated}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Today’s progress
              </span>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                {metrics.todayCompleted} / {metrics.todayTotal} due today (
                {metrics.todayProgressRate}%)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Split: Today's Tasks & Upcoming Deadlines */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Today's Tasks */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Today’s Tasks
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {metrics.todayCompleted} of {metrics.todayTotal} completed
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenNewTask(toLocalDateKey())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('today')}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {metrics.todaysTasks.length > 0 ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {metrics.todaysTasks.slice(0, 6).map((task) => (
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
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No tasks scheduled for today
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Plan your day by adding a task with today’s date.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewTask(toLocalDateKey())}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule Task Today</span>
              </button>
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Upcoming Deadlines
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Next scheduled tasks in chronological order
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('calendar')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Open calendar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {metrics.upcomingDeadlines.length > 0 ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {metrics.upcomingDeadlines.map((task) => {
                const cat = categories.find(
                  (c) => c.name.toLowerCase() === task.category.toLowerCase()
                );
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onSelectTask(task)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {task.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: cat?.color || '#64748b' }}
                          />
                          <span>{task.category}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.priority === 'high'
                              ? 'text-rose-600 dark:text-rose-400 font-medium'
                              : task.priority === 'medium'
                              ? 'text-amber-600 dark:text-amber-400 font-medium'
                              : ''
                          }
                        >
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {formatDueDate(task.dueDate)}
                      </p>
                      {task.dueTime && (
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          {formatTime12h(task.dueTime)}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No upcoming deadlines
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Future tasks with due dates will appear here automatically.
              </p>
              <button
                type="button"
                onClick={() => onNavigateView('calendar')}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <span>Plan in Calendar</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Active Saved Tasks / Empty State */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Active Tasks
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
              {pendingTasks.length} pending · {metrics.completed} completed
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenNewTask()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Task</span>
            </button>
            {tasks.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigateView('all', 'pending')}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>My Tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No tasks yet. Create your first task.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tasks you add are saved automatically in your browser and appear here.
            </p>
            <button
              type="button"
              onClick={() => onOpenNewTask()}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Task</span>
            </button>
          </div>
        ) : pendingTasks.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {pendingTasks.slice(0, 8).map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                categories={categories}
                onToggleComplete={onToggleComplete}
                onSelect={onSelectTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        ) : (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              All saved tasks are completed
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              View finished items in Completed or create a new task.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateView('completed', 'completed')}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                View Completed
              </button>
              <button
                type="button"
                onClick={() => onOpenNewTask()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Task</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
