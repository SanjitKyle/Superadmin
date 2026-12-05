import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Building2,
  Layers,
  ReceiptText,
  UserPlus,
  Activity,
  Settings,
  LogOut,
  LogIn,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import { usePlatformMetrics, useSystemHealth } from '../../hooks/useSuperAdmin';
import { useAuth } from '../../context/AuthContext';

export function Sidebar({ onCloseMobile }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { data: metrics } = usePlatformMetrics();
  const { data: systemHealth } = useSystemHealth();

  const totalClinics = metrics?.total;
  const services = systemHealth?.services || [];
  const operationalCount = services.filter((s) => s.status === 'Healthy').length;
  const healthBadge = services.length > 0 ? `${operationalCount}/${services.length}` : null;

  const initials = (user?.name || user?.email || 'SA')
    .split(/[\s@]+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const primaryNav = [
    {
      to: '/super-admin',
      label: 'Overview',
      icon: LayoutGrid,
      badge: null,
    },
    {
      to: '/super-admin/clinics',
      label: 'Clinics',
      icon: Building2,
      badge: typeof totalClinics === 'number' && totalClinics > 0 ? String(totalClinics) : null,
    },
    {
      to: '/super-admin/plans',
      label: 'Plans',
      icon: Layers,
      badge: null,
    },
    {
      to: '/super-admin/invoices',
      label: 'Invoices',
      icon: ReceiptText,
      badge: null,
    },
  ];

  const adminNav = [
    {
      to: '/super-admin/create-admin',
      label: 'Create Super Admin',
      icon: UserPlus,
      badge: null,
    },
    {
      to: '/super-admin/system',
      label: 'System Health',
      icon: Activity,
      badge: healthBadge,
    },
    {
      to: '/super-admin/settings',
      label: 'Global Settings',
      icon: Settings,
      badge: null,
    },
  ];

  const handleLogout = async () => {
    await logout();
    if (onCloseMobile) onCloseMobile();
    toast.success('Signed out');
    navigate('/login');
  };

  const handleOpenLogin = () => {
    if (onCloseMobile) onCloseMobile();
    navigate('/login');
  };

  const renderNavGroup = (items) =>
    items.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/super-admin'}
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `group flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-all ${
              isActive
                ? 'bg-teal-50 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300 font-medium ring-1 ring-teal-600/20 dark:ring-teal-400/25'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-slate-100/80 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-zinc-100 font-normal'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 flex-shrink-0 transition-colors ${
                    isActive
                      ? 'text-teal-600 dark:text-teal-400'
                      : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-teal-600/15 text-teal-700 dark:bg-teal-400/20 dark:text-teal-200'
                      : 'bg-slate-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </>
          )}
        </NavLink>
      );
    });

  return (
    <aside className="w-64 flex-shrink-0 bg-white dark:bg-zinc-950 border-r border-slate-200/80 dark:border-zinc-800/80 flex flex-col h-screen sticky top-0 select-none z-30 transition-colors">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-200/70 dark:border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-teal-600/20">
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm text-zinc-950 dark:text-zinc-50 tracking-tight">
                ClinicOS
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/70">
                Admin
              </span>
            </div>
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
              Platform Console
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Platform
          </div>
          {renderNavGroup(primaryNav)}
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Administration
          </div>
          {renderNavGroup(adminNav)}
        </div>
      </div>

      {/* Footer Profile */}
      <div className="p-3 border-t border-slate-200/70 dark:border-zinc-800/80">
        <div className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/70 dark:border-zinc-800/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                {user?.name || (user ? 'Super Admin' : 'Not signed in')}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {user?.email || (user?.role ? user.role : 'Sign in to connect')}
              </p>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenLogin}
              title="Sign in"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
            >
              <LogIn className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
