import { Search, SlidersHorizontal, X } from 'lucide-react';
import Select from '../common/Select';

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

const priorityOptions = [
  { value: '', label: 'All Priorities' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'due_date', label: 'Due Date' },
];

const TaskFilters = ({ filters, onChange }) => {
  const set = (field) => (e) => onChange({ ...filters, [field]: e.target.value });
  const hasActive = filters.status || filters.priority || filters.search;

  const clearAll = () => onChange({ status: '', priority: '', search: '', sort: 'newest' });

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
      <div className="flex flex-wrap gap-3 items-end">
        {/* Search */}
        <div className="flex-1 min-w-48 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={set('search')}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <Select
          value={filters.status}
          onChange={set('status')}
          options={statusOptions}
          containerClassName="min-w-36"
        />
        <Select
          value={filters.priority}
          onChange={set('priority')}
          options={priorityOptions}
          containerClassName="min-w-36"
        />
        <Select
          value={filters.sort}
          onChange={set('sort')}
          options={sortOptions}
          containerClassName="min-w-36"
        />

        {hasActive && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg border border-slate-300 dark:border-slate-600 transition-colors"
          >
            <X size={14} /> Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskFilters;
