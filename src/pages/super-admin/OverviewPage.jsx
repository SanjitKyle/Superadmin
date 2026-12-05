import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight, UserPlus, Layers } from 'lucide-react';
import { usePlatformMetrics } from '../../hooks/useSuperAdmin';
import { MetricCards } from '../../components/super-admin/MetricCards';
import { ClinicsDirectorySection } from '../../components/super-admin/ClinicsDirectorySection';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import { ApiNotice } from '../../components/common/ApiNotice';

export function OverviewPage() {
  const { data: metrics, isLoading, isError, error, refetch, isFetching } = usePlatformMetrics();
  const [filters, setFilters] = useState({
    search: '',
    plan: 'ALL',
    status: 'ALL',
  });

  const handleSelectKpiFilter = ({ plan, status }) => {
    setFilters((prev) => ({
      ...prev,
      plan: plan !== undefined ? plan : prev.plan,
      status: status !== undefined ? status : prev.status,
    }));
  };

  const hasFilters = Boolean(filters.plan !== 'ALL' || filters.status !== 'ALL' || filters.search);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Platform Overview
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Real-time clinic metrics, plan distribution, billing alerts, and live directory
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/super-admin/plans"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-slate-50 dark:bg-zinc-950 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 px-3 py-2 rounded-xl transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-zinc-500" />
            View Plans
          </Link>
          <Link
            to="/super-admin/create-admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-slate-50 dark:bg-zinc-950 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 px-3 py-2 rounded-xl transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-zinc-500" />
            Create Super Admin
          </Link>
          <Link
            to="/super-admin/clinics"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 px-3.5 py-2 rounded-xl transition-colors shadow-sm shadow-teal-600/20"
          >
            Clinics Directory
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {isError && (
        <ApiNotice
          endpoint="GET /api/clinics/stats/metrics"
          error={error}
          onRetry={() => refetch()}
          isRefreshing={isFetching}
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <MetricCards
          metrics={metrics || null}
          activeFilters={filters}
          onSelectFilter={handleSelectKpiFilter}
        />
      )}

      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Clinics &amp; Subscriptions Directory
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Click any KPI card above to filter, or select a clinic row for doctors, patients &amp; invoices
            </p>
          </div>

          {hasFilters && (
            <div className="flex flex-wrap items-center gap-1.5">
              {filters.plan !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setFilters((p) => ({ ...p, plan: 'ALL' }))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 text-white text-[11px] font-medium"
                >
                  Plan: {filters.plan}
                  <X className="w-3 h-3" />
                </button>
              )}
              {filters.status !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setFilters((p) => ({ ...p, status: 'ALL' }))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 text-white text-[11px] font-medium"
                >
                  Status: {filters.status}
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setFilters({ search: '', plan: 'ALL', status: 'ALL' })}
                className="text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 border border-slate-200 dark:border-zinc-800 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        <ClinicsDirectorySection filters={filters} onFilterChange={setFilters} />
      </div>
    </div>
  );
}
export default OverviewPage;
