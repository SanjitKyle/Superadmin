import React, { useState, useEffect } from 'react';
import { X, Sliders } from 'lucide-react';
import {
  useUpdateClinicSubscription,
  useUpdateClinicStatus,
} from '../../hooks/useSuperAdmin';

const PLAN_OPTIONS = ['TRIAL', 'STARTER', 'GROWTH', 'PRO', 'ENTERPRISE'];
const STATUS_OPTIONS = ['ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED'];

function toDateInputValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function addDaysToBase(baseIso, days) {
  const now = new Date();
  const base = baseIso ? new Date(baseIso) : now;
  const start = Number.isNaN(base.getTime()) || base < now ? now : base;
  const next = new Date(start);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

function addMonthsToBase(baseIso, months) {
  const now = new Date();
  const base = baseIso ? new Date(baseIso) : now;
  const start = Number.isNaN(base.getTime()) || base < now ? now : base;
  const next = new Date(start);
  next.setMonth(next.getMonth() + months);
  return next.toISOString().slice(0, 10);
}

export function ManageSubscriptionModal({ clinic, isOpen, onClose }) {
  const updateSubMutation = useUpdateClinicSubscription();
  const updateStatusMutation = useUpdateClinicStatus();

  const [plan, setPlan] = useState('TRIAL');
  const [status, setStatus] = useState('ACTIVE');
  const [trialEndsAt, setTrialEndsAt] = useState('');
  const [currentPeriodEnd, setCurrentPeriodEnd] = useState('');

  useEffect(() => {
    if (clinic) {
      const sub = clinic.subscription || {};
      setPlan(sub.plan || 'TRIAL');
      setStatus(sub.status || 'ACTIVE');
      setTrialEndsAt(toDateInputValue(sub.trialEndsAt));
      setCurrentPeriodEnd(toDateInputValue(sub.currentPeriodEnd));
    }
  }, [clinic]);

  if (!isOpen || !clinic) return null;

  const applyOneMonthTrial = () => {
    setPlan('TRIAL');
    setStatus('ACTIVE');
    setTrialEndsAt(addMonthsToBase(trialEndsAt || clinic.subscription?.trialEndsAt, 1));
  };

  const applyTwoMonthsFreeGrowth = () => {
    setPlan('GROWTH');
    setStatus('ACTIVE');
    setCurrentPeriodEnd(addMonthsToBase(currentPeriodEnd || clinic.subscription?.currentPeriodEnd, 2));
  };

  const applyMarkActive = () => {
    setStatus('ACTIVE');
  };

  const applyExtendPeriod = (months) => {
    setStatus('ACTIVE');
    setCurrentPeriodEnd(addMonthsToBase(currentPeriodEnd || clinic.subscription?.currentPeriodEnd, months));
  };

  const applyUpgrade = (targetPlan) => {
    setPlan(targetPlan);
    setStatus('ACTIVE');
    if (!currentPeriodEnd) {
      setCurrentPeriodEnd(addMonthsToBase(null, 1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateSubMutation.mutateAsync({
        clinicId: clinic.id,
        payload: {
          plan,
          status,
          trialEndsAt: trialEndsAt ? new Date(`${trialEndsAt}T23:59:59.000Z`).toISOString() : null,
          currentPeriodEnd: currentPeriodEnd
            ? new Date(`${currentPeriodEnd}T23:59:59.000Z`).toISOString()
            : null,
        },
      });
      onClose();
    } catch {
      // handled in mutation onError
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative bg-white dark:bg-zinc-950 rounded-xl max-w-lg w-full p-5 shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Manage Subscription
              </h3>
              <p className="text-xs text-zinc-500">{clinic.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pt-4 space-y-4">
          {/* Quick-Action Presets */}
          <div>
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2 block">
              Quick Presets
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={applyOneMonthTrial}
                className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                +1 Month Trial
              </button>
              <button
                type="button"
                onClick={applyTwoMonthsFreeGrowth}
                className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                +2 Months Free Growth
              </button>
              <button
                type="button"
                onClick={applyMarkActive}
                className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Mark Active
              </button>
              <button
                type="button"
                onClick={() => applyExtendPeriod(1)}
                className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Extend Period +1 Month
              </button>
              <button
                type="button"
                onClick={() => applyUpgrade('PRO')}
                className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Upgrade to Pro
              </button>
              <button
                type="button"
                onClick={() => applyUpgrade('ENTERPRISE')}
                className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Upgrade to Enterprise
              </button>
              <button
                type="button"
                disabled={updateStatusMutation.isPending}
                onClick={async () => {
                  try {
                    await updateStatusMutation.mutateAsync({
                      clinicId: clinic.id,
                      isActive: !clinic.isActive,
                    });
                  } catch {
                    // handled in mutation onError
                  }
                }}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors disabled:opacity-50 ${
                  clinic.isActive
                    ? 'border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50'
                    : 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/50'
                }`}
              >
                {updateStatusMutation.isPending
                  ? 'Updating...'
                  : clinic.isActive
                    ? 'Suspend Account'
                    : 'Reactivate Account'}
              </button>
            </div>
          </div>

          {/* Plan Selection */}
          <div>
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5 block">
              Plan Tier
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {PLAN_OPTIONS.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPlan(p)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition-colors ${
                    plan === p
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'border-slate-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Status Selection */}
          <div>
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5 block">
              Subscription Status
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {STATUS_OPTIONS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition-colors ${
                    status === s
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'border-slate-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Trial Ends At
                </label>
                {trialEndsAt && (
                  <button
                    type="button"
                    onClick={() => setTrialEndsAt('')}
                    className="text-[11px] text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    Clear (null)
                  </button>
                )}
              </div>
              <input
                type="date"
                value={trialEndsAt}
                onChange={(e) => setTrialEndsAt(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Current Period End
                </label>
                {currentPeriodEnd && (
                  <button
                    type="button"
                    onClick={() => setCurrentPeriodEnd('')}
                    className="text-[11px] text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    Clear (null)
                  </button>
                )}
              </div>
              <input
                type="date"
                value={currentPeriodEnd}
                onChange={(e) => setCurrentPeriodEnd(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 tabular-nums"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-3 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateSubMutation.isPending}
              className="flex-1 py-2 px-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20"
            >
              {updateSubMutation.isPending ? 'Saving...' : 'Save Subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
