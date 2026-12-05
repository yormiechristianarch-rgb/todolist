import { Link } from 'react-router-dom';
import { Mail, Info } from 'lucide-react';

/**
 * Password recovery UI.
 * Note: Actual token-based email recovery requires an email service (e.g., SendGrid, Resend).
 * This page informs the user; configure SMTP + a /api/auth/forgot-password endpoint in backend
 * to fully enable this feature.
 */
const ForgotPassword = () => (
  <div>
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Reset your password</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">We'll send recovery instructions to your email.</p>
    </div>

    <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800 mb-6">
      <Info size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Email service required</p>
        <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
          Password recovery requires an email provider (e.g., SendGrid or Resend) configured in the backend.
          Please contact support or reset your password directly through the database if you have access.
        </p>
      </div>
    </div>

    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Email address
        </label>
        <div className="relative">
          <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            disabled
            placeholder="Enter your email (feature pending)"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
          />
        </div>
      </div>

      <button
        disabled
        className="w-full py-3 px-4 rounded-lg bg-primary-600 text-white text-sm font-medium opacity-50 cursor-not-allowed"
      >
        Send Recovery Email
      </button>
    </div>

    <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
      Remember your password?{' '}
      <Link to="/login" className="text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium">
        Back to login
      </Link>
    </p>
  </div>
);

export default ForgotPassword;
