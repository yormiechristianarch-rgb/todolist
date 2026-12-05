import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react';
import { getTodos } from '../services/todoService';
import { useToast } from '../components/common/Toast';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import { createTodo } from '../services/todoService';
import Spinner from '../components/common/Spinner';
import Button from '../components/common/Button';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const Calendar = () => {
  const toast = useToast();
  const today = new Date();

  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const res = await getTodos({});
      setTodos(res.data.todos || []);
    } catch {
      toast.error('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTodos(); }, []);

  const year  = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay     = new Date(year, month, 1).getDay();
  const daysInMonth  = new Date(year, month + 1, 0).getDate();
  const daysInPrev   = new Date(year, month, 0).getDate();

  // Build grid of 42 cells (6 rows x 7 cols)
  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push({ day: daysInPrev - firstDay + 1 + i, current: false, date: new Date(year, month - 1, daysInPrev - firstDay + 1 + i) });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true, date: new Date(year, month, d) });
  }
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    cells.push({ day: i, current: false, date: new Date(year, month + 1, i) });
  }

  const getTasksForDate = (date) => {
    return todos.filter((t) => {
      if (!t.due_date) return false;
      const d = new Date(t.due_date);
      return d.getFullYear() === date.getFullYear() &&
             d.getMonth()    === date.getMonth() &&
             d.getDate()     === date.getDate();
    });
  };

  const isToday = (date) =>
    date.getFullYear() === today.getFullYear() &&
    date.getMonth()    === today.getMonth() &&
    date.getDate()     === today.getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday   = () => setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));

  const selectedTasks = selectedDay ? getTasksForDate(selectedDay) : [];

  const handleCreate = async (data) => {
    setCreating(true);
    try {
      // Pre-fill due_date with selected day if set
      const payload = { ...data };
      if (selectedDay && !payload.due_date) {
        payload.due_date = selectedDay.toISOString();
      }
      await createTodo(payload);
      toast.success('Task created!');
      setCreateOpen(false);
      fetchTodos();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setCreating(false);
    }
  };

  const priorityDot = { high: 'bg-red-500', medium: 'bg-amber-400', low: 'bg-blue-400' };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calendar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">View tasks by due date</p>
        </div>
        <Button icon={Plus} onClick={() => { setSelectedDay(today); setCreateOpen(true); }}>
          New Task
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar grid */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          {/* Month nav */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
            <button
              onClick={prevMonth}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {MONTHS[month]} {year}
              </h2>
              <button
                onClick={goToday}
                className="text-xs px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium hover:bg-blue-200 transition-colors"
              >
                Today
              </button>
            </div>
            <button
              onClick={nextMonth}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-700">
            {DAYS.map((d) => (
              <div key={d} className="py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {d}
              </div>
            ))}
          </div>

          {/* Cells */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Spinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-7">
              {cells.map((cell, idx) => {
                const cellTasks = getTasksForDate(cell.date);
                const isSelected = selectedDay &&
                  selectedDay.getFullYear() === cell.date.getFullYear() &&
                  selectedDay.getMonth()    === cell.date.getMonth() &&
                  selectedDay.getDate()     === cell.date.getDate();

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedDay(cell.date)}
                    className={`
                      min-h-[80px] p-2 border-b border-r border-slate-100 dark:border-slate-700/50 cursor-pointer
                      transition-colors duration-150
                      ${!cell.current ? 'bg-slate-50/50 dark:bg-slate-800/50' : 'hover:bg-blue-50/50 dark:hover:bg-blue-900/10'}
                      ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20 ring-2 ring-inset ring-blue-400' : ''}
                    `}
                  >
                    <div className="flex justify-between items-start">
                      <span
                        className={`
                          inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium
                          ${isToday(cell.date)
                            ? 'bg-blue-600 text-white font-bold'
                            : cell.current
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-400 dark:text-slate-600'
                          }
                        `}
                      >
                        {cell.day}
                      </span>
                      {cellTasks.length > 0 && (
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                          {cellTasks.length}
                        </span>
                      )}
                    </div>

                    {/* Task dots / previews */}
                    <div className="mt-1 space-y-0.5">
                      {cellTasks.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          className={`
                            flex items-center gap-1 px-1.5 py-0.5 rounded text-xs truncate
                            ${t.status === 'completed'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 line-through'
                              : new Date(t.due_date) < today && t.status !== 'completed'
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                              : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                            }
                          `}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${priorityDot[t.priority] || 'bg-slate-400'}`} />
                          <span className="truncate">{t.title}</span>
                        </div>
                      ))}
                      {cellTasks.length > 2 && (
                        <div className="text-xs text-slate-400 dark:text-slate-500 pl-1">
                          +{cellTasks.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected day panel */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
          {selectedDay ? (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">
                    {DAYS[selectedDay.getDay()]}
                  </p>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {MONTHS[selectedDay.getMonth()]} {selectedDay.getDate()}, {selectedDay.getFullYear()}
                  </h3>
                </div>
                <button
                  onClick={() => setCreateOpen(true)}
                  className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  title="Add task on this day"
                >
                  <Plus size={16} />
                </button>
              </div>

              {selectedTasks.length === 0 ? (
                <div className="text-center py-10">
                  <CalendarIcon size={36} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                  <p className="text-sm text-slate-400 dark:text-slate-500">No tasks due on this day.</p>
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="mt-3 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Add a task
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedTasks.map((t) => {
                    const isOverdue = t.status !== 'completed' && new Date(t.due_date) < today;
                    return (
                      <div
                        key={t.id}
                        className={`p-3 rounded-xl border ${
                          t.status === 'completed'
                            ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10'
                            : isOverdue
                            ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10'
                            : 'border-blue-100 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/10'
                        }`}
                      >
                        <p className={`text-sm font-semibold ${
                          t.status === 'completed'
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}>
                          {t.title}
                        </p>
                        {t.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{t.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <Badge label={t.priority} variant={t.priority} />
                          <Badge label={isOverdue ? 'overdue' : t.status} variant={isOverdue ? 'overdue' : t.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <CalendarIcon size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Select a day</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Click any date to see its tasks</p>
            </div>
          )}
        </div>
      </div>

      {/* Create task modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add Task">
        <TaskForm
          initial={selectedDay ? { due_date: selectedDay.toISOString() } : {}}
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          loading={creating}
        />
      </Modal>
    </div>
  );
};

export default Calendar;
