import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
    <div className="text-center max-w-md">
      <div className="text-9xl font-black text-primary-100 dark:text-primary-900 select-none leading-none">404</div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-4">Page Not Found</h1>
      <p className="text-slate-500 dark:text-slate-400 mt-2">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex items-center justify-center gap-3 mt-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Home size={16} /> Go to Dashboard
        </Link>
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 transition-colors"
        >
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    </div>
  </div>
);

export default NotFound;
