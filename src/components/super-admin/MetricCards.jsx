import React from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';

const PLAN_ITEMS = [
  { key: 'trial', label: 'Trial', value: 'TRIAL', dot: 'bg-sky-500' },
  { key: 'starter', label: 'Starter', value: 'STARTER', dot: 'bg-slate-500' },
  { key: 'growth', label: 'Growth', value: 'GROWTH', dot: 'bg-teal-500' },
  { key: 'pro', label: 'Pro', value: 'PRO', dot: 'bg-indigo-500' },
  { key: 'enterprise', label: 'Enterprise', value: 'ENTERPRISE', dot: 'bg-amber-500' },
];

const ALERT_ITEMS = [
  { key: 'pastDue', label: 'Past Due', value: 'PAST_DUE', dot: 'bg-amber-500' },
  { key: 'cancelled', label: 'Cancelled', value: 'CANCELLED', dot: 'bg-zinc-400' },
  { key: 'expired', label: 'Expired', value: 'EXPIRED', dot: 'bg-rose-500' },
];

export function MetricCards({ metrics, activeFilters = {}, onSelectFilter }) {
  const hasData = Boolean(metrics);
  const alertsTotal = hasData
    ? (metrics.billingHealth?.pastDue || 0) +
      (metrics.billingHealth?.cancelled || 0) +
      (metrics.billingHealth?.expired || 0)
    : null;

  const isSelected = (plan = 'ALL', status = 'ALL') =>
    (activeFilters.plan || 'ALL') === plan && (activeFilters.status || 'ALL') === status;

  return (
    <div className="space-y-4">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Clinics */}
        <button
          type="button"
          onClick={() => onSelectFilter?.({ plan: 'ALL', status: 'ALL' })}
          className={`group text-left bg-white dark:bg-zinc-900 border rounded-2xl p-5 transition-all shadow-sm hover:shadow-md ${
            isSelected('ALL', 'ALL')
              ? 'border-teal-600 dark:border-teal-500 ring-2 ring-teal-500/20'
              : 'border-slate-200/80 dark:border-zinc-800 hover:border-teal-500/40'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Clinics
            </span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200/70 dark:border-teal-800/70 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            </div>
          </div>
          <div className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums">
            {hasData ? metrics.total.toLocaleString() : '—'}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{hasData ? `${metrics.active} active clinics` : 'No data'}</span>
            <span className="text-[11px] font-medium text-teal-600 dark:text-teal-400">
              Show all
            </span>
          </div>
        </button>

        {/* Active Clinics */}
        <button
          type="button"
          onClick={() => onSelectFilter?.({ plan: 'ALL', status: 'ACTIVE' })}
          className={`group text-left bg-white dark:bg-zinc-900 border rounded-2xl p-5 transition-all shadow-sm hover:shadow-md ${
            activeFilters.status === 'ACTIVE' && (activeFilters.plan || 'ALL') === 'ALL'
              ? 'border-teal-600 dark:border-teal-500 ring-2 ring-teal-500/20'
              : 'border-slate-200/80 dark:border-zinc-800 hover:border-teal-500/40'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Active Clinics
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums">
            {hasData ? metrics.active.toLocaleString() : '—'}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              {hasData && metrics.total > 0
                ? `${Math.round((metrics.active / metrics.total) * 100)}% of total`
                : 'No data'}
            </span>
            <span className="text-[11px] font-medium text-zinc-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              Filter active
            </span>
          </div>
        </button>

        {/* Active Subscriptions */}
        <button
          type="button"
          onClick={() => onSelectFilter?.({ plan: 'ALL', status: 'ACTIVE' })}
          className="group text-left bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-teal-500/40 rounded-2xl p-5 transition-all shadow-sm hover:shadow-md"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Active Subscriptions
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200/70 dark:border-sky-900 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            </div>
          </div>
          <div className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums">
            {hasData ? metrics.activeSubscriptions.toLocaleString() : '—'}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Status: ACTIVE</span>
            <span className="text-[11px] font-medium text-zinc-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              Filter subscribed
            </span>
          </div>
        </button>

        {/* Billing Health Alerts */}
        <button
          type="button"
          onClick={() => onSelectFilter?.({ plan: 'ALL', status: 'PAST_DUE' })}
          className="group text-left bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 hover:border-amber-500/40 rounded-2xl p-5 transition-all shadow-sm hover:shadow-md"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Attention Needed
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-900 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <div className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums">
            {alertsTotal !== null ? alertsTotal.toLocaleString() : '—'}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Past due, expired, cancelled</span>
            <span className="text-[11px] font-medium text-zinc-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              Filter alerts
            </span>
          </div>
        </button>
      </div>

      {/* Clickable Plan Breakdown & Billing Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Plan Breakdown */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Plan Breakdown
              <span className="ml-1.5 font-normal text-zinc-400">· click a tier to filter</span>
            </h3>
            {activeFilters.plan && activeFilters.plan !== 'ALL' && (
              <button
                type="button"
                onClick={() =>
                  onSelectFilter?.({ plan: 'ALL', status: activeFilters.status || 'ALL' })
                }
                className="text-[11px] font-medium text-teal-600 dark:text-teal-400 hover:underline"
              >
                Reset plan
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {PLAN_ITEMS.map((item) => {
              const active = activeFilters.plan === item.value;
              const count = hasData ? metrics.planDistribution?.[item.key] ?? 0 : null;
              const pct =
                hasData && metrics.total > 0 && count !== null
                  ? Math.min(100, Math.round((count / metrics.total) * 100))
                  : 0;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    onSelectFilter?.({
                      plan: active ? 'ALL' : item.value,
                      status: activeFilters.status || 'ALL',
                    })
                  }
                  className={`p-3 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-600/20'
                      : 'bg-slate-50/70 dark:bg-zinc-950/50 border-slate-200/70 dark:border-zinc-800 hover:border-teal-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-medium flex items-center gap-1.5 ${
                        active ? 'text-teal-50' : 'text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? 'bg-white' : item.dot
                        }`}
                      />
                      {item.label}
                    </span>
                    {hasData && (
                      <span
                        className={`text-[10px] tabular-nums ${
                          active ? 'text-teal-100' : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {pct}%
                      </span>
                    )}
                  </div>
                  <span className="text-xl font-semibold tabular-nums mt-1 block">
                    {count !== null ? count.toLocaleString() : '—'}
                  </span>
                  <div
                    className={`mt-2 h-1.5 w-full rounded-full overflow-hidden ${
                      active ? 'bg-white/25' : 'bg-slate-200/80 dark:bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all ${
                        active ? 'bg-white' : 'bg-teal-600 dark:bg-teal-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Billing Health Alerts */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Billing Alerts
              <span className="ml-1.5 font-normal text-zinc-400">· click to filter</span>
            </h3>
            {activeFilters.status && activeFilters.status !== 'ALL' && (
              <button
                type="button"
                onClick={() =>
                  onSelectFilter?.({ plan: activeFilters.plan || 'ALL', status: 'ALL' })
                }
                className="text-[11px] font-medium text-teal-600 dark:text-teal-400 hover:underline"
              >
                Reset status
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {ALERT_ITEMS.map((item) => {
              const active = activeFilters.status === item.value;
              const count = hasData ? metrics.billingHealth?.[item.key] ?? 0 : null;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    onSelectFilter?.({
                      plan: activeFilters.plan || 'ALL',
                      status: active ? 'ALL' : item.value,
                    })
                  }
                  className={`p-3 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-600/20'
                      : 'bg-slate-50/70 dark:bg-zinc-950/50 border-slate-200/70 dark:border-zinc-800 hover:border-teal-500/40'
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium flex items-center gap-1.5 ${
                      active ? 'text-teal-50' : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        active ? 'bg-white' : item.dot
                      }`}
                    />
                    {item.label}
                  </span>
                  <span className="text-xl font-semibold tabular-nums mt-1.5 block">
                    {count !== null ? count.toLocaleString() : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
export default MetricCards;
