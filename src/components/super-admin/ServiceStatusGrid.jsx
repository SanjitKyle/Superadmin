import React from 'react';
import { Server, RefreshCw, Clock } from 'lucide-react';
import { EmptyState } from '../common/EmptyState';

export function ServiceStatusGrid({ services = [], onRetry, isRefreshing = false }) {
  const healthyCount = services.filter((s) => s.status === 'Healthy').length;

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Healthy':
        return {
          dot: 'bg-emerald-500',
          pill: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900',
        };
      case 'Degraded':
        return {
          dot: 'bg-amber-500',
          pill: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-900',
        };
      case 'Down':
        return {
          dot: 'bg-rose-500',
          pill: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-900',
        };
      default:
        return {
          dot: 'bg-zinc-400',
          pill: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700',
        };
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Gateway &amp; Service Nodes
            </h3>
            {services.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 tabular-nums">
                {healthyCount}/{services.length} Healthy
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Live HTTP health heartbeats and response latency telemetry
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRetry?.()}
          disabled={isRefreshing || !onRetry}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Checking health...' : 'Check Health'}</span>
        </button>
      </div>

      {services.length === 0 ? (
        <EmptyState
          icon={Server}
          title="No service telemetry available"
          description="Service status will render here once returned by GET /health."
          actionLabel={onRetry ? 'Check health endpoint' : undefined}
          onAction={onRetry}
          isRefreshing={isRefreshing}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {services.map((srv) => {
            const style = getStatusStyle(srv.status);

            return (
              <div
                key={srv.id || srv.port}
                className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                        {srv.name}
                      </h4>
                      {srv.port && (
                        <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                          :{srv.port}
                        </span>
                      )}
                    </div>

                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border flex-shrink-0 ${style.pill}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      {srv.status}
                    </span>
                  </div>

                  {srv.url && (
                    <div className="px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate mb-3">
                      {srv.url}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/70">
                      <span className="text-[10px] text-zinc-400 block">Latency</span>
                      <span className="font-medium font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {srv.latencyMs !== undefined ? `${srv.latencyMs} ms` : '—'}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/70">
                      <span className="text-[10px] text-zinc-400 block">Uptime</span>
                      <span className="font-medium font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {srv.uptime || '—'}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/70">
                      <span className="text-[10px] text-zinc-400 block">Memory</span>
                      <span className="font-medium font-mono text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {srv.memoryUsage || '—'}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/70">
                      <span className="text-[10px] text-zinc-400 block">Error rate</span>
                      <span className="font-medium font-mono text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {srv.errorRate || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {srv.lastPing || '—'}
                  </span>
                  {srv.version && (
                    <span className="font-mono text-[10px] text-zinc-500">
                      {srv.version}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export default ServiceStatusGrid;
