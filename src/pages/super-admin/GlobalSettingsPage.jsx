import React, { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Save,
  Server,
  ShieldCheck,
  RefreshCw,
  RotateCcw,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getApiConfig,
  setApiConfig,
  PRODUCTION_API_URL,
} from '../../services/api';
import { useSystemHealth } from '../../hooks/useSuperAdmin';
import { useAuth } from '../../context/AuthContext';
import { ApiNotice } from '../../components/common/ApiNotice';

export function GlobalSettingsPage() {
  const queryClient = useQueryClient();
  const { user, isSuperAdmin, restoreSession } = useAuth();
  const {
    data: healthData,
    isLoading: healthLoading,
    isError: healthError,
    error: healthErrObj,
    refetch: refetchHealth,
    isFetching: healthFetching,
  } = useSystemHealth();

  const [apiBaseUrl, setApiBaseUrl] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [activeTarget, setActiveTarget] = useState('');

  useEffect(() => {
    const cfg = getApiConfig();
    setApiBaseUrl(cfg.baseUrl || PRODUCTION_API_URL);
    setAuthToken(cfg.token || '');
    setActiveTarget(cfg.activeTargetDisplay || PRODUCTION_API_URL);
  }, []);

  const handleSaveConnection = async (e) => {
    e.preventDefault();
    const cleanedUrl = apiBaseUrl.trim().replace(/\/+$/, '') || PRODUCTION_API_URL;
    if (!/^https?:\/\//i.test(cleanedUrl)) {
      toast.error('API Base URL must start with http:// or https://');
      return;
    }
    setApiConfig({
      baseUrl: cleanedUrl,
      token: authToken.trim(),
    });
    const updated = getApiConfig();
    setApiBaseUrl(updated.baseUrl);
    setActiveTarget(updated.activeTargetDisplay);
    await restoreSession?.();
    await queryClient.invalidateQueries();
    toast.success(`API target updated to ${updated.activeTargetDisplay}`);
  };

  const handleResetDefaultUrl = async () => {
    const envDefault =
      (import.meta?.env?.VITE_API_BASE_URL || PRODUCTION_API_URL).replace(/\/+$/, '');
    setApiBaseUrl(envDefault);
    setApiConfig({ baseUrl: envDefault });
    const updated = getApiConfig();
    setActiveTarget(updated.activeTargetDisplay);
    await queryClient.invalidateQueries();
    toast.success(`Reset API URL to ${updated.activeTargetDisplay}`);
  };

  const gateway = healthData?.services?.[0] || null;
  const overallStatus = healthData?.overallStatus || null;
  const avgLatency = healthData?.avgLatency ?? null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Global Settings
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Configure backend API gateway target, inspect your active Super Admin token/session, and verify gateway connectivity
        </p>
      </div>

      {/* API Connection Form */}
      <form
        onSubmit={handleSaveConnection}
        className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
              <Server className="w-3.5 h-3.5 text-zinc-400" />
              Backend API Gateway Connection
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Active target:{' '}
              <span className="font-mono text-zinc-800 dark:text-zinc-200">
                {activeTarget || PRODUCTION_API_URL}
              </span>
            </p>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
            Live Default
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5 block">
              API Base URL
            </label>
            <input
              type="url"
              name="apiBaseUrl"
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
              value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
              placeholder={PRODUCTION_API_URL}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs font-mono text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5 block">
              JWT Bearer Token
            </label>
            <input
              type="password"
              name="bearerToken"
              autoComplete="new-password"
              data-lpignore="true"
              data-form-type="other"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              placeholder="Populated automatically on Sign In or paste JWT"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs font-mono text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleResetDefaultUrl}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default URL
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20"
          >
            <Save className="w-3.5 h-3.5" />
            Save &amp; Reconnect
          </button>
        </div>
      </form>

      {/* Active Super Admin Session Summary */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
            Active Session &amp; Role Verification
          </h3>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
              isSuperAdmin
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {isSuperAdmin ? 'super_admin verified' : user ? user.role || 'Unverified' : 'Signed out'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Account</span>
            <span className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100 block truncate">
              {user?.name || user?.email || '—'}
            </span>
          </div>
          <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Email</span>
            <span className="mt-0.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100 block truncate">
              {user?.email || '—'}
            </span>
          </div>
          <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Tenant Scope</span>
            <span className="mt-0.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100 block">
              {user ? (user.clinicId === null || user.clinicId === undefined ? 'Platform (null)' : String(user.clinicId)) : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Live Gateway Health Preview */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-zinc-400" />
              Live Gateway Health Preview
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Direct probe to <span className="font-mono">GET /health</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetchHealth()}
            disabled={healthFetching}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${healthFetching ? 'animate-spin' : ''}`} />
            Probe
          </button>
        </div>

        {healthError && (
          <ApiNotice
            endpoint="GET /health"
            error={healthErrObj}
            onRetry={() => refetchHealth()}
            isRefreshing={healthFetching}
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Status</span>
            <span className="mt-0.5 font-semibold text-zinc-900 dark:text-zinc-100 block">
              {healthLoading ? 'Checking...' : overallStatus || '—'}
            </span>
          </div>
          <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Latency</span>
            <span className="mt-0.5 font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100 block">
              {avgLatency != null ? `${avgLatency} ms` : '—'}
            </span>
          </div>
          <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Last Check</span>
            <span className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-900 dark:text-zinc-100 block">
              {gateway?.lastPing || '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
export default GlobalSettingsPage;
