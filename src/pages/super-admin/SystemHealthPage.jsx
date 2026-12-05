import React from 'react';
import { useSystemHealth } from '../../hooks/useSuperAdmin';
import { ServiceStatusGrid } from '../../components/super-admin/ServiceStatusGrid';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import { ApiNotice } from '../../components/common/ApiNotice';
import { Server, Activity, Zap } from 'lucide-react';

export function SystemHealthPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useSystemHealth();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  const services = data?.services || [];
  const overallStatus = data?.overallStatus || null;
  const avgLatency = data?.avgLatency ?? null;
  const healthyCount = services.filter((s) => s.status === 'Healthy').length;
  const hasServices = services.length > 0;

  return (
    <div className="space-y-6">
      {isError && (
        <ApiNotice
          endpoint="GET /health"
          error={error}
          onRetry={() => refetch()}
          isRefreshing={isFetching}
        />
      )}

      {/* Telemetry Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Operational Nodes
            </span>
            <p className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1 tabular-nums">
              {hasServices ? `${healthyCount} / ${services.length}` : '—'}
            </p>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              {hasServices ? 'Microservice endpoints active' : 'No telemetry reported'}
            </span>
          </div>
          <Server className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Average Latency
            </span>
            <p className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1 tabular-nums">
              {avgLatency !== null && avgLatency !== undefined ? `${avgLatency} ms` : '—'}
            </p>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Mean response time
            </span>
          </div>
          <Zap className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Cluster Status
            </span>
            <p className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
              {overallStatus || '—'}
            </p>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Auto-refreshes every 30s
            </span>
          </div>
          <Activity className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
        </div>
      </div>

      {/* Microservice Grid */}
      <ServiceStatusGrid
        services={services}
        onRetry={() => refetch()}
        isRefreshing={isFetching}
      />
    </div>
  );
}
