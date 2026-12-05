const StatsCard = ({ title, value, icon: Icon, color, subtitle }) => {
  const colors = {
    indigo: { bg: 'bg-indigo-50 dark:bg-indigo-900/20', icon: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-100 dark:border-indigo-800' },
    green:  { bg: 'bg-green-50  dark:bg-green-900/20',  icon: 'text-green-600  dark:text-green-400',  border: 'border-green-100  dark:border-green-800'  },
    amber:  { bg: 'bg-amber-50  dark:bg-amber-900/20',  icon: 'text-amber-600  dark:text-amber-400',  border: 'border-amber-100  dark:border-amber-800'  },
    red:    { bg: 'bg-red-50    dark:bg-red-900/20',    icon: 'text-red-600    dark:text-red-400',    border: 'border-red-100    dark:border-red-800'    },
  };
  const c = colors[color] || colors.indigo;

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-2xl p-6 border ${c.border} shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{value ?? '—'}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl ${c.bg}`}>
          <Icon size={22} className={c.icon} />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
