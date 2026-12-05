import React, { useState } from 'react';
import {
  Layers,
  Check,
  X,
  Stethoscope,
  Users,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { useSubscriptionPlans } from '../../hooks/useSuperAdmin';
import { formatLimit, formatCurrency } from '../../utils/formatters';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { ApiNotice } from '../../components/common/ApiNotice';

export function PlansPage() {
  const [currency, setCurrency] = useState('INR');
  const [billingCycle, setBillingCycle] = useState('monthly');

  const query = useSubscriptionPlans();
  const plans = Array.isArray(query.plans)
    ? query.plans
    : Array.isArray(query.data)
      ? query.data
      : [];

  const { isLoading, isError, error, refetch, isFetching } = query;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Subscriptions &amp; Plans
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Reference SaaS tiers, INR/USD pricing, and resource limits from the live catalog
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-sm">
            {['INR', 'USD'].map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {code === 'INR' ? 'INR (₹)' : 'USD ($)'}
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-sm">
            {[
              { id: 'monthly', label: 'Monthly' },
              { id: 'annual', label: 'Annual' },
            ].map((cycle) => {
              const active = billingCycle === cycle.id;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  onClick={() => setBillingCycle(cycle.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {cycle.label}
                </button>
              );
            })}
          </div>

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

      {isError && (
        <ApiNotice
          endpoint="/api/subscription/plans"
          error={error}
          onRetry={refetch}
          isRefreshing={isFetching}
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <EmptyState
            icon={Layers}
            title="No subscription plans available"
            description="Plan tiers will appear here once returned by /api/subscription/plans."
            actionLabel="Retry fetch"
            onAction={refetch}
            isRefreshing={isFetching}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const currencyKey = currency.toLowerCase();
            const pricingTier = plan.pricing?.[currencyKey] || {};
            const displayMonthly =
              billingCycle === 'annual'
                ? pricingTier.annualMonthly ?? pricingTier.monthly
                : pricingTier.monthly;
            const annualTotal = pricingTier.annualTotal;
            const badge = plan.badgeText || (plan.popular ? 'Most Popular' : null);

            const features =
              Array.isArray(plan.featureList) && plan.featureList.length > 0
                ? plan.featureList
                : Array.isArray(plan.features)
                  ? plan.features.map((text) =>
                      typeof text === 'string' ? { text, included: true } : text
                    )
                  : [];

            return (
              <div
                key={plan.id || plan.tierKey}
                className={`flex flex-col rounded-2xl border bg-white dark:bg-zinc-900 p-6 transition-all shadow-sm ${
                  plan.popular
                    ? 'border-teal-600 dark:border-teal-500 ring-2 ring-teal-500/20 shadow-md'
                    : 'border-slate-200/80 dark:border-zinc-800 hover:border-teal-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800/60">
                      {plan.tierKey || 'TIER'}
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                      {plan.name || 'Unnamed Plan'}
                    </h3>
                    {plan.subtitle && (
                      <p className="mt-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        {plan.subtitle}
                      </p>
                    )}
                  </div>

                  {badge && (
                    <span
                      className={`shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        plan.popular
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-50 text-zinc-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </div>

                {plan.description && (
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {plan.description}
                  </p>
                )}

                <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
                      {displayMonthly != null
                        ? formatCurrency(displayMonthly, currency)
                        : '—'}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">/ month</span>
                  </div>
                  {billingCycle === 'annual' && annualTotal != null ? (
                    <p className="mt-1 text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      Billed annually at {formatCurrency(annualTotal, currency)} / yr
                    </p>
                  ) : pricingTier.annualMonthly != null ? (
                    <p className="mt-1 text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      {formatCurrency(pricingTier.annualMonthly, currency)}/mo when billed annually
                    </p>
                  ) : null}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <Stethoscope className="w-3 h-3" />
                      <span>Doctors</span>
                    </div>
                    <div className="mt-1 text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                      {formatLimit(plan.limits?.doctors)}
                    </div>
                  </div>

                  <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <Users className="w-3 h-3" />
                      <span>Patients</span>
                    </div>
                    <div className="mt-1 text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                      {formatLimit(plan.limits?.patients)}
                    </div>
                  </div>

                  <div className="rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <MessageSquare className="w-3 h-3" />
                      <span>SMS / mo</span>
                    </div>
                    <div className="mt-1 text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                      {formatLimit(plan.limits?.smsCredits)}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex-1">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2.5">
                    Included Capabilities
                  </p>
                  {features.length === 0 ? (
                    <p className="text-xs text-zinc-400 dark:text-zinc-500">
                      No feature breakdown returned.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {features.map((feat, idx) => {
                        const included = feat.included !== false;
                        return (
                          <li key={idx} className="flex items-start gap-2 text-xs">
                            {included ? (
                              <Check className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <X className="w-3.5 h-3.5 mt-0.5 shrink-0 text-zinc-300 dark:text-zinc-600" />
                            )}
                            <span
                              className={
                                included
                                  ? feat.highlight
                                    ? 'font-medium text-zinc-900 dark:text-zinc-100'
                                    : 'text-zinc-700 dark:text-zinc-300'
                                  : 'text-zinc-400 dark:text-zinc-500 line-through'
                              }
                            >
                              {feat.text}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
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
export default PlansPage;
