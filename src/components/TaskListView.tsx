import { RefObject } from 'react';
import { ArrowUpDown, Filter, Plus, Search, X } from 'lucide-react';
import {
  CategoryItem,
  SortOption,
  Task,
  TaskFilterPreset,
} from '../types/task';
import { filterTasks, sortTasks } from '../utils/taskStats';
import { TaskRow } from './TaskRow';

interface TaskListViewProps {
  title: string;
  subtitle: string;
  tasks: Task[];
  categories: CategoryItem[];
  activePreset: TaskFilterPreset;
  selectedCategory: string;
  searchQuery: string;
  sortBy: SortOption;
  showPresetTabs?: boolean;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  onChangePreset: (preset: TaskFilterPreset) => void;
  onChangeCategory: (category: string) => void;
  onChangeSearch: (query: string) => void;
  onChangeSort: (sort: SortOption) => void;
  onToggleComplete: (taskId: string) => void;
  onSelectTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onOpenNewTask: () => void;
}

const PRESET_TABS: { id: TaskFilterPreset; label: string }[] = [
  { id: 'all', label: 'All Tasks' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'high', label: 'High Priority' },
];

export function TaskListView({
  title,
  subtitle,
  tasks,
  categories,
  activePreset,
  selectedCategory,
  searchQuery,
  sortBy,
  showPresetTabs = true,
  searchInputRef,
  onChangePreset,
  onChangeCategory,
  onChangeSearch,
  onChangeSort,
  onToggleComplete,
  onSelectTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
}: TaskListViewProps) {
  const filtered = filterTasks(tasks, {
    preset: activePreset,
    category: selectedCategory,
    searchQuery,
  });
  const sorted = sortTasks(filtered, sortBy);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    (showPresetTabs && activePreset !== 'all');

  const handleResetFilters = () => {
    onChangeSearch('');
    onChangeCategory('All');
    if (showPresetTabs) onChangePreset('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Search, Category, Sort */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Search tasks by title, description, or tag..."
              aria-label="Search tasks"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 pl-10 pr-9 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <div className="relative flex-1 sm:flex-initial">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => onChangeCategory(e.target.value)}
                className="w-full sm:w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 pl-9 pr-8 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex-1 sm:flex-initial">
              <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Sort tasks"
                value={sortBy}
                onChange={(e) => onChangeSort(e.target.value as SortOption)}
                className="w-full sm:w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 pl-9 pr-8 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="dueDate">Sort: Due Date</option>
                <option value="priority">Sort: Priority</option>
                <option value="createdAt">Sort: Newest First</option>
                <option value="alphabetical">Sort: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interactive Preset Filter Tabs */}
        {showPresetTabs && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {PRESET_TABS.map((tab) => {
              const active = activePreset === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangePreset(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Task List Container */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {sorted.length} {sorted.length === 1 ? 'task' : 'tasks'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              Reset filters
            </button>
          )}
        </div>

        {sorted.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {sorted.map((task) => (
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
          <div className="px-6 py-16 text-center max-w-md mx-auto">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {tasks.length === 0
                ? 'No tasks yet. Create your first task.'
                : hasActiveFilters
                ? 'No matching tasks found'
                : activePreset === 'completed'
                ? 'No completed tasks yet'
                : 'No pending tasks in this view'}
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {tasks.length === 0
                ? 'Create your first task with a due date, priority, and checklist items.'
                : hasActiveFilters
                ? 'Try clearing your search query or switching to a different filter.'
                : activePreset === 'completed'
                ? 'Complete an active task to move it into this section.'
                : 'All tasks here are wrapped up, or you can switch filter tabs.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {hasActiveFilters && tasks.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={onOpenNewTask}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create Task</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
