import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 text-center space-y-4">
        <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900 flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto">
          <ShieldAlert className="w-5 h-5" />
        </div>

        <div>
          <h1 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Super Admin Access Required
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
            This portal is restricted to platform Super Admins (<code className="font-mono">role: super_admin</code> and <code className="font-mono">clinicId: null</code>).
          </p>
        </div>

        {user && (
          <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 text-xs text-left space-y-1">
            <div className="flex justify-between">
              <span className="text-zinc-500">Account</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Role</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">{user.role || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Clinic ID</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">
                {user.clinicId === null || user.clinicId === undefined ? 'null' : String(user.clinicId)}
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out &amp; Switch Account
        </button>
      </div>
    </div>
  );
}
