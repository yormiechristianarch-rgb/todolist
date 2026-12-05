import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare, CheckCircle2, Clock, AlertTriangle,
  Plus, TrendingUp, Zap, Calendar
} from 'lucide-react';
import { useDashboard } from '../hooks/useDashboard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { createTodo } from '../services/todoService';
import StatsCard from '../components/dashboard/StatsCard';
import ProgressBar from '../components/dashboard/ProgressBar';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import Spinner from '../components/common/Spinner';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const Dashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const { stats, loading, error, refetch } = useDashboard();
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const firstName = user?.full_name?.split(' ')[0] || 'there';

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-6 text-center">
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <Button variant="ghost" onClick={refetch} className="mt-3">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {getGreeting()}, {firstName}! 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {stats?.total === 0
              ? 'Start by creating your first task.'
              : `You have ${stats?.pending} pending task${stats?.pending !== 1 ? 's' : ''} to tackle.`}
          </p>
        </div>
        <Button icon={Plus} onClick={() => setCreateOpen(true)}>
          Quick Add Task
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard title="Total Tasks"      value={stats?.total}     icon={CheckSquare}  color="indigo" subtitle="All time" />
        <StatsCard title="Completed"        value={stats?.completed} icon={CheckCircle2} color="green"  subtitle={`${stats?.completionRate}% completion rate`} />
        <StatsCard title="Pending"          value={stats?.pending}   icon={Clock}        color="amber"  subtitle="In progress" />
        <StatsCard title="Overdue"          value={stats?.overdue}   icon={AlertTriangle}color="red"    subtitle="Needs attention" />
      </div>

      {/* Progress + upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={18} className="text-primary-600" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Task Progress</h2>
          </div>
          <div className="space-y-4">
            <ProgressBar label="Overall Completion" value={stats?.completionRate || 0} color="primary" />
            <ProgressBar
              label="High Priority Done"
              value={stats?.total > 0 ? Math.round(((stats?.completed || 0) / Math.max(stats?.total, 1)) * 100) : 0}
              color="green"
            />
          </div>
          <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-700 grid grid-cols-3 text-center gap-4">
            <div>
              <p className="text-2xl font-bold text-primary-600">{stats?.highPriority || 0}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">High Priority</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-500">{stats?.dueThisWeek || 0}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Due This Week</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-500">{stats?.overdue || 0}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Overdue</p>
            </div>
          </div>
        </div>

        {/* Upcoming */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-primary-600" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Upcoming Deadlines</h2>
            </div>
            <Link to="/tasks" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          {stats?.upcomingTasks?.length === 0 ? (
            <div className="text-center py-8">
              <Calendar size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm text-slate-400">No upcoming deadlines this week.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {stats?.upcomingTasks?.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Badge label={t.priority} variant={t.priority} />
                    <span className="text-sm text-slate-700 dark:text-slate-200 truncate">{t.title}</span>
                  </div>
                  <span className="text-xs text-slate-400 flex-shrink-0">{formatDate(t.due_date)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent tasks */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Zap size={18} className="text-primary-600" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Tasks</h2>
          </div>
          <Link to="/tasks" className="text-xs text-primary-600 hover:underline">View all</Link>
        </div>
        {stats?.recentTasks?.length === 0 ? (
          <div className="text-center py-8">
            <CheckSquare size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
            <p className="text-sm text-slate-400">No tasks yet. Create your first one!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-slate-100 dark:border-slate-700">
                  <th className="pb-3 font-medium text-slate-500 dark:text-slate-400">Task</th>
                  <th className="pb-3 font-medium text-slate-500 dark:text-slate-400">Priority</th>
                  <th className="pb-3 font-medium text-slate-500 dark:text-slate-400">Status</th>
                  <th className="pb-3 font-medium text-slate-500 dark:text-slate-400">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {stats?.recentTasks?.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 font-medium text-slate-900 dark:text-white max-w-xs truncate pr-4">{t.title}</td>
                    <td className="py-3"><Badge label={t.priority} variant={t.priority} /></td>
                    <td className="py-3"><Badge label={t.status} variant={t.status} /></td>
                    <td className="py-3 text-slate-500 dark:text-slate-400">{formatDate(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create New Task">
        <TaskForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          loading={creating}
        />
      </Modal>
    </div>
  );
};

export default Dashboard;
