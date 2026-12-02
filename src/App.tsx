import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TaskDetailDrawer } from './components/TaskDetailDrawer';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskListView } from './components/TaskListView';
import { ToastContainer } from './components/ToastContainer';
import {
  AppSettings,
  AppView,
  CategoryItem,
  SortOption,
  Task,
  TaskFilterPreset,
  TaskFormData,
  ToastMessage,
  ToastType,
} from './types/task';
import { isTaskDueToday, isTaskUpcoming, toLocalDateKey } from './utils/dateUtils';
import {
  buildExportJson,
  createId,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  loadWorkspaceFromStorage,
  parseImportedJson,
  saveCategoriesToStorage,
  saveSettingsToStorage,
  saveTasksToStorage,
} from './utils/storage';
import { computeDashboardMetrics } from './utils/taskStats';

const VIEW_LABELS: Record<AppView, string> = {
  dashboard: 'Dashboard',
  all: 'My Tasks',
  today: 'Today',
  upcoming: 'Upcoming',
  calendar: 'Calendar',
  completed: 'Completed',
  settings: 'Settings',
};

export default function App() {
  // Hydrate initial workspace synchronously from LocalStorage
  const initialWorkspace = useMemo(() => loadWorkspaceFromStorage(), []);

  const [tasks, setTasks] = useState<Task[]>(initialWorkspace.tasks);
  const [categories, setCategories] = useState<CategoryItem[]>(
    initialWorkspace.categories
  );
  const [settings, setSettings] = useState<AppSettings>(initialWorkspace.settings);

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [filterPreset, setFilterPreset] = useState<TaskFilterPreset>('pending');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals & Drawers
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [presetDueDate, setPresetDueDate] = useState<string>('');
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimersRef = useRef<Record<string, number>>({});

  const addToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      const timer = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        delete toastTimersRef.current[id];
      }, 3800);
      toastTimersRef.current[id] = timer;
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    if (toastTimersRef.current[id]) {
      window.clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (initialWorkspace.hadStorageError) {
      addToast(
        'warning',
        'Recovered from invalid storage data',
        'Some corrupted browser data was safely bypassed.'
      );
    }
  }, [initialWorkspace.hadStorageError, addToast]);

  // Apply theme class to <html> and persist settings
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettingsToStorage(settings);
  }, [settings]);

  // Persist tasks and categories on change
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  useEffect(() => {
    saveCategoriesToStorage(categories);
  }, [categories]);

  // Global keyboard shortcuts ('/' or Cmd/Ctrl+K for search, 'n' for New Task)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveView('all');
        setTimeout(() => searchInputRef.current?.focus(), 40);
        return;
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        if (
          activeView !== 'all' &&
          activeView !== 'today' &&
          activeView !== 'upcoming' &&
          activeView !== 'completed'
        ) {
          setActiveView('all');
        }
        setTimeout(() => searchInputRef.current?.focus(), 40);
      } else if (
        e.key.toLowerCase() === 'n' &&
        !formModalOpen &&
        !deleteTarget &&
        !confirmClearOpen &&
        !confirmResetOpen
      ) {
        e.preventDefault();
        setEditingTask(null);
        setPresetDueDate(activeView === 'today' ? toLocalDateKey() : '');
        setFormModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeView,
    formModalOpen,
    deleteTarget,
    confirmClearOpen,
    confirmResetOpen,
  ]);

  const metrics = useMemo(() => computeDashboardMetrics(tasks), [tasks]);

  const sidebarCounts = useMemo(() => {
    const byCategory: Record<string, number> = {};
    for (const cat of categories) {
      byCategory[cat.name.toLowerCase()] = 0;
    }
    for (const t of tasks) {
      if (!t.completed) {
        const key = t.category.toLowerCase();
        byCategory[key] = (byCategory[key] || 0) + 1;
      }
    }
    return {
      all: tasks.filter((t) => !t.completed).length,
      today: tasks.filter((t) => isTaskDueToday(t) && !t.completed).length,
      upcoming: tasks.filter((t) => isTaskUpcoming(t)).length,
      completed: tasks.filter((t) => t.completed).length,
      byCategory,
    };
  }, [tasks, categories]);

  const detailTask = useMemo(
    () => tasks.find((t) => t.id === detailTaskId) || null,
    [tasks, detailTaskId]
  );

  // Navigation handler
  const handleNavigate = (view: AppView, category = 'All') => {
    setActiveView(view);
    setSelectedCategory(category);
    if (view === 'all') setFilterPreset('pending');
    if (view === 'today') setFilterPreset('today');
    if (view === 'upcoming') setFilterPreset('upcoming');
    if (view === 'completed') setFilterPreset('completed');
  };

  const handleDashboardNavigate = (view: AppView, preset?: TaskFilterPreset) => {
    setActiveView(view);
    setSelectedCategory('All');
    if (preset) setFilterPreset(preset);
    else if (view === 'today') setFilterPreset('today');
    else if (view === 'upcoming') setFilterPreset('upcoming');
    else if (view === 'completed') setFilterPreset('completed');
  };

  // Task CRUD
  const handleOpenNewTask = (dateKey?: string) => {
    setEditingTask(null);
    setPresetDueDate(
      dateKey ?? (activeView === 'today' ? toLocalDateKey() : '')
    );
    setFormModalOpen(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setPresetDueDate('');
    setFormModalOpen(true);
  };

  const handleSaveTask = (data: TaskFormData, existingId?: string) => {
    const nowIso = new Date().toISOString();
    if (existingId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === existingId
            ? {
                ...t,
                ...data,
                updatedAt: nowIso,
              }
            : t
        )
      );
      addToast('success', 'Task updated', `"${data.title}" has been saved.`);
    } else {
      const newTask: Task = {
        id: createId('task'),
        ...data,
        completed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
        completedAt: null,
      };
      setTasks((prev) => [newTask, ...prev]);
      addToast('success', 'Task created', `"${data.title}" added to ${data.category}.`);
    }
    setFormModalOpen(false);
    setEditingTask(null);
  };

  const handleToggleComplete = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    const nextCompleted = !target.completed;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: nextCompleted,
              updatedAt: nowIso,
              completedAt: nextCompleted ? nowIso : null,
            }
          : t
      )
    );

    if (nextCompleted) {
      addToast('success', 'Task completed', `"${target.title}" marked as done.`);
    } else {
      addToast('info', 'Task reopened', `"${target.title}" moved back to pending.`);
    }
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              updatedAt: nowIso,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s
              ),
            }
          : t
      )
    );
  };

  const handleConfirmDeleteTask = () => {
    if (!deleteTarget) return;
    const removedTitle = deleteTarget.title;
    const removedId = deleteTarget.id;
    setTasks((prev) => prev.filter((t) => t.id !== removedId));
    if (detailTaskId === removedId) {
      setDetailTaskId(null);
    }
    setDeleteTarget(null);
    addToast('info', 'Task deleted', `"${removedTitle}" was removed.`);
  };

  // Categories
  const handleCreateCategory = (
    name: string,
    color = '#6366f1'
  ): CategoryItem | null => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const existing = categories.find(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) return existing;

    const created: CategoryItem = {
      id: createId('cat'),
      name: trimmed,
      color,
      isDefault: false,
    };
    setCategories((prev) => [...prev, created]);
    addToast('success', 'Category created', `"${trimmed}" is ready to use.`);
    return created;
  };

  const handleDeleteCategory = (categoryId: string) => {
    const target = categories.find((c) => c.id === categoryId);
    if (!target || target.isDefault) return;

    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    setTasks((prev) =>
      prev.map((t) =>
        t.category.toLowerCase() === target.name.toLowerCase()
          ? { ...t, category: 'Other', updatedAt: new Date().toISOString() }
          : t
      )
    );
    if (selectedCategory.toLowerCase() === target.name.toLowerCase()) {
      setSelectedCategory('All');
    }
    addToast(
      'info',
      'Category removed',
      `Tasks from "${target.name}" were moved to Other.`
    );
  };

  // Settings & Backup
  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
    if (partial.displayName !== undefined) {
      addToast('success', 'Display name updated');
    } else if (partial.theme !== undefined) {
      addToast(
        'info',
        partial.theme === 'dark' ? 'Dark theme enabled' : 'Light theme enabled'
      );
    }
  };

  const handleExportJson = () => {
    const json = buildExportJson(tasks, categories, settings);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-tasks-${toLocalDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    addToast('success', 'Tasks exported', `Downloaded ${tasks.length} tasks as JSON.`);
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const imported = parseImportedJson(text);

      // Merge categories first
      if (imported.categories.length > 0) {
        setCategories((prev) => {
          const existingNames = new Set(prev.map((c) => c.name.toLowerCase()));
          const additions = imported.categories.filter(
            (c) => !existingNames.has(c.name.toLowerCase())
          );
          return [...prev, ...additions];
        });
      }

      // Merge tasks without ID collisions
      setTasks((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const normalizedImported = imported.tasks.map((t) =>
          existingIds.has(t.id) ? { ...t, id: createId('task') } : t
        );
        return [...normalizedImported, ...prev];
      });

      addToast(
        'success',
        'Import complete',
        `Imported ${imported.tasks.length} ${
          imported.tasks.length === 1 ? 'task' : 'tasks'
        }.`
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to parse the selected JSON file.';
      addToast('error', 'Import failed', message);
    }
  };

  const handleClearAllTasks = () => {
    setTasks([]);
    setDetailTaskId(null);
    setConfirmClearOpen(false);
    addToast('info', 'All tasks cleared', 'Your task list is now empty.');
  };

  const handleResetSettings = () => {
    setSettings({ ...DEFAULT_SETTINGS });
    setCategories([...DEFAULT_CATEGORIES]);
    setSelectedCategory('All');
    setConfirmResetOpen(false);
    addToast(
      'info',
      'Settings reset',
      'Theme, display name, and categories restored to defaults.'
    );
  };

  const activeBreadcrumb =
    activeView === 'all' && selectedCategory !== 'All'
      ? `${VIEW_LABELS.all} / ${selectedCategory}`
      : VIEW_LABELS[activeView];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        selectedCategory={selectedCategory}
        categories={categories}
        counts={sidebarCounts}
        displayName={settings.displayName}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={handleNavigate}
        onOpenNewTask={() => handleOpenNewTask()}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <span className="text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
              {activeBreadcrumb}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({
                  theme: settings.theme === 'dark' ? 'light' : 'dark',
                })
              }
              aria-label={
                settings.theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              title={
                settings.theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleOpenNewTask()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Plus className="w-4 h-4" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeView === 'dashboard' && (
            <DashboardView
              displayName={settings.displayName}
              tasks={tasks}
              metrics={metrics}
              categories={categories}
              onToggleComplete={handleToggleComplete}
              onSelectTask={(task) => setDetailTaskId(task.id)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setDeleteTarget(task)}
              onOpenNewTask={handleOpenNewTask}
              onNavigateView={handleDashboardNavigate}
            />
          )}

          {activeView === 'all' && (
            <TaskListView
              title="My Tasks"
              subtitle="Search, filter, sort, and organize every task in your workspace."
              tasks={tasks}
              categories={categories}
              activePreset={filterPreset}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              sortBy={sortBy}
              showPresetTabs
              searchInputRef={searchInputRef}
              onChangePreset={setFilterPreset}
              onChangeCategory={setSelectedCategory}
              onChangeSearch={setSearchQuery}
              onChangeSort={setSortBy}
              onToggleComplete={handleToggleComplete}
              onSelectTask={(task) => setDetailTaskId(task.id)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setDeleteTarget(task)}
              onOpenNewTask={() => handleOpenNewTask()}
            />
          )}

          {activeView === 'today' && (
            <TaskListView
              title="Today"
              subtitle="Tasks due today. Stay focused on your immediate priorities."
              tasks={tasks}
              categories={categories}
              activePreset="today"
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              sortBy={sortBy}
              showPresetTabs={false}
              searchInputRef={searchInputRef}
              onChangePreset={setFilterPreset}
              onChangeCategory={setSelectedCategory}
              onChangeSearch={setSearchQuery}
              onChangeSort={setSortBy}
              onToggleComplete={handleToggleComplete}
              onSelectTask={(task) => setDetailTaskId(task.id)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setDeleteTarget(task)}
              onOpenNewTask={() => handleOpenNewTask(toLocalDateKey())}
            />
          )}

          {activeView === 'upcoming' && (
            <TaskListView
              title="Upcoming"
              subtitle="Scheduled future tasks and deadlines ahead of you."
              tasks={tasks}
              categories={categories}
              activePreset="upcoming"
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              sortBy={sortBy}
              showPresetTabs={false}
              searchInputRef={searchInputRef}
              onChangePreset={setFilterPreset}
              onChangeCategory={setSelectedCategory}
              onChangeSearch={setSearchQuery}
              onChangeSort={setSortBy}
              onToggleComplete={handleToggleComplete}
              onSelectTask={(task) => setDetailTaskId(task.id)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setDeleteTarget(task)}
              onOpenNewTask={() => handleOpenNewTask()}
            />
          )}

          {activeView === 'calendar' && (
            <CalendarView
              tasks={tasks}
              categories={categories}
              onToggleComplete={handleToggleComplete}
              onSelectTask={(task) => setDetailTaskId(task.id)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setDeleteTarget(task)}
              onCreateTaskOnDate={(dateKey) => handleOpenNewTask(dateKey)}
            />
          )}

          {activeView === 'completed' && (
            <TaskListView
              title="Completed"
              subtitle="Archive of finished tasks. Reopen any task if work resumes."
              tasks={tasks}
              categories={categories}
              activePreset="completed"
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              sortBy={sortBy}
              showPresetTabs={false}
              searchInputRef={searchInputRef}
              onChangePreset={setFilterPreset}
              onChangeCategory={setSelectedCategory}
              onChangeSearch={setSearchQuery}
              onChangeSort={setSortBy}
              onToggleComplete={handleToggleComplete}
              onSelectTask={(task) => setDetailTaskId(task.id)}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setDeleteTarget(task)}
              onOpenNewTask={() => handleOpenNewTask()}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              settings={settings}
              categories={categories}
              taskCount={tasks.length}
              onUpdateSettings={handleUpdateSettings}
              onCreateCategory={handleCreateCategory}
              onDeleteCategory={handleDeleteCategory}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onRequestClearAllTasks={() => setConfirmClearOpen(true)}
              onRequestResetSettings={() => setConfirmResetOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Task Modal */}
      <TaskFormModal
        open={formModalOpen}
        editingTask={editingTask}
        initialDueDate={presetDueDate}
        initialCategory={selectedCategory}
        categories={categories}
        onCreateCategory={handleCreateCategory}
        onSave={handleSaveTask}
        onClose={() => {
          setFormModalOpen(false);
          setEditingTask(null);
        }}
      />

      {/* Task Details Drawer */}
      <TaskDetailDrawer
        task={detailTask}
        categories={categories}
        onClose={() => setDetailTaskId(null)}
        onToggleComplete={handleToggleComplete}
        onToggleSubtask={handleToggleSubtask}
        onEdit={(task) => {
          setDetailTaskId(null);
          handleOpenEditTask(task);
        }}
        onDelete={(task) => setDeleteTarget(task)}
      />

      {/* Delete Task Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete task?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        destructive
        onConfirm={handleConfirmDeleteTask}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Clear All Tasks Confirmation */}
      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all tasks?"
        description={`This will permanently remove all ${tasks.length} saved tasks from your browser storage. Consider exporting a JSON backup first.`}
        confirmLabel="Clear All Tasks"
        destructive
        onConfirm={handleClearAllTasks}
        onCancel={() => setConfirmClearOpen(false)}
      />

      {/* Reset Settings Confirmation */}
      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset application settings?"
        description="This will restore the default theme, display name, and default categories. Your saved tasks will remain untouched."
        confirmLabel="Reset Settings"
        destructive={false}
        onConfirm={handleResetSettings}
        onCancel={() => setConfirmResetOpen(false)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

// Feature: Smart Productivity Insights - GitHub Activity
