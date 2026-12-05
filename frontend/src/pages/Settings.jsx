import { Sun, Moon, Monitor, Bell, BellOff, Palette } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';

const ToggleSwitch = ({ enabled, onChange, label, description }) => (
  <div className="flex items-center justify-between py-4 border-b border-slate-100 dark:border-slate-700 last:border-0">
    <div>
      <p className="text-sm font-medium text-slate-900 dark:text-white">{label}</p>
      {description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>}
    </div>
    <button
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
        enabled ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

const Settings = () => {
  const { theme, setTheme } = useTheme();

  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('notifications') || '{"tasks":true,"reminders":true,"updates":false}');
    } catch {
      return { tasks: true, reminders: true, updates: false };
    }
  });

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  const toggleNotification = (key) =>
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));

  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun, description: 'Clean white interface' },
    { value: 'dark',  label: 'Dark',  icon: Moon, description: 'Easy on the eyes at night' },
    { value: 'system', label: 'System', icon: Monitor, description: 'Follow OS preference' },
  ];

  const handleThemeSelect = (value) => {
    if (value === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    } else {
      setTheme(value);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Customize your TaskFlow experience.</p>
      </div>

      {/* Theme */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <Palette size={18} className="text-primary-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Appearance</h3>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map(({ value, label, icon: Icon, description }) => {
            const isActive = theme === value || (value === 'system');
            return (
              <button
                key={value}
                onClick={() => handleThemeSelect(value)}
                className={`
                  flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center
                  ${(theme === value)
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }
                `}
              >
                <div className={`p-2 rounded-lg ${theme === value ? 'bg-primary-100 dark:bg-primary-800' : 'bg-slate-100 dark:bg-slate-700'}`}>
                  <Icon size={18} className={theme === value ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'} />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${theme === value ? 'text-primary-700 dark:text-primary-300' : 'text-slate-700 dark:text-slate-300'}`}>{label}</p>
                  <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">{description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <Bell size={18} className="text-primary-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Notification Preferences</h3>
        </div>
        <div>
          <ToggleSwitch
            enabled={notifications.tasks}
            onChange={() => toggleNotification('tasks')}
            label="Task updates"
            description="Get notified when tasks are created or completed"
          />
          <ToggleSwitch
            enabled={notifications.reminders}
            onChange={() => toggleNotification('reminders')}
            label="Due date reminders"
            description="Receive reminders for upcoming deadlines"
          />
          <ToggleSwitch
            enabled={notifications.updates}
            onChange={() => toggleNotification('updates')}
            label="Product updates"
            description="Learn about new features and improvements"
          />
        </div>
      </div>

      {/* Account */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">About</h3>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500 dark:text-slate-400">Application</dt>
            <dd className="font-medium text-slate-900 dark:text-white">TaskFlow</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500 dark:text-slate-400">Version</dt>
            <dd className="font-medium text-slate-900 dark:text-white">1.0.0</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500 dark:text-slate-400">Stack</dt>
            <dd className="font-medium text-slate-900 dark:text-white">React · Node.js · PostgreSQL</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

export default Settings;
