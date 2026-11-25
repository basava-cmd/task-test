import { useEffect } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { CategoryItem, Task } from '../types/task';
import {
  formatDueDate,
  formatIsoDateTime,
  formatTime12h,
  isTaskOverdue,
} from '../utils/dateUtils';

interface TaskDetailDrawerProps {
  task: Task | null;
  categories: CategoryItem[];
  onClose: () => void;
  onToggleComplete: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskDetailDrawer({
  task,
  categories,
  onClose,
  onToggleComplete,
  onToggleSubtask,
  onEdit,
  onDelete,
}: TaskDetailDrawerProps) {
  useEffect(() => {
    if (!task) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  if (!task) return null;

  const overdue = isTaskOverdue(task);
  const categoryObj = categories.find(
    (c) => c.name.toLowerCase() === task.category.toLowerCase()
  );
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

  const priorityLabel =
    task.priority === 'high'
      ? 'High Priority'
      : task.priority === 'medium'
      ? 'Medium Priority'
      : 'Low Priority';

  const priorityColorClass =
    task.priority === 'high'
      ? 'text-rose-600 dark:text-rose-400'
      : task.priority === 'medium'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-slate-600 dark:text-slate-400';

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-task-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-lg h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: categoryObj?.color || '#64748b' }}
            />
            <span>{task.category}</span>
            <span aria-hidden="true">·</span>
            <span className={priorityColorClass}>{priorityLabel}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg focus-visible:outline-2 focus-visible:outline-indigo-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status line & Title */}
          <div>
            <div className="flex items-center gap-2 text-xs font-medium mb-2">
              {task.completed ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Completed
                </span>
              ) : overdue ? (
                <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-4 h-4" />
                  Overdue
                </span>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">Pending</span>
              )}
            </div>

            <h2
              id="detail-task-title"
              className={`text-xl font-semibold leading-snug ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {task.title}
            </h2>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Description
            </h3>
            {task.description ? (
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {task.description}
              </p>
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500 italic">
                No description provided.
              </p>
            )}
          </div>

          {/* Schedule & Tags */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Due Date
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium tabular-nums ${
                  overdue
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                <Calendar className="w-4 h-4 text-slate-400" />
                {formatDueDate(task.dueDate)}
              </span>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Due Time
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                <Clock className="w-4 h-4 text-slate-400" />
                {task.dueTime ? formatTime12h(task.dueTime) : 'All day'}
              </span>
            </div>
          </div>

          {task.tags.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Tags
              </span>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                {task.tags.map((tag) => (
                  <span key={tag} className="font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Subtasks */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Subtasks
              </h3>
              {task.subtasks.length > 0 && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {completedSubtasks}/{task.subtasks.length} done
                </span>
              )}
            </div>

            {task.subtasks.length > 0 ? (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                {task.subtasks.map((sub) => (
                  <li key={sub.id}>
                    <button
                      type="button"
                      onClick={() => onToggleSubtask(task.id, sub.id)}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                          sub.completed
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                        }`}
                      >
                        {sub.completed && <Check className="w-3 h-3" />}
                      </span>
                      <span
                        className={
                          sub.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {sub.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500">
                No subtasks added. Edit this task to break it down into steps.
              </p>
            )}
          </div>

          {/* Audit Timestamps */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1.5 tabular-nums">
            <div className="flex justify-between">
              <span>Created</span>
              <span>{formatIsoDateTime(task.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span>Last updated</span>
              <span>{formatIsoDateTime(task.updatedAt)}</span>
            </div>
            {task.completed && task.completedAt && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Completed</span>
                <span>{formatIsoDateTime(task.completedAt)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 whitespace-nowrap shrink-0 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleComplete(task.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg text-white whitespace-nowrap shrink-0 transition-colors ${
                task.completed
                  ? 'bg-slate-700 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {task.completed ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>Reopen Task</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Mark Complete</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
