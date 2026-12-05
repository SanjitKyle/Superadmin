import React from 'react';

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-3.5 bg-zinc-200 dark:bg-zinc-800 rounded w-28"></div>
        <div className="w-7 h-7 bg-zinc-100 dark:bg-zinc-800 rounded-lg"></div>
      </div>
      <div className="h-7 bg-zinc-200 dark:bg-zinc-800 rounded w-24 mb-2.5"></div>
      <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded w-36"></div>
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 6 }) {
  return (
    <div className="w-full bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
        <div className="h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg w-64 animate-pulse"></div>
        <div className="h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg w-28 animate-pulse"></div>
      </div>
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800 px-4">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="py-3.5 flex gap-6 items-center animate-pulse">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className="h-3.5 bg-zinc-100 dark:bg-zinc-800 rounded"
                style={{ width: `${Math.max(48, 120 - c * 12)}px` }}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 animate-pulse">
      <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-40 mb-1.5"></div>
      <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded w-56 mb-6"></div>
      <div className="h-64 bg-zinc-100/70 dark:bg-zinc-800/50 rounded-lg"></div>
    </div>
  );
}
