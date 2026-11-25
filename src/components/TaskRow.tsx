import { AlertCircle, Check, Edit3, Trash2 } from 'lucide-react';
import { CategoryItem, Task } from '../types/task';
import { formatDueDate, formatTime12h, isTaskOverdue } from '../utils/dateUtils';

interface TaskRowProps {
  task: Task;
  categories: CategoryItem[];
  compact?: boolean;
  onToggleComplete: (taskId: string) => void;
  onSelect: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskRow({
  task,
  categories,
  compact = false,
  onToggleComplete,
  onSelect,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const overdue = isTaskOverdue(task);
  const categoryObj = categories.find(
    (c) => c.name.toLowerCase() === task.category.toLowerCase()
  );
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

  const priorityLabel =
    task.priority === 'high'
      ? 'High priority'
      : task.priority === 'medium'
      ? 'Medium priority'
      : 'Low priority';

  const priorityTextClass =
    task.priority === 'high'
      ? 'text-rose-600 dark:text-rose-400 font-medium'
      : task.priority === 'medium'
      ? 'text-amber-600 dark:text-amber-400 font-medium'
      : 'text-slate-500 dark:text-slate-400';

  return (
    <div
      className={`group flex items-start justify-between gap-3 px-4 ${
        compact ? 'py-3' : 'py-3.5'
      } hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors`}
    >
      {/* Completion Toggle + Main Info */}
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          onClick={() => onToggleComplete(task.id)}
          aria-label={
            task.completed
              ? `Reopen task "${task.title}"`
              : `Mark "${task.title}" as completed`
          }
          className="mt-0.5 p-1 -m-1 rounded-lg focus-visible:outline-2 focus-visible:outline-indigo-500 shrink-0"
        >
          <span
            className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
              task.completed
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : overdue
                ? 'border-rose-400 dark:border-rose-500 bg-white dark:bg-slate-950 hover:border-indigo-500'
                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 hover:border-indigo-500'
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5" />}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelect(task)}
          className="flex-1 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
        >
          <div className="flex items-baseline gap-2">
            <span
              className={`text-sm font-medium leading-snug break-words ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {task.title}
            </span>
          </div>

          {!compact && task.description && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
              {task.description}
            </p>
          )}

          {/* Clean unboxed metadata row */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: categoryObj?.color || '#64748b' }}
              />
              <span>{task.category}</span>
            </span>

            <span aria-hidden="true">·</span>

            <span className={priorityTextClass}>{priorityLabel}</span>

            {task.dueDate && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 tabular-nums ${
                    overdue
                      ? 'text-rose-600 dark:text-rose-400 font-medium'
                      : ''
                  }`}
                >
                  {overdue && <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                  <span>
                    {overdue ? 'Overdue: ' : ''}
                    {formatDueDate(task.dueDate)}
                    {task.dueTime ? ` at ${formatTime12h(task.dueTime)}` : ''}
                  </span>
                </span>
              </>
            )}

            {task.subtasks.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {completedSubtasks}/{task.subtasks.length} subtasks
                </span>
              </>
            )}

            {!compact && task.tags.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-400 dark:text-slate-500 truncate max-w-xs">
                  {task.tags.map((t) => `#${t}`).join(' ')}
                </span>
              </>
            )}
          </div>
        </button>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          {task.completed ? 'Reopen' : 'Complete'}
        </button>
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit task "${task.title}"`}
          title="Edit task"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete task "${task.title}"`}
          title="Delete task"
          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
