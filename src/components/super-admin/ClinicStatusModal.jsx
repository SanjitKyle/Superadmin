import React from 'react';
import { X, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { useUpdateClinicStatus } from '../../hooks/useSuperAdmin';

export function ClinicStatusModal({ clinic, isOpen, onClose }) {
  const updateStatusMutation = useUpdateClinicStatus();

  if (!isOpen || !clinic) return null;

  const willActivate = !clinic.isActive;

  const handleConfirm = async () => {
    try {
      await updateStatusMutation.mutateAsync({
        clinicId: clinic.id,
        isActive: willActivate,
      });
      onClose();
    } catch {
      // handled in mutation onError
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative bg-white dark:bg-zinc-950 rounded-xl max-w-md w-full p-5 shadow-2xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
              {willActivate ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertOctagon className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {willActivate ? 'Activate Clinic Account' : 'Suspend Clinic Account'}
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

        <div className="pt-4 space-y-4">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {willActivate
              ? `Activating ${clinic.name} will restore portal logins and clinic operations immediately.`
              : `Are you sure you want to suspend ${clinic.name}? Portal logins and active clinic operations will be disabled until reactivated.`}
          </p>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-3 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={updateStatusMutation.isPending}
              className={`flex-1 py-2 px-3 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                willActivate
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {updateStatusMutation.isPending
                ? 'Updating...'
                : willActivate
                  ? 'Confirm Activation'
                  : 'Confirm Suspension'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
