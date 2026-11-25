import {
  AppSettings,
  CategoryItem,
  ExportPayload,
  Priority,
  Subtask,
  Task,
  ThemeMode,
} from '../types/task';

const STORAGE_KEYS = {
  TASKS: 'cadence_tasks_v1',
  CATEGORIES: 'cadence_categories_v1',
  SETTINGS: 'cadence_settings_v1',
  INITIALIZED: 'cadence_initialized_v1',
  DEMO_PURGED: 'cadence_demo_purged_v1',
} as const;

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'cat-personal', name: 'Personal', color: '#0ea5e9', isDefault: true },
  { id: 'cat-college', name: 'College', color: '#8b5cf6', isDefault: true },
  { id: 'cat-work', name: 'Work', color: '#4f46e5', isDefault: true },
  { id: 'cat-projects', name: 'Projects', color: '#10b981', isDefault: true },
  { id: 'cat-shopping', name: 'Shopping', color: '#f59e0b', isDefault: true },
  { id: 'cat-other', name: 'Other', color: '#64748b', isDefault: true },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  displayName: 'Alex Rivera',
};

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isValidPriority(value: unknown): value is Priority {
  return value === 'high' || value === 'medium' || value === 'low';
}

function sanitizeSubtask(raw: unknown): Subtask | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim() : '';
  if (!title) return null;
  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : createId('sub'),
    title,
    completed: Boolean(obj.completed),
  };
}

export function sanitizeTask(raw: unknown): Task | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim() : '';
  if (!title) return null;

  const nowIso = new Date().toISOString();
  const completed = Boolean(obj.completed);

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : createId('task'),
    title,
    description: typeof obj.description === 'string' ? obj.description : '',
    category:
      typeof obj.category === 'string' && obj.category.trim()
        ? obj.category.trim()
        : 'Other',
    priority: isValidPriority(obj.priority) ? obj.priority : 'medium',
    dueDate:
      typeof obj.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.dueDate)
        ? obj.dueDate
        : '',
    dueTime:
      typeof obj.dueTime === 'string' && /^\d{2}:\d{2}$/.test(obj.dueTime)
        ? obj.dueTime
        : '',
    tags: Array.isArray(obj.tags)
      ? Array.from(
          new Set(
            obj.tags
              .filter((t): t is string => typeof t === 'string')
              .map((t) => t.trim())
              .filter(Boolean)
          )
        )
      : [],
    subtasks: Array.isArray(obj.subtasks)
      ? obj.subtasks
          .map(sanitizeSubtask)
          .filter((s): s is Subtask => s !== null)
      : [],
    completed,
    createdAt:
      typeof obj.createdAt === 'string' && !Number.isNaN(Date.parse(obj.createdAt))
        ? obj.createdAt
        : nowIso,
    updatedAt:
      typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : nowIso,
    completedAt: completed
      ? typeof obj.completedAt === 'string' && !Number.isNaN(Date.parse(obj.completedAt))
        ? obj.completedAt
        : nowIso
      : null,
  };
}

function sanitizeCategory(raw: unknown): CategoryItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim() : '';
  if (!name) return null;
  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : createId('cat'),
    name,
    color:
      typeof obj.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(obj.color)
        ? obj.color
        : '#6366f1',
    isDefault: Boolean(obj.isDefault),
  };
}

export interface LoadedWorkspace {
  tasks: Task[];
  categories: CategoryItem[];
  settings: AppSettings;
  hadStorageError: boolean;
}

export function loadWorkspaceFromStorage(): LoadedWorkspace {
  let hadStorageError = false;
  let tasks: Task[] = [];
  let categories: CategoryItem[] = [...DEFAULT_CATEGORIES];
  let settings: AppSettings = { ...DEFAULT_SETTINGS };

  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);

    // Load settings
    const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (rawSettings) {
      const parsedSettings = JSON.parse(rawSettings) as Record<string, unknown>;
      if (parsedSettings && typeof parsedSettings === 'object') {
        const theme: ThemeMode =
          parsedSettings.theme === 'dark' ? 'dark' : 'light';
        const displayName =
          typeof parsedSettings.displayName === 'string' &&
          parsedSettings.displayName.trim()
            ? parsedSettings.displayName.trim()
            : DEFAULT_SETTINGS.displayName;
        settings = { theme, displayName };
      }
    }

    // Load categories
    const rawCategories = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (rawCategories) {
      const parsedCats = JSON.parse(rawCategories);
      if (Array.isArray(parsedCats)) {
        const sanitized = parsedCats
          .map(sanitizeCategory)
          .filter((c): c is CategoryItem => c !== null);
        if (sanitized.length > 0) {
          // Ensure default categories always exist if missing
          const existingNames = new Set(sanitized.map((c) => c.name.toLowerCase()));
          const merged = [...sanitized];
          for (const def of DEFAULT_CATEGORIES) {
            if (!existingNames.has(def.name.toLowerCase())) {
              merged.push(def);
            }
          }
          categories = merged;
        }
      }
    }

    // Load user-created tasks (starts empty for new users)
    const rawTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
    const demoPurged = localStorage.getItem(STORAGE_KEYS.DEMO_PURGED);

    if (rawTasks !== null) {
      const parsedTasks = JSON.parse(rawTasks);
      if (Array.isArray(parsedTasks)) {
        tasks = parsedTasks
          .map(sanitizeTask)
          .filter((t): t is Task => t !== null);

        // One-time cleanup of previously auto-seeded demo tasks if any exist
        if (!demoPurged) {
          tasks = tasks.filter((t) => !t.id.startsWith('sample-'));
          localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
        }
      } else {
        hadStorageError = true;
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    }

    if (!demoPurged) {
      localStorage.setItem(STORAGE_KEYS.DEMO_PURGED, 'true');
    }

    if (!initialized) {
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    }
  } catch {
    hadStorageError = true;
  }

  return { tasks, categories, settings, hadStorageError };
}

export function saveTasksToStorage(tasks: Task[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return true;
  } catch {
    return false;
  }
}

export function saveCategoriesToStorage(categories: CategoryItem[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return true;
  } catch {
    return false;
  }
}

export function saveSettingsToStorage(settings: AppSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function buildExportJson(
  tasks: Task[],
  categories: CategoryItem[],
  settings: AppSettings
): string {
  const payload: ExportPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks,
    categories,
    settings,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedJson(jsonText: string): {
  tasks: Task[];
  categories: CategoryItem[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('The selected file does not contain valid JSON.');
  }

  let rawTasks: unknown[] = [];
  let rawCategories: unknown[] = [];

  if (Array.isArray(parsed)) {
    rawTasks = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.tasks)) {
      throw new Error('JSON file must contain a "tasks" array.');
    }
    rawTasks = obj.tasks;
    if (Array.isArray(obj.categories)) {
      rawCategories = obj.categories;
    }
  } else {
    throw new Error('Unsupported JSON structure.');
  }

  const tasks = rawTasks
    .map(sanitizeTask)
    .filter((t): t is Task => t !== null);

  if (rawTasks.length > 0 && tasks.length === 0) {
    throw new Error('No valid tasks were found in the uploaded file.');
  }

  const categories = rawCategories
    .map(sanitizeCategory)
    .filter((c): c is CategoryItem => c !== null);

  return { tasks, categories };
}
