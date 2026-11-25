export type Priority = 'high' | 'medium' | 'low';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD or ''
  dueTime: string; // HH:mm or ''
  tags: string[];
  subtasks: Subtask[];
  completed: boolean;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  completedAt: string | null; // ISO timestamp or null
}

export interface CategoryItem {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
}

export type AppView =
  | 'dashboard'
  | 'all'
  | 'today'
  | 'upcoming'
  | 'calendar'
  | 'completed'
  | 'settings';

export type TaskFilterPreset =
  | 'all'
  | 'today'
  | 'upcoming'
  | 'pending'
  | 'completed'
  | 'overdue'
  | 'high';

export type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'alphabetical';

export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  displayName: string;
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  category: string;
  priority: Priority;
  dueDate: string;
  dueTime: string;
  tags: string[];
  subtasks: Subtask[];
}

export interface ExportPayload {
  version: number;
  exportedAt: string;
  tasks: Task[];
  categories: CategoryItem[];
  settings?: Partial<AppSettings>;
}
