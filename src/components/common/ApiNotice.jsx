import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Settings, AlertCircle, LogIn } from 'lucide-react';

export function ApiNotice({ endpoint, error, onRetry, isRefreshing = false }) {
  const isAuthError = error?.status === 401 || error?.status === 403;
  const resolvedEndpoint = error?.endpoint || endpoint;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-rose-200/80 dark:border-rose-900/60 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-900/60 flex items-center justify-center flex-shrink-0">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
        </div>
        <div className="text-xs min-w-0">
          <span className="font-medium text-zinc-900 dark:text-zinc-100 block sm:inline">
            {isAuthError ? 'Authentication required' : 'Unable to fetch data from API'}
          </span>
          <span className="text-zinc-500 dark:text-zinc-400 sm:ml-2 block sm:inline truncate">
            {resolvedEndpoint ? `${resolvedEndpoint}` : ''}
            {error?.message ? ` — ${error.message}` : ''}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {isAuthError && (
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </Link>
        )}
        <Link
          to="/super-admin/settings"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <Settings className="w-3.5 h-3.5" />
          API Settings
        </Link>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
