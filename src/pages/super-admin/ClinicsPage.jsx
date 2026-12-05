import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { ClinicsDirectorySection } from '../../components/super-admin/ClinicsDirectorySection';
import { RegisterClinicModal } from '../../components/super-admin/RegisterClinicModal';

export function ClinicsPage() {
  const [searchParams] = useSearchParams();
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const [filters, setFilters] = useState(() => ({
    search: searchParams.get('search') || '',
    plan: searchParams.get('plan') || 'ALL',
    status: searchParams.get('status') || 'ALL',
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Clinics &amp; Tenants
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Manage tenant clinics, live seat usage, subscription limits, and account status
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsRegisterOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Register Clinic
        </button>
      </div>

      <ClinicsDirectorySection filters={filters} onFilterChange={setFilters} />

      <RegisterClinicModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />
    </div>
  );
}
export default ClinicsPage;
