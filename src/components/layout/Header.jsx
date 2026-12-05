import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Sun,
  Moon,
  Bell,
  Menu,
  RefreshCw,
  LogIn,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useSystemHealth, usePlatformMetrics } from '../../hooks/useSuperAdmin';

export function Header({ onToggleMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { data: systemHealth, isFetching: healthFetching } = useSystemHealth();
  const { data: metrics } = usePlatformMetrics();
  const [showNotifications, setShowNotifications] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/super-admin':
        return {
          title: 'Overview',
          subtitle: 'Platform metrics, plan distribution, and clinic directory',
        };
      case '/super-admin/clinics':
        return {
          title: 'Clinics & Tenants',
          subtitle: 'Clinic registry, subscription limits, and account status controls',
        };
      case '/super-admin/plans':
        return {
          title: 'Subscriptions & Plans',
          subtitle: 'SaaS pricing tiers, INR/USD rates, and feature matrix',
        };
      case '/super-admin/invoices':
        return {
          title: 'Billing Invoices',
          subtitle: 'Subscription payment ledger and transaction history',
        };
      case '/super-admin/create-admin':
        return {
          title: 'Create Super Admin',
          subtitle: 'Provision new platform Super Admin accounts',
        };
      case '/super-admin/system':
        return {
          title: 'System Health',
          subtitle: 'Service status and latency across gateway endpoints',
        };
      case '/super-admin/settings':
        return {
          title: 'Global Settings',
          subtitle: 'API gateway configuration and connection diagnostics',
        };
      default:
        return { title: 'Super Admin', subtitle: 'Clinic SaaS Platform' };
    }
  };

  const pageInfo = getPageTitle(location.pathname);
  const services = systemHealth?.services || [];
  const operationalCount = services.filter((s) => s.status === 'Healthy').length;
  const totalCount = services.length;
  const hasHealthData = totalCount > 0;
  const isHealthy = hasHealthData && operationalCount === totalCount;
  const avgLatency = systemHealth?.avgLatency;

  const billingAlerts = useMemo(() => {
    const bh = metrics?.billingHealth;
    if (!bh) return [];
    const items = [];
    if (bh.pastDue > 0) {
      items.push({
        id: 'PAST_DUE',
        title: `${bh.pastDue} clinic${bh.pastDue === 1 ? '' : 's'} past due`,
        description: 'Subscriptions requiring payment follow-up or manual override.',
        status: 'PAST_DUE',
      });
    }
    if (bh.expired > 0) {
      items.push({
        id: 'EXPIRED',
        title: `${bh.expired} expired subscription${bh.expired === 1 ? '' : 's'}`,
        description: 'Trials or billing periods that have ended.',
        status: 'EXPIRED',
      });
    }
    if (bh.cancelled > 0) {
      items.push({
        id: 'CANCELLED',
        title: `${bh.cancelled} cancelled subscription${bh.cancelled === 1 ? '' : 's'}`,
        description: 'Clinics with cancelled subscription plans.',
        status: 'CANCELLED',
      });
    }
    return items;
  }, [metrics]);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await queryClient.invalidateQueries();
    setTimeout(() => setIsRefreshing(false), 350);
  };

  return (
    <header className="h-16 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 px-5 sm:px-8 flex items-center justify-between sticky top-0 z-20 transition-colors">
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          onClick={onToggleMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded-lg text-zinc-500 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50 tracking-tight truncate">
            {pageInfo.title}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:block truncate">
            {pageInfo.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Live System Health Pill */}
        <button
          type="button"
          onClick={() => navigate('/super-admin/system')}
          className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-teal-500/40 transition-colors"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              !hasHealthData
                ? 'bg-zinc-400'
                : isHealthy
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
            }`}
          />
          <span className="tabular-nums">
            {hasHealthData
              ? `API Online${avgLatency ? ` · ${avgLatency}ms` : ''}`
              : 'Checking API'}
          </span>
        </button>

        {!user && (
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium transition-colors shadow-sm"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}

        {/* Sync / Refresh button */}
        <button
          onClick={handleRefreshAll}
          title="Refresh all dashboard data"
          className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing || healthFetching ? 'animate-spin text-teal-600 dark:text-teal-400' : ''}`} />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Billing Health Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            title="Billing health alerts"
            className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {billingAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-zinc-950" />
            )}
          </button>

          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl py-2 z-50 text-left">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-zinc-800">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Billing Health Alerts
                  </span>
                  <span className="text-[11px] text-zinc-400 tabular-nums">
                    {billingAlerts.length} alert{billingAlerts.length === 1 ? '' : 's'}
                  </span>
                </div>
                {billingAlerts.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
                    No billing health alerts reported.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-zinc-800 max-h-72 overflow-y-auto">
                    {billingAlerts.map((alert) => (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => {
                          setShowNotifications(false);
                          navigate(`/super-admin/clinics?status=${alert.status}`);
                        }}
                        className="w-full text-left px-4 py-3 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors"
                      >
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">
                          {alert.title}
                        </p>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-0.5 text-[11px]">
                          {alert.description}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
