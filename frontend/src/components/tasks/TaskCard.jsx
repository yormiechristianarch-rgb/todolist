import { Calendar, Pencil, Trash2, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import Badge from '../common/Badge';

const priorityOrder = { high: 0, medium: 1, low: 2 };

const TaskCard = ({ task, onEdit, onDelete, onToggleStatus }) => {
  const isOverdue =
    task.status === 'pending' && task.due_date && new Date(task.due_date) < new Date();

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div
      className={`
        group bg-white dark:bg-slate-800 rounded-xl border p-4
        shadow-sm hover:shadow-md transition-all duration-200
        ${task.status === 'completed'
          ? 'border-slate-200 dark:border-slate-700 opacity-80'
          : isOverdue
          ? 'border-red-200 dark:border-red-800'
          : 'border-slate-200 dark:border-slate-700'
        }
      `}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggleStatus(task)}
          className="mt-0.5 flex-shrink-0 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          title={task.status === 'completed' ? 'Reopen task' : 'Mark complete'}
        >
          {task.status === 'completed' ? (
            <CheckCircle2 size={22} className="text-green-500" />
          ) : (
            <div className="w-5.5 h-5.5 rounded-full border-2 border-slate-300 dark:border-slate-600 hover:border-primary-500 transition-colors" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-sm font-semibold leading-snug break-words ${
                task.status === 'completed'
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </h3>
            {/* Actions (visible on hover) */}
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <button
                onClick={() => onEdit(task)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => onDelete(task)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 break-words">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge
              label={task.priority}
              variant={task.priority}
            />
            <Badge
              label={isOverdue ? 'overdue' : task.status}
              variant={isOverdue ? 'overdue' : task.status}
            />

            {task.due_date && (
              <span className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'}`}>
                {isOverdue && <AlertCircle size={12} />}
                <Calendar size={12} />
                {formatDate(task.due_date)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
