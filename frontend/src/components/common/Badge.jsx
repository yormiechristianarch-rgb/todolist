const variants = {
  pending:   'bg-amber-100  text-amber-700  dark:bg-amber-900/30  dark:text-amber-400',
  completed: 'bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400',
  overdue:   'bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-400',
  low:       'bg-slate-100  text-slate-600  dark:bg-slate-700     dark:text-slate-300',
  medium:    'bg-blue-100   text-blue-700   dark:bg-blue-900/30   dark:text-blue-400',
  high:      'bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-400',
  default:   'bg-slate-100  text-slate-600  dark:bg-slate-700     dark:text-slate-300',
};

const Badge = ({ label, variant = 'default', className = '' }) => {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full
        text-xs font-medium capitalize
        ${variants[variant] || variants.default}
        ${className}
      `}
    >
      {label}
    </span>
  );
};

export default Badge;
