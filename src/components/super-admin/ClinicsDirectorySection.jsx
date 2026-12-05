import React, { useState, useEffect } from 'react';
import { useClinics } from '../../hooks/useSuperAdmin';
import { ClinicTable } from './ClinicTable';
import { ClinicDetailDrawer } from './ClinicDetailDrawer';
import { ManageSubscriptionModal } from './ManageSubscriptionModal';
import { ClinicStatusModal } from './ClinicStatusModal';
import { ApiNotice } from '../common/ApiNotice';

export function ClinicsDirectorySection({
  filters,
  onFilterChange,
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search || '');

  const [selectedClinicId, setSelectedClinicId] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search || '');
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters.plan, filters.status, limit]);

  const { data, isLoading, isError, error, refetch, isFetching } = useClinics({
    page,
    limit,
    search: debouncedSearch,
    plan: filters.plan,
    status: filters.status,
  });

  const clinics = data?.clinics || [];
  const meta = data?.meta || { page, limit, total: 0, totalPages: 1 };

  // Keep selectedClinic synced with latest query data after mutations
  const selectedClinic = clinics.find((c) => c.id === selectedClinicId) || null;

  const handleViewDetails = (clinic) => {
    setSelectedClinicId(clinic.id);
    setIsDrawerOpen(true);
  };

  const handleManageSubscription = (clinic) => {
    setSelectedClinicId(clinic.id);
    setIsSubscriptionModalOpen(true);
  };

  const handleToggleStatus = (clinic) => {
    setSelectedClinicId(clinic.id);
    setIsStatusModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {isError && (
        <ApiNotice
          endpoint="GET /api/clinics"
          error={error}
          onRetry={() => refetch()}
          isRefreshing={isFetching}
        />
      )}

      <ClinicTable
        data={clinics}
        meta={meta}
        filters={filters}
        onFilterChange={(partial) =>
          onFilterChange?.({
            ...filters,
            ...partial,
          })
        }
        onPageChange={(nextPage) => setPage(Math.max(1, nextPage))}
        onLimitChange={(nextLimit) => setLimit(nextLimit)}
        onViewDetails={handleViewDetails}
        onManageSubscription={handleManageSubscription}
        onToggleStatus={handleToggleStatus}
        onRetry={() => refetch()}
        isLoading={isLoading}
        isRefreshing={isFetching}
      />

      <ClinicDetailDrawer
        clinic={selectedClinic}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onManageSubscription={handleManageSubscription}
        onToggleStatus={handleToggleStatus}
      />

      <ManageSubscriptionModal
        clinic={selectedClinic}
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
      />

      <ClinicStatusModal
        clinic={selectedClinic}
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
      />
    </div>
  );
}
