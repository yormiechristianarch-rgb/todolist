import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, CheckSquare } from 'lucide-react';
import { useTodos } from '../hooks/useTodos';
import { useToast } from '../components/common/Toast';
import {
  createTodo, updateTodo, deleteTodo, updateTodoStatus
} from '../services/todoService';
import TaskCard from '../components/tasks/TaskCard';
import TaskForm from '../components/tasks/TaskForm';
import TaskFilters from '../components/tasks/TaskFilters';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Spinner from '../components/common/Spinner';

const Tasks = () => {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    status: searchParams.get('status') || '',
    priority: '',
    search: searchParams.get('search') || '',
    sort: 'newest',
  });

  // Sync URL params into filters
  useEffect(() => {
    setFilters((f) => ({
      ...f,
      status: searchParams.get('status') || '',
      search: searchParams.get('search') || '',
    }));
  }, [searchParams.toString()]);

  const { todos, loading, error, refetch } = useTodos(
    Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleteTask, setDeleteTask] = useState(null);

  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleCreate = async (data) => {
    setCreating(true);
    try {
      await createTodo(data);
      toast.success('Task created!');
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (data) => {
    setUpdating(true);
    try {
      await updateTodo(editTask.id, data);
      toast.success('Task updated!');
      setEditTask(null);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTodo(deleteTask.id);
      toast.success('Task deleted.');
      setDeleteTask(null);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete task.');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await updateTodoStatus(task.id, newStatus);
      toast.success(newStatus === 'completed' ? 'Task completed!' : 'Task reopened.');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const pageTitle = filters.status
    ? `${filters.status.charAt(0).toUpperCase() + filters.status.slice(1)} Tasks`
    : 'All Tasks';

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{pageTitle}</h1>
          {!loading && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {todos.length} task{todos.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Button icon={Plus} onClick={() => setCreateOpen(true)}>New Task</Button>
      </div>

      {/* Filters */}
      <TaskFilters filters={filters} onChange={setFilters} />

      {/* Task list */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-red-500">{error}</p>
          <Button variant="ghost" onClick={refetch} className="mt-3">Retry</Button>
        </div>
      ) : todos.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          message={
            filters.search || filters.status || filters.priority
              ? 'Try adjusting your filters to find what you are looking for.'
              : 'Create your first task to get started.'
          }
          action={
            <Button icon={Plus} onClick={() => setCreateOpen(true)}>Create Task</Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {todos.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={setEditTask}
              onDelete={setDeleteTask}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create New Task">
        <TaskForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          loading={creating}
        />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={!!editTask} onClose={() => setEditTask(null)} title="Edit Task">
        <TaskForm
          initial={editTask}
          onSubmit={handleUpdate}
          onCancel={() => setEditTask(null)}
          loading={updating}
          isEdit
        />
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTask}
        onClose={() => setDeleteTask(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTask?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Tasks;
