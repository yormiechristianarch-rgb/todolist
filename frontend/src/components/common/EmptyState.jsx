import { ClipboardList } from 'lucide-react';

const EmptyState = ({ icon: Icon = ClipboardList, title, message, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="p-5 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
      <Icon size={40} className="text-slate-400 dark:text-slate-500" />
    </div>
    <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300">{title}</h3>
    {message && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs">{message}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
