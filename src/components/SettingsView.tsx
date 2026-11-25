import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppSettings, CategoryItem, ThemeMode } from '../types/task';

interface SettingsViewProps {
  settings: AppSettings;
  categories: CategoryItem[];
  taskCount: number;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onCreateCategory: (name: string, color?: string) => CategoryItem | null;
  onDeleteCategory: (categoryId: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onRequestClearAllTasks: () => void;
  onRequestResetSettings: () => void;
}

const COLOR_SWATCHES = [
  '#4f46e5',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#ef4444',
  '#64748b',
];

export function SettingsView({
  settings,
  categories,
  taskCount,
  onUpdateSettings,
  onCreateCategory,
  onDeleteCategory,
  onExportJson,
  onImportJson,
  onRequestClearAllTasks,
  onRequestResetSettings,
}: SettingsViewProps) {
  const [nameInput, setNameInput] = useState(settings.displayName);
  const [nameError, setNameError] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(COLOR_SWATCHES[0]);
  const [catError, setCatError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameInput(settings.displayName);
  }, [settings.displayName]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Display name cannot be empty.');
      return;
    }
    setNameError('');
    onUpdateSettings({ displayName: trimmed });
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setCatError('Please enter a category name.');
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setCatError('A category with that name already exists.');
      return;
    }
    setCatError('');
    const created = onCreateCategory(trimmed, newCatColor);
    if (created) {
      setNewCatName('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  const handleThemeChange = (theme: ThemeMode) => {
    onUpdateSettings({ theme });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your workspace appearance, categories, profile, and local backups.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Appearance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose between a bright daylight canvas and a low-glare dark workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleThemeChange('light')}
            aria-pressed={settings.theme === 'light'}
            className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors ${
              settings.theme === 'light'
                ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/30'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-white border border-slate-200 text-amber-500">
                <Sun className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Light Theme
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Crisp neutral surface
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {settings.theme === 'light' ? 'Active' : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleThemeChange('dark')}
            aria-pressed={settings.theme === 'dark'}
            className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors ${
              settings.theme === 'dark'
                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-indigo-400">
                <Moon className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Dark Theme
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Deep slate contrast
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {settings.theme === 'dark' ? 'Active' : ''}
            </span>
          </button>
        </div>
      </section>

      {/* Profile */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            User Profile
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Personalize your dashboard greeting and workspace signature.
          </p>
        </div>

        <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="display-name-input" className="sr-only">
              Display name
            </label>
            <input
              id="display-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder="Enter your name"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            {nameError && (
              <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {nameError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white whitespace-nowrap shrink-0 self-start transition-colors"
          >
            Save Name
          </button>
        </form>
      </section>

      {/* Custom Categories */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Task Categories
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Default categories are always available. Add custom categories for specific courses or initiatives.
          </p>
        </div>

        <form onSubmit={handleAddCategory} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => {
                setNewCatName(e.target.value);
                if (catError) setCatError('');
              }}
              aria-label="New category name"
              placeholder="New category name (e.g., Research, Fitness)"
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Color marker:
            </span>
            <div className="flex items-center gap-1.5">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setNewCatColor(swatch)}
                  aria-label={`Select color ${swatch}`}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    newCatColor === swatch
                      ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900 scale-110'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>

          {catError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{catError}</p>
          )}
        </form>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between px-4 py-2.5 text-sm"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {cat.name}
                </span>
              </div>

              {cat.isDefault ? (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  Default
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  aria-label={`Delete category ${cat.name}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Data & Storage
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            All tasks are stored locally in your browser ({taskCount}{' '}
            {taskCount === 1 ? 'task' : 'tasks'} currently saved).
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Tasks (JSON)</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Import Tasks (JSON)</span>
          </button>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Danger Zone
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Clear all stored tasks or reset preferences to their original defaults.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRequestResetSettings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Settings</span>
            </button>
            <button
              type="button"
              onClick={onRequestClearAllTasks}
              disabled={taskCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:pointer-events-none text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Tasks</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
