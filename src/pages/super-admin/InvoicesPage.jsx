import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  RefreshCw,
  ReceiptText,
  X,
} from 'lucide-react';
import { useSubscriptionInvoices } from '../../hooks/useSuperAdmin';
import { formatCurrency } from '../../utils/formatters';
import { StatusBadge } from '../../components/super-admin/StatusBadge';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { ApiNotice } from '../../components/common/ApiNotice';

const STATUS_OPTIONS = ['ALL', 'PAID', 'ACTIVE', 'PENDING', 'PAST_DUE', 'FAILED', 'CANCELLED', 'REFUNDED'];
const CYCLE_OPTIONS = ['ALL', 'MONTHLY', 'ANNUAL'];

export function InvoicesPage() {
  const [clinicIdFilter, setClinicIdFilter] = useState('');
  const [debouncedClinicId, setDebouncedClinicId] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [cycleFilter, setCycleFilter] = useState('ALL');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setDebouncedClinicId(clinicIdFilter.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, clinicIdFilter]);

  const { data, isLoading, isError, error, refetch, isFetching } = useSubscriptionInvoices({
    clinicId: debouncedClinicId || undefined,
    search: debouncedSearch || undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    billingCycle: cycleFilter !== 'ALL' ? cycleFilter : undefined,
  });

  const rawInvoices = data?.invoices || [];

  const filteredInvoices = useMemo(() => {
    return rawInvoices.filter((inv) => {
      if (statusFilter !== 'ALL' && String(inv.status || '').toUpperCase() !== statusFilter) {
        return false;
      }
      if (
        cycleFilter !== 'ALL' &&
        String(inv.billingCycle || '').toUpperCase() !== cycleFilter
      ) {
        return false;
      }
      if (debouncedClinicId && inv.clinicId && inv.clinicId !== debouncedClinicId) {
        return false;
      }
      if (debouncedSearch) {
        const needle = debouncedSearch.toLowerCase();
        const haystack = [
          inv.id,
          inv.clinicId,
          inv.planName,
          inv.tierKey,
          inv.transactionId,
          inv.clinicName,
          inv.billingCycle,
          inv.currency,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [rawInvoices, statusFilter, cycleFilter, debouncedSearch, debouncedClinicId]);

  const handleExportCsv = () => {
    if (filteredInvoices.length === 0) return;
    const headers = [
      'id',
      'planName',
      'tierKey',
      'billingCycle',
      'amountPaid',
      'currency',
      'status',
      'date',
      'transactionId',
    ];
    const escapeCell = (val) => {
      const str = val === null || val === undefined ? '' : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = filteredInvoices.map((inv) =>
      [
        inv.id,
        inv.planName,
        inv.tierKey,
        inv.billingCycle,
        inv.amountPaid,
        inv.currency,
        inv.status,
        inv.date ? new Date(inv.date).toISOString() : '',
        inv.transactionId,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscription-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters = Boolean(
    debouncedSearch || debouncedClinicId || statusFilter !== 'ALL' || cycleFilter !== 'ALL'
  );

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setClinicIdFilter('');
    setDebouncedClinicId('');
    setStatusFilter('ALL');
    setCycleFilter('ALL');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Billing Invoices
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Subscription payment history and transaction references from /api/subscription/invoices
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredInvoices.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search invoice ID, plan name, tier, or transaction ID..."
            className="w-full pl-8 pr-8 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-44">
          <input
            type="text"
            value={clinicIdFilter}
            onChange={(e) => setClinicIdFilter(e.target.value)}
            placeholder="Clinic ID (optional)"
            aria-label="Filter by Clinic ID"
            className="w-full pl-3 pr-7 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
          />
          {clinicIdFilter && (
            <button
              type="button"
              onClick={() => setClinicIdFilter('')}
              aria-label="Clear clinic ID filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by invoice status"
          className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'ALL' ? 'All statuses' : opt}
            </option>
          ))}
        </select>

        <select
          value={cycleFilter}
          onChange={(e) => setCycleFilter(e.target.value)}
          aria-label="Filter by billing cycle"
          className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
        >
          {CYCLE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'ALL' ? 'All billing cycles' : opt}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="px-3 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {isError && (
        <ApiNotice
          endpoint="/api/subscription/invoices"
          error={error}
          onRetry={refetch}
          isRefreshing={isFetching}
        />
      )}

      {/* Invoices Table */}
      <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={6} cols={8} />
          </div>
        ) : filteredInvoices.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={hasActiveFilters ? 'No matching invoices' : 'No subscription invoices yet'}
            description={
              hasActiveFilters
                ? 'Try clearing your search or status filters to view all returned invoices.'
                : 'Subscription invoice records will appear here once returned by /api/subscription/invoices.'
            }
            actionLabel={hasActiveFilters ? 'Clear filters' : 'Refresh invoices'}
            onAction={hasActiveFilters ? resetFilters : refetch}
            isRefreshing={isFetching}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <th className="py-3 px-4">Invoice ID</th>
                  <th className="py-3 px-4">Plan &amp; Tier</th>
                  <th className="py-3 px-4">Billing Cycle</th>
                  <th className="py-3 px-4 text-right">Amount Paid</th>
                  <th className="py-3 px-4">Currency</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Transaction ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
                {filteredInvoices.map((inv, idx) => {
                  const formattedDate = inv.date
                    ? (() => {
                        const d = new Date(inv.date);
                        return Number.isNaN(d.getTime()) ? String(inv.date) : d.toLocaleDateString();
                      })()
                    : '—';

                  return (
                    <tr
                      key={inv.id || inv.transactionId || idx}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="py-3 px-4 align-middle">
                        <div className="font-mono text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                          {inv.id || '—'}
                        </div>
                        {inv.clinicName && (
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {inv.clinicName}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 align-middle">
                        <div className="font-medium text-zinc-900 dark:text-zinc-100">
                          {inv.planName || '—'}
                        </div>
                        {inv.tierKey && (
                          <span className="inline-block mt-0.5 font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                            {inv.tierKey}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 align-middle text-zinc-700 dark:text-zinc-300 capitalize">
                        {inv.billingCycle ? String(inv.billingCycle).toLowerCase() : '—'}
                      </td>

                      <td className="py-3 px-4 align-middle text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(inv.amountPaid, inv.currency)}
                      </td>

                      <td className="py-3 px-4 align-middle font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                        {inv.currency || '—'}
                      </td>

                      <td className="py-3 px-4 align-middle">
                        <StatusBadge status={inv.status} />
                      </td>

                      <td className="py-3 px-4 align-middle tabular-nums text-zinc-600 dark:text-zinc-400">
                        {formattedDate}
                      </td>

                      <td className="py-3 px-4 align-middle font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                        {inv.transactionId || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default InvoicesPage;
