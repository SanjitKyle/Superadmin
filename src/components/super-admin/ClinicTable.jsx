import React, { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
} from '@tanstack/react-table';
import {
  Search,
  Download,
  Eye,
  Sliders,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Building2,
  Power,
  X,
} from 'lucide-react';
import { EmptyState } from '../common/EmptyState';
import { TableSkeleton } from '../common/LoadingSkeleton';
import { StatusBadge } from './StatusBadge';
import {
  formatLimit,
  formatSmsUsage,
  getExpiryInfo,
  formatCurrency,
} from '../../utils/formatters';

function ClinicAvatar({ logo, name }) {
  const initials = (name || 'C')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  if (!logo) {
    return (
      <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200/70 dark:border-teal-800/70 flex items-center justify-center text-xs font-semibold text-teal-700 dark:text-teal-300 flex-shrink-0">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={logo}
      alt={name}
      className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-zinc-800 flex-shrink-0 bg-slate-100 dark:bg-zinc-800"
    />
  );
}

export function ClinicTable({
  data = [],
  meta = { page: 1, limit: 20, total: 0, totalPages: 1 },
  filters = { search: '', plan: 'ALL', status: 'ALL' },
  onFilterChange,
  onPageChange,
  onLimitChange,
  onViewDetails,
  onManageSubscription,
  onToggleStatus,
  onRetry,
  isLoading = false,
  isRefreshing = false,
}) {
  const [sorting, setSorting] = React.useState([]);

  const handleExportCSV = () => {
    if (data.length === 0) return;
    const headers = [
      'ID',
      'Clinic Name',
      'City',
      'State',
      'Created At',
      'Owner Name',
      'Owner Email',
      'Phone',
      'Plan',
      'Billing Cycle',
      'Next Billing Amount',
      'Currency',
      'Subscription Status',
      'Doctors Usage',
      'Patients Usage',
      'SMS Credits',
      'Trial Ends',
      'Period Ends',
      'Account Active',
    ];
    const escapeCell = (val) => {
      const str = val === null || val === undefined ? '' : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = data.map((c) => {
      const sub = c.subscription || {};
      const maxDoc = formatLimit(sub.maxDoctors);
      const maxPat = formatLimit(sub.maxPatients);
      return [
        c.id,
        c.name || '',
        c.city || '',
        c.state || '',
        c.createdAt || '',
        c.ownerName || '',
        c.ownerEmail || '',
        c.phone || '',
        sub.plan || '',
        sub.billingCycle || '',
        sub.nextBillingAmount ?? '',
        sub.currency || '',
        sub.status || '',
        `${c.doctorCount ?? '—'} / ${maxDoc}`,
        `${c.patientCount ?? '—'} / ${maxPat}`,
        formatSmsUsage(sub.smsCreditsUsed, sub.smsCreditsLimit),
        sub.trialEndsAt || '',
        sub.currentPeriodEnd || '',
        c.isActive ? 'Active' : 'Suspended',
      ].map(escapeCell);
    });

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clinics_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 font-medium text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Clinic Info
            <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        cell: ({ row }) => {
          const clinic = row.original;
          const location = [clinic.city, clinic.state].filter(Boolean).join(', ');
          const created = clinic.createdAt
            ? (() => {
                const d = new Date(clinic.createdAt);
                return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString();
              })()
            : null;
          return (
            <div className="flex items-center gap-3">
              <ClinicAvatar logo={clinic.logo} name={clinic.name} />
              <div className="min-w-0">
                <span className="font-medium text-xs text-zinc-950 dark:text-zinc-50 truncate block max-w-[190px]">
                  {clinic.name}
                </span>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {location || '—'}
                </p>
                {created && (
                  <p className="text-[10px] text-zinc-400 tabular-nums">
                    Joined {created}
                  </p>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'ownerName',
        header: () => (
          <span className="font-medium text-xs text-zinc-500 dark:text-zinc-400">
            Owner Contact
          </span>
        ),
        cell: ({ row }) => {
          const clinic = row.original;
          return (
            <div className="text-xs">
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                {clinic.ownerName || '—'}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {clinic.ownerEmail || '—'}
              </p>
              {clinic.phone && (
                <p className="text-[11px] text-zinc-400 font-mono tabular-nums">
                  {clinic.phone}
                </p>
              )}
            </div>
          );
        },
      },
      {
        id: 'subscriptionPlan',
        header: () => (
          <span className="font-medium text-xs text-zinc-500 dark:text-zinc-400">
            Subscription Plan
          </span>
        ),
        cell: ({ row }) => {
          const sub = row.original.subscription || {};
          return (
            <div className="text-xs space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                  {sub.plan || '—'}
                </span>
                {sub.billingCycle && (
                  <span className="text-[10px] text-zinc-400 font-mono uppercase">
                    {sub.billingCycle}
                  </span>
                )}
              </div>
              {sub.nextBillingAmount != null && (
                <p className="text-[11px] font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                  {formatCurrency(sub.nextBillingAmount, sub.currency)}
                  <span className="text-[10px] text-zinc-400 font-normal ml-1">
                    {sub.currency || ''}
                  </span>
                </p>
              )}
            </div>
          );
        },
      },
      {
        id: 'usageVsLimits',
        header: () => (
          <span className="font-medium text-xs text-zinc-500 dark:text-zinc-400">
            Usage vs Limits
          </span>
        ),
        cell: ({ row }) => {
          const clinic = row.original;
          const sub = clinic.subscription || {};
          const docCount = clinic.doctorCount;
          const patCount = clinic.patientCount;

          const docDisplay =
            docCount !== null && docCount !== undefined
              ? Number(docCount).toLocaleString()
              : '—';
          const patDisplay =
            patCount !== null && patCount !== undefined
              ? Number(patCount).toLocaleString()
              : '—';

          const maxDocsDisplay = formatLimit(sub.maxDoctors);
          const maxPatientsDisplay = formatLimit(sub.maxPatients);

          const docPct =
            typeof docCount === 'number' && typeof sub.maxDoctors === 'number' && sub.maxDoctors > 0
              ? Math.min(100, Math.round((docCount / sub.maxDoctors) * 100))
              : null;
          const patPct =
            typeof patCount === 'number' && typeof sub.maxPatients === 'number' && sub.maxPatients > 0
              ? Math.min(100, Math.round((patCount / sub.maxPatients) * 100))
              : null;

          return (
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums space-y-1.5 min-w-[140px]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span>Doctors</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {docDisplay} / {maxDocsDisplay}
                  </span>
                </div>
                {docPct !== null && (
                  <div className="mt-0.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        docPct >= 90 ? 'bg-rose-500' : docPct >= 75 ? 'bg-amber-500' : 'bg-teal-600 dark:bg-teal-400'
                      }`}
                      style={{ width: `${docPct}%` }}
                    />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span>Patients</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {patDisplay} / {maxPatientsDisplay}
                  </span>
                </div>
                {patPct !== null && (
                  <div className="mt-0.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        patPct >= 90 ? 'bg-rose-500' : patPct >= 75 ? 'bg-amber-500' : 'bg-teal-600 dark:bg-teal-400'
                      }`}
                      style={{ width: `${patPct}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span>SMS</span>
                <span className="text-zinc-700 dark:text-zinc-300">
                  {formatSmsUsage(sub.smsCreditsUsed, sub.smsCreditsLimit)}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        id: 'subscriptionStatus',
        header: () => (
          <span className="font-medium text-xs text-zinc-500 dark:text-zinc-400">
            Status &amp; Expiry
          </span>
        ),
        cell: ({ row }) => {
          const sub = row.original.subscription || {};
          const expiry = getExpiryInfo(sub.trialEndsAt, sub.currentPeriodEnd, sub.plan);
          return (
            <div className="space-y-1 text-xs tabular-nums">
              <StatusBadge status={sub.status} />
              {expiry.label !== '—' && (
                <div>
                  <span className="text-[11px] text-zinc-700 dark:text-zinc-300 block">
                    {expiry.label}
                  </span>
                  {expiry.countdown && (
                    <span
                      className={`text-[10px] font-medium block ${
                        expiry.isExpired
                          ? 'text-rose-600 dark:text-rose-400'
                          : expiry.isExpiringSoon
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {expiry.kind}: {expiry.countdown}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: 'accountStatus',
        header: () => (
          <span className="font-medium text-xs text-zinc-500 dark:text-zinc-400">
            Account
          </span>
        ),
        cell: ({ row }) => {
          const clinic = row.original;
          return (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStatus(clinic);
              }}
              title={clinic.isActive ? 'Click to suspend clinic' : 'Click to activate clinic'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                clinic.isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-900 hover:bg-rose-100 dark:hover:bg-rose-950/60'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  clinic.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              {clinic.isActive ? 'Active' : 'Suspended'}
            </button>
          );
        },
      },
      {
        id: 'actions',
        header: () => (
          <span className="font-medium text-xs text-zinc-500 dark:text-zinc-400 text-right block">
            Actions
          </span>
        ),
        cell: ({ row }) => {
          const clinic = row.original;
          return (
            <div
              className="flex items-center justify-end gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onViewDetails(clinic)}
                title="View Clinic Details"
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onManageSubscription(clinic)}
                title="Edit Subscription"
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Sliders className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToggleStatus(clinic)}
                title={clinic.isActive ? 'Suspend Clinic' : 'Activate Clinic'}
                className={`p-1.5 rounded-lg transition-colors ${
                  clinic.isActive
                    ? 'text-zinc-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                    : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        },
      },
    ],
    [onViewDetails, onManageSubscription, onToggleStatus]
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    pageCount: meta?.totalPages || 1,
  });

  const currentPage = meta?.page || 1;
  const totalPages = meta?.totalPages || 1;
  const totalCount = meta?.total ?? data.length;

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex-1 flex flex-col sm:flex-row items-center gap-2.5">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search clinic name, owner email, or phone..."
              value={filters.search || ''}
              onChange={(e) => onFilterChange?.({ search: e.target.value })}
              className="w-full pl-8 pr-8 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFilterChange?.({ search: '' })}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filters.plan || 'ALL'}
              onChange={(e) => onFilterChange?.({ plan: e.target.value })}
              className="px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-700 dark:text-zinc-300 font-medium focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            >
              <option value="ALL">All plans</option>
              <option value="TRIAL">TRIAL</option>
              <option value="STARTER">STARTER</option>
              <option value="GROWTH">GROWTH</option>
              <option value="PRO">PRO</option>
              <option value="ENTERPRISE">ENTERPRISE</option>
            </select>

            <select
              value={filters.status || 'ALL'}
              onChange={(e) => onFilterChange?.({ status: e.target.value })}
              className="px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-700 dark:text-zinc-300 font-medium focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PAST_DUE">PAST_DUE</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="EXPIRED">EXPIRED</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={data.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors self-start md:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-zinc-400" />
          Export CSV
        </button>
      </div>

      {/* Loading / Empty / Table */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={7} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No clinics found"
          description={
            filters.search || filters.plan !== 'ALL' || filters.status !== 'ALL'
              ? 'No clinics match the active search or filter criteria.'
              : 'Clinics and subscription details will appear here once returned by GET /api/clinics.'
          }
          actionLabel={
            filters.search || filters.plan !== 'ALL' || filters.status !== 'ALL'
              ? 'Clear filters'
              : onRetry
                ? 'Refresh clinics'
                : undefined
          }
          onAction={
            filters.search || filters.plan !== 'ALL' || filters.status !== 'ALL'
              ? () => onFilterChange?.({ search: '', plan: 'ALL', status: 'ALL' })
              : onRetry
          }
          isRefreshing={isRefreshing}
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    className="border-b border-slate-200/70 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50"
                  >
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="py-3 px-4 text-xs font-medium text-zinc-500">
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onViewDetails?.(row.original)}
                    className="hover:bg-teal-50/35 dark:hover:bg-teal-950/20 transition-colors cursor-pointer"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="py-3 px-4 text-xs align-top">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Server Pagination */}
          <div className="px-4 py-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500">
            <div className="flex items-center gap-3 tabular-nums">
              <span>
                {totalCount} {totalCount === 1 ? 'clinic' : 'clinics'}
              </span>
              <span className="hidden md:inline text-[11px] text-zinc-400">
                · Click a row to view doctors, patients &amp; invoices
              </span>
              {onLimitChange && (
                <select
                  value={meta?.limit || 20}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  className="px-2 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-[11px] text-zinc-700 dark:text-zinc-300"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPageChange?.(currentPage - 1)}
                disabled={currentPage <= 1}
                className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 disabled:opacity-40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs tabular-nums">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => onPageChange?.(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 disabled:opacity-40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default ClinicTable;
