const Input = ({
  label,
  error,
  hint,
  icon: Icon,
  className = '',
  containerClassName = '',
  required,
  ...props
}) => {
  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Icon size={16} className="text-slate-400" />
          </div>
        )}
        <input
          className={`
            w-full rounded-lg border bg-white dark:bg-slate-800
            text-slate-900 dark:text-slate-100
            placeholder-slate-400 dark:placeholder-slate-500
            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-colors duration-150
            ${Icon ? 'pl-10' : 'pl-3.5'}
            pr-3.5 py-2.5 text-sm
            ${error
              ? 'border-red-400 dark:border-red-500 focus:ring-red-500'
              : 'border-slate-300 dark:border-slate-600'
            }
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
};

export default Input;
