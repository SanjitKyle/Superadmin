import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Calendar,
  UserCheck,
  Mail,
  Phone,
  Sliders,
  Power,
  Globe,
  Stethoscope,
  Users,
  ReceiptText,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { TableSkeleton } from '../common/LoadingSkeleton';
import { ApiNotice } from '../common/ApiNotice';
import {
  useClinicDetail,
  useClinicDoctors,
  useClinicPatients,
  useSubscriptionInvoices,
} from '../../hooks/useSuperAdmin';
import {
  formatLimit,
  formatSmsUsage,
  getExpiryInfo,
  formatCurrency,
} from '../../utils/formatters';

export function ClinicDetailDrawer({
  clinic,
  isOpen,
  onClose,
  onManageSubscription,
  onToggleStatus,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [docPage, setDocPage] = useState(1);
  const [patPage, setPatPage] = useState(1);

  const clinicId = clinic?.id || '';

  useEffect(() => {
    setActiveTab('overview');
    setDocPage(1);
    setPatPage(1);
  }, [clinicId, isOpen]);

  const detailQuery = useClinicDetail(clinicId, isOpen);
  const resolvedClinic = detailQuery.data || clinic;

  const doctorsQuery = useClinicDoctors(
    clinicId,
    { page: docPage, limit: 20 },
    isOpen && activeTab === 'doctors'
  );

  const patientsQuery = useClinicPatients(
    clinicId,
    { page: patPage, limit: 20 },
    isOpen && activeTab === 'patients'
  );

  const invoicesQuery = useSubscriptionInvoices({
    clinicId,
    enabled: isOpen && activeTab === 'invoices',
  });

  if (!isOpen || !resolvedClinic) return null;

  const initials = (resolvedClinic.name || 'C')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const sub = resolvedClinic.subscription || {};
  const expiry = getExpiryInfo(sub.trialEndsAt, sub.currentPeriodEnd, sub.plan);

  const smsUsed = sub.smsCreditsUsed ?? 0;
  const smsLimit = sub.smsCreditsLimit ?? 0;
  const smsPct = smsLimit > 0 ? Math.min(100, (smsUsed / smsLimit) * 100) : 0;

  const doctorCount = resolvedClinic.doctorCount;
  const patientCount = resolvedClinic.patientCount;

  const tabs = [
    { id: 'overview', label: 'Overview & Subscription', icon: Building2 },
    {
      id: 'doctors',
      label:
        doctorCount !== null && doctorCount !== undefined
          ? `Doctors (${Number(doctorCount).toLocaleString()})`
          : 'Doctors',
      icon: Stethoscope,
    },
    {
      id: 'patients',
      label:
        patientCount !== null && patientCount !== undefined
          ? `Patients (${Number(patientCount).toLocaleString()})`
          : 'Patients',
      icon: Users,
    },
    { id: 'invoices', label: 'Billing Invoices', icon: ReceiptText },
  ];

  const doctors = doctorsQuery.data?.doctors || [];
  const doctorsMeta = doctorsQuery.data?.meta || { page: docPage, totalPages: 1, total: 0 };

  const patients = patientsQuery.data?.patients || [];
  const patientsMeta = patientsQuery.data?.meta || { page: patPage, totalPages: 1, total: 0 };

  const invoices = invoicesQuery.data?.invoices || [];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white dark:bg-zinc-950 shadow-2xl flex flex-col h-full border-l border-zinc-200 dark:border-zinc-800">
          {/* Header */}
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              {resolvedClinic.logo ? (
                <img
                  src={resolvedClinic.logo}
                  alt={resolvedClinic.name}
                  className="w-10 h-10 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800 flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex-shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                  {resolvedClinic.name}
                </h2>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500">
                  {(resolvedClinic.city || resolvedClinic.state) && (
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3" />
                      {[resolvedClinic.city, resolvedClinic.state].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {resolvedClinic.id && (
                    <span className="font-mono text-[11px] text-zinc-400 truncate">
                      {resolvedClinic.id}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drilldown Tabs */}
          <div className="px-6 pt-3 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                    active
                      ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                      : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {activeTab === 'overview' && (
              <>
                {detailQuery.isError && (
                  <ApiNotice
                    endpoint={`GET /api/clinics/${clinicId}`}
                    error={detailQuery.error}
                    onRetry={() => detailQuery.refetch()}
                    isRefreshing={detailQuery.isFetching}
                  />
                )}

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onManageSubscription(resolvedClinic)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    Manage Subscription
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleStatus(resolvedClinic)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      resolvedClinic.isActive
                        ? 'border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                        : 'border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {resolvedClinic.isActive ? 'Suspend Clinic' : 'Activate Clinic'}
                  </button>
                </div>

                {/* Owner & Location Details */}
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-3">
                  <h4 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Owner &amp; Clinic Profile
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                      <UserCheck className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                      <span className="font-medium truncate">{resolvedClinic.ownerName || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                      <Mail className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                      <span className="truncate">{resolvedClinic.ownerEmail || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                      <Phone className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                      <span className="font-mono tabular-nums">{resolvedClinic.phone || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                      <span className="tabular-nums">
                        {resolvedClinic.createdAt
                          ? `Created ${new Date(resolvedClinic.createdAt).toLocaleDateString()}`
                          : '—'}
                      </span>
                    </div>
                    {resolvedClinic.website && (
                      <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 sm:col-span-2">
                        <Globe className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                        <span className="font-mono truncate">{resolvedClinic.website}</span>
                      </div>
                    )}
                  </div>
                  {resolvedClinic.address && (
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                      {resolvedClinic.address}
                    </p>
                  )}
                </div>

                {/* Subscription & Quotas */}
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Subscription &amp; Usage
                    </h4>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={sub.status} />
                      <StatusBadge
                        status={resolvedClinic.isActive ? 'ACTIVE' : 'SUSPENDED'}
                        label={resolvedClinic.isActive ? 'Account Active' : 'Account Suspended'}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[11px] text-zinc-400 block">Plan &amp; Cycle</span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {sub.plan || '—'}
                        {sub.billingCycle ? ` · ${sub.billingCycle}` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-400 block">Next Billing Amount</span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {formatCurrency(sub.nextBillingAmount, sub.currency)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-400 block">Trial Ends At</span>
                      <span className="text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {sub.trialEndsAt ? new Date(sub.trialEndsAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-400 block">Current Period End</span>
                      <span className="text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {sub.currentPeriodEnd
                          ? new Date(sub.currentPeriodEnd).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </div>

                  {expiry.countdown && (
                    <div className="text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between">
                      <span className="text-zinc-500">{expiry.kind} status</span>
                      <span
                        className={`font-medium tabular-nums ${
                          expiry.isExpired
                            ? 'text-rose-600 dark:text-rose-400'
                            : expiry.isExpiringSoon
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {expiry.countdown}
                      </span>
                    </div>
                  )}

                  {/* Usage vs Limits */}
                  <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                    <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800">
                      <span className="text-[10px] text-zinc-400 block">Doctors Used / Max</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {doctorCount ?? '—'} / {formatLimit(sub.maxDoctors)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800">
                      <span className="text-[10px] text-zinc-400 block">Patients Used / Max</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {patientCount ?? '—'} / {formatLimit(sub.maxPatients)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800">
                      <span className="text-[10px] text-zinc-400 block">Max Staff</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {formatLimit(sub.maxStaff)}
                      </span>
                    </div>
                  </div>

                  {/* SMS Credits Usage */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-zinc-600 dark:text-zinc-400 font-medium">
                        SMS Credits Used
                      </span>
                      <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {formatSmsUsage(sub.smsCreditsUsed, sub.smsCreditsLimit)}
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-zinc-900 dark:bg-zinc-100 h-full rounded-full"
                        style={{ width: `${smsPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'doctors' && (
              <div className="space-y-4">
                {doctorsQuery.isError && (
                  <ApiNotice
                    endpoint={`GET /api/doctors?clinicId=${clinicId}`}
                    error={doctorsQuery.error}
                    onRetry={() => doctorsQuery.refetch()}
                    isRefreshing={doctorsQuery.isFetching}
                  />
                )}

                {doctorsQuery.isLoading ? (
                  <TableSkeleton rows={5} cols={4} />
                ) : doctors.length === 0 ? (
                  <EmptyState
                    icon={Stethoscope}
                    title="No doctors registered"
                    description="Doctors associated with this clinic will appear here."
                    actionLabel="Refresh doctors"
                    onAction={() => doctorsQuery.refetch()}
                    isRefreshing={doctorsQuery.isFetching}
                  />
                ) : (
                  <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-[11px] font-medium text-zinc-500">
                          <th className="py-2.5 px-3">Doctor</th>
                          <th className="py-2.5 px-3">Specialization</th>
                          <th className="py-2.5 px-3">Contact</th>
                          <th className="py-2.5 px-3 text-right">Fee</th>
                          <th className="py-2.5 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
                        {doctors.map((doc) => (
                          <tr key={doc.id || doc.email} className="hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40">
                            <td className="py-2.5 px-3 font-medium text-zinc-900 dark:text-zinc-100">
                              {doc.name}
                            </td>
                            <td className="py-2.5 px-3 text-zinc-600 dark:text-zinc-400">
                              {doc.specialization || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-zinc-500">
                              <div>{doc.email || '—'}</div>
                              {doc.phone && <div className="font-mono text-zinc-400">{doc.phone}</div>}
                            </td>
                            <td className="py-2.5 px-3 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                              {doc.consultationFee != null ? formatCurrency(doc.consultationFee, sub.currency) : '—'}
                            </td>
                            <td className="py-2.5 px-3">
                              <StatusBadge status={doc.status} label={doc.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {doctorsMeta.totalPages > 1 && (
                      <div className="px-3 py-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                        <span className="tabular-nums">{doctorsMeta.total} total</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDocPage((p) => Math.max(1, p - 1))}
                            disabled={docPage <= 1}
                            className="p-1 rounded border border-zinc-200 dark:border-zinc-800 disabled:opacity-40"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="tabular-nums">
                            {doctorsMeta.page} / {doctorsMeta.totalPages}
                          </span>
                          <button
                            type="button"
                            onClick={() => setDocPage((p) => Math.min(doctorsMeta.totalPages, p + 1))}
                            disabled={docPage >= doctorsMeta.totalPages}
                            className="p-1 rounded border border-zinc-200 dark:border-zinc-800 disabled:opacity-40"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'patients' && (
              <div className="space-y-4">
                {patientsQuery.isError && (
                  <ApiNotice
                    endpoint={`GET /api/patients?clinicId=${clinicId}`}
                    error={patientsQuery.error}
                    onRetry={() => patientsQuery.refetch()}
                    isRefreshing={patientsQuery.isFetching}
                  />
                )}

                {patientsQuery.isLoading ? (
                  <TableSkeleton rows={5} cols={4} />
                ) : patients.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No patients found"
                    description="Registered patients for this clinic will appear here."
                    actionLabel="Refresh patients"
                    onAction={() => patientsQuery.refetch()}
                    isRefreshing={patientsQuery.isFetching}
                  />
                ) : (
                  <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-[11px] font-medium text-zinc-500">
                          <th className="py-2.5 px-3">Patient</th>
                          <th className="py-2.5 px-3">UHID</th>
                          <th className="py-2.5 px-3">Contact</th>
                          <th className="py-2.5 px-3">Demographics</th>
                          <th className="py-2.5 px-3">Registered</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
                        {patients.map((pat) => (
                          <tr key={pat.id} className="hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40">
                            <td className="py-2.5 px-3 font-medium text-zinc-900 dark:text-zinc-100">
                              {pat.name}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-500">
                              {pat.uhid || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-zinc-500">
                              <div className="font-mono">{pat.phone || '—'}</div>
                              {pat.email && <div className="text-zinc-400">{pat.email}</div>}
                            </td>
                            <td className="py-2.5 px-3 text-zinc-600 dark:text-zinc-400">
                              {[pat.gender, pat.age ? `${pat.age}y` : null].filter(Boolean).join(' · ') || '—'}
                            </td>
                            <td className="py-2.5 px-3 tabular-nums text-zinc-500">
                              {pat.createdAt ? new Date(pat.createdAt).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {patientsMeta.totalPages > 1 && (
                      <div className="px-3 py-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                        <span className="tabular-nums">{patientsMeta.total} total</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPatPage((p) => Math.max(1, p - 1))}
                            disabled={patPage <= 1}
                            className="p-1 rounded border border-zinc-200 dark:border-zinc-800 disabled:opacity-40"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="tabular-nums">
                            {patientsMeta.page} / {patientsMeta.totalPages}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPatPage((p) => Math.min(patientsMeta.totalPages, p + 1))}
                            disabled={patPage >= patientsMeta.totalPages}
                            className="p-1 rounded border border-zinc-200 dark:border-zinc-800 disabled:opacity-40"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'invoices' && (
              <div className="space-y-4">
                {invoicesQuery.isError && (
                  <ApiNotice
                    endpoint={`GET /api/subscription/invoices?clinicId=${clinicId}`}
                    error={invoicesQuery.error}
                    onRetry={() => invoicesQuery.refetch()}
                    isRefreshing={invoicesQuery.isFetching}
                  />
                )}

                {invoicesQuery.isLoading ? (
                  <TableSkeleton rows={4} cols={4} />
                ) : invoices.length === 0 ? (
                  <EmptyState
                    icon={ReceiptText}
                    title="No billing invoices"
                    description="Subscription invoices for this clinic will appear here."
                    actionLabel="Refresh invoices"
                    onAction={() => invoicesQuery.refetch()}
                    isRefreshing={invoicesQuery.isFetching}
                  />
                ) : (
                  <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-[11px] font-medium text-zinc-500">
                          <th className="py-2.5 px-3">Plan / ID</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Transaction ID</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
                        {invoices.map((inv, idx) => (
                          <tr key={inv.id || inv.transactionId || idx}>
                            <td className="py-2.5 px-3">
                              <div className="font-medium text-zinc-900 dark:text-zinc-100">
                                {inv.planName}
                              </div>
                              <div className="font-mono text-[10px] text-zinc-400">
                                {inv.id || '—'}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-right font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                              {formatCurrency(inv.amountPaid, inv.currency)}
                            </td>
                            <td className="py-2.5 px-3">
                              <StatusBadge status={inv.status} />
                            </td>
                            <td className="py-2.5 px-3 tabular-nums text-zinc-500">
                              {inv.date ? new Date(inv.date).toLocaleDateString() : '—'}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-500">
                              {inv.transactionId || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default ClinicDetailDrawer;
