import React from 'react';

const STATUS_STYLES = {
  ACTIVE: {
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900',
    label: 'ACTIVE',
  },
  PAID: {
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900',
    label: 'PAID',
  },
  SUCCESS: {
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900',
    label: 'SUCCESS',
  },
  PAST_DUE: {
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-900',
    label: 'PAST_DUE',
  },
  PENDING: {
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-900',
    label: 'PENDING',
  },
  CANCELLED: {
    dot: 'bg-zinc-400',
    pill: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700',
    label: 'CANCELLED',
  },
  EXPIRED: {
    dot: 'bg-rose-500',
    pill: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-900',
    label: 'EXPIRED',
  },
  FAILED: {
    dot: 'bg-rose-500',
    pill: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-900',
    label: 'FAILED',
  },
  SUSPENDED: {
    dot: 'bg-rose-500',
    pill: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-900',
    label: 'Suspended',
  },
  TRIAL: {
    dot: 'bg-sky-500',
    pill: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200/70 dark:border-sky-900',
    label: 'TRIAL',
  },
};

export function StatusBadge({ status, label }) {
  const key = String(status || '').toUpperCase();
  const style = STATUS_STYLES[key] || {
    dot: 'bg-zinc-400',
    pill: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700',
    label: status || '—',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${style.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {label || style.label}
    </span>
  );
}
