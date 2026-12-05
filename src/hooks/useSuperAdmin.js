import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { superAdminApi } from '../services/api';
import { toast } from 'sonner';

export const QUERY_KEYS = {
  METRICS: ['super-admin', 'metrics'],
  CLINICS: ['super-admin', 'clinics'],
  CLINIC_DETAIL: ['super-admin', 'clinic-detail'],
  CLINIC_DOCTORS: ['super-admin', 'clinic-doctors'],
  CLINIC_PATIENTS: ['super-admin', 'clinic-patients'],
  PLANS: ['super-admin', 'plans'],
  INVOICES: ['super-admin', 'invoices'],
  SYSTEM_HEALTH: ['super-admin', 'system-health'],
};

export function usePlatformMetrics() {
  return useQuery({
    queryKey: QUERY_KEYS.METRICS,
    queryFn: () => superAdminApi.getMetrics(),
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useClinics(params = {}) {
  return useQuery({
    queryKey: [
      ...QUERY_KEYS.CLINICS,
      params.page ?? 1,
      params.limit ?? 20,
      params.search || '',
      params.plan || 'ALL',
      params.status || 'ALL',
    ],
    queryFn: () => superAdminApi.getClinics(params),
    retry: false,
  });
}

export function useClinicDetail(clinicId, enabled = true) {
  return useQuery({
    queryKey: [...QUERY_KEYS.CLINIC_DETAIL, clinicId],
    queryFn: () => superAdminApi.getClinicById(clinicId),
    enabled: Boolean(clinicId && enabled),
    retry: false,
  });
}

export function useClinicDoctors(clinicId, params = {}, enabled = true) {
  return useQuery({
    queryKey: [
      ...QUERY_KEYS.CLINIC_DOCTORS,
      clinicId,
      params.page ?? 1,
      params.limit ?? 20,
    ],
    queryFn: () => superAdminApi.getClinicDoctors(clinicId, params),
    enabled: Boolean(clinicId && enabled),
    retry: false,
  });
}

export function useClinicPatients(clinicId, params = {}, enabled = true) {
  return useQuery({
    queryKey: [
      ...QUERY_KEYS.CLINIC_PATIENTS,
      clinicId,
      params.page ?? 1,
      params.limit ?? 20,
    ],
    queryFn: () => superAdminApi.getClinicPatients(clinicId, params),
    enabled: Boolean(clinicId && enabled),
    retry: false,
  });
}

export function useRegisterClinic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => superAdminApi.registerClinic(payload),
    onSuccess: (data) => {
      toast.success(`Clinic "${data?.clinic?.name || 'tenant'}" registered`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLINICS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.METRICS });
    },
    onError: (err) => {
      toast.error(err.message || 'Clinic registration failed');
    },
  });
}

export function useUpdateClinicStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clinicId, isActive }) =>
      superAdminApi.updateClinicStatus(clinicId, isActive),
    onSuccess: (_data, variables) => {
      toast.success(
        variables.isActive ? 'Clinic activated successfully' : 'Clinic suspended successfully'
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLINICS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.METRICS });
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.CLINIC_DETAIL, variables.clinicId],
      });
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to update clinic status');
    },
  });
}

export function useUpdateClinicSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clinicId, payload }) =>
      superAdminApi.updateClinicSubscription(clinicId, payload),
    onSuccess: (_data, variables) => {
      toast.success('Subscription updated successfully');
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLINICS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.METRICS });
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.CLINIC_DETAIL, variables.clinicId],
      });
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to update clinic subscription');
    },
  });
}

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: QUERY_KEYS.PLANS,
    queryFn: () => superAdminApi.getPlans(),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}

export function useSubscriptionInvoices(params = {}) {
  const enabled = params.enabled ?? true;
  return useQuery({
    queryKey: [
      ...QUERY_KEYS.INVOICES,
      params.clinicId || '',
      params.search || '',
      params.status || 'ALL',
      params.billingCycle || 'ALL',
      params.page ?? 1,
    ],
    queryFn: () => superAdminApi.getInvoices(params),
    enabled,
    retry: false,
  });
}

export function useSystemHealth() {
  return useQuery({
    queryKey: QUERY_KEYS.SYSTEM_HEALTH,
    queryFn: () => superAdminApi.getSystemHealth(),
    refetchInterval: 30000,
    retry: false,
  });
}
