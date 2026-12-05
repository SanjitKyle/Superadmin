import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Plus,
  AlertCircle,
  Sun,
  Moon,
  Settings2,
  UserPlus,
  LogIn,
  ArrowLeft,
  Eye,
  EyeOff,
  Building2,
  CreditCard,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth, isSuperAdminUser } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSystemHealth } from '../../hooks/useSuperAdmin';
import { getApiConfig, setApiConfig, PRODUCTION_API_URL } from '../../services/api';

const CAPABILITIES = [
  {
    icon: Building2,
    title: 'Multi-Tenant Clinics & Quotas',
    description: 'Track live doctor, patient, and SMS credit usage across every tenant location.',
  },
  {
    icon: CreditCard,
    title: 'Flexible Subscription Controls',
    description: 'Upgrade plans, extend free trials, and manage billing cycles without downtime.',
  },
  {
    icon: Activity,
    title: 'Per-Clinic Operational Drilldown',
    description: 'Inspect doctors, patient directories, and payment invoices from a unified drawer.',
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, registerSuperAdmin, isAuthenticated, isSuperAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { data: healthData, isError: healthError } = useSystemHealth();

  const initialSearchMode = new URLSearchParams(location.search).get('mode');
  const initialMode =
    initialSearchMode === 'signup' || initialSearchMode === 'register' ? 'register' : 'signin';

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [apiUrl, setApiUrl] = useState(getApiConfig().activeTargetDisplay);

  useEffect(() => {
    const queryMode = new URLSearchParams(location.search).get('mode');
    if (queryMode === 'signup' || queryMode === 'register') {
      setMode('register');
    } else if (queryMode === 'signin') {
      setMode('signin');
    }
  }, [location.search]);

  useEffect(() => {
    if (isAuthenticated && mode !== 'register') {
      if (isSuperAdmin) {
        const from = location.state?.from?.pathname || '/super-admin';
        navigate(from, { replace: true });
      } else {
        navigate('/unauthorized', { replace: true });
      }
    }
  }, [isAuthenticated, isSuperAdmin, mode, navigate, location]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setShowPassword(false);
  };

  const applyApiUrl = () => {
    if (showApiConfig) {
      const candidate = apiUrl.trim();
      if (!/^https?:\/\//i.test(candidate)) {
        throw new Error('API Base URL must start with http:// or https://');
      }
      setApiConfig({ baseUrl: candidate });
      setApiUrl(getApiConfig().activeTargetDisplay);
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      applyApiUrl();

      const res = await login({ email: email.trim(), password });
      const user = res?.user;

      if (!isSuperAdminUser(user)) {
        toast.error('Access denied: Super Admin role required');
        navigate('/unauthorized', { replace: true });
        return;
      }

      toast.success(`Signed in as ${user.email}`);
      const from = location.state?.from?.pathname || '/super-admin';
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Invalid credentials';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      applyApiUrl();

      const res = await registerSuperAdmin({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      const createdUser = res?.user;

      if (res?.autoSignedIn) {
        if (isSuperAdminUser(createdUser)) {
          toast.success(`Super Admin "${createdUser.email}" registered and signed in`);
          navigate('/super-admin', { replace: true });
          return;
        }
        toast.error('Account created, but user does not have super_admin access');
        navigate('/unauthorized', { replace: true });
        return;
      }

      toast.success(
        `Super Admin "${createdUser?.email || email.trim()}" created. Sign in with your new credentials.`
      );
      setPassword('');
      setMode('signin');
    } catch (err) {
      const msg = err?.message || 'Failed to register Super Admin account';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const activeApiUrl = getApiConfig().activeTargetDisplay;
  const gatewayHealthy = healthData?.overallStatus === 'Healthy';
  const gatewayLatency = healthData?.avgLatency;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 lg:grid lg:grid-cols-12 transition-colors">
      {/* Left Architectural Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-5 bg-white dark:bg-zinc-900/50 border-r border-slate-200/80 dark:border-zinc-800/80 bg-dot-grid flex-col justify-between p-10 xl:p-12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm shadow-teal-600/20">
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-base text-zinc-950 dark:text-zinc-50 tracking-tight">
                ClinicOS
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/70">
                Super Admin
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Dermatology &amp; Cosmetology SaaS Control Plane
            </p>
          </div>
        </div>

        <div className="space-y-8 my-auto py-8">
          <div className="space-y-3">
            <h2 className="text-2xl xl:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 leading-tight">
              Centralized control for every clinic tenant.
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md">
              Oversee active clinics, monitor doctor &amp; patient seat usage, adjust subscriptions, and review platform invoices in real time.
            </p>
          </div>

          <div className="space-y-3">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50/90 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800/80 backdrop-blur-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800/70 flex items-center justify-center text-teal-600 dark:text-teal-400 flex-shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-6 border-t border-slate-200/70 dark:border-zinc-800/80 text-xs">
          <div className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 tabular-nums">
            <span
              className={`w-2 h-2 rounded-full ${
                gatewayHealthy ? 'bg-emerald-500' : healthError ? 'bg-rose-500' : 'bg-zinc-400'
              }`}
            />
            <span className="font-medium">
              {gatewayHealthy
                ? `API Online${gatewayLatency ? ` · ${gatewayLatency}ms` : ''}`
                : healthError
                  ? 'API Offline'
                  : 'Checking gateway...'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-zinc-400 truncate max-w-[260px]">
            {activeApiUrl}
          </span>
        </div>
      </div>

      {/* Right Auth Column */}
      <div className="lg:col-span-6 xl:col-span-7 relative flex flex-col justify-center items-center p-5 sm:p-8 min-h-screen">
        {/* Top Utility Controls */}
        <div className="absolute top-5 right-5 flex items-center gap-2">
          <div
            title={
              gatewayHealthy
                ? `Gateway healthy${gatewayLatency ? ` (${gatewayLatency} ms)` : ''}`
                : healthError
                  ? 'Gateway unreachable'
                  : 'Checking gateway'
            }
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] text-zinc-600 dark:text-zinc-300 tabular-nums"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                gatewayHealthy ? 'bg-emerald-500' : healthError ? 'bg-rose-500' : 'bg-zinc-400'
              }`}
            />
            {gatewayHealthy
              ? `API Online${gatewayLatency ? ` · ${gatewayLatency}ms` : ''}`
              : healthError
                ? 'API Offline'
                : 'Checking...'}
          </div>

          <button
            type="button"
            onClick={() => setShowApiConfig(!showApiConfig)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
              showApiConfig
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            API
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="font-semibold text-base text-zinc-950 dark:text-zinc-50 tracking-tight">
              ClinicOS
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/70">
              Super Admin
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900/90 border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-6 sm:p-7 shadow-lg shadow-slate-200/50 dark:shadow-black/30">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-zinc-950 border border-slate-200/70 dark:border-zinc-800 mb-6">
              <button
                type="button"
                onClick={() => handleModeChange('signin')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-medium transition-all ${
                  mode === 'signin'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('register')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-medium transition-all ${
                  mode === 'register'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Create Super Admin
              </button>
            </div>

            <div className="mb-5">
              <h1 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                {mode === 'signin' ? 'Sign in to Platform Console' : 'Create Super Admin Account'}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {mode === 'signin' ? (
                  <>
                    Requires a <code className="font-mono text-teal-700 dark:text-teal-300">super_admin</code> account
                  </>
                ) : (
                  'Create a platform Super Admin account (no secret key required)'
                )}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {showApiConfig && (
              <div className="mb-4 p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2">
                <label className="text-[11px] font-medium text-zinc-500 block">
                  API Base URL
                </label>
                <input
                  type="url"
                  name="apiBaseUrl"
                  autoComplete="off"
                  data-lpignore="true"
                  data-form-type="other"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
                />
                <div className="flex gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setApiUrl(PRODUCTION_API_URL);
                      setApiConfig({ baseUrl: PRODUCTION_API_URL });
                    }}
                    className="text-teal-700 dark:text-teal-400 hover:underline font-medium"
                  >
                    Use Live API ({PRODUCTION_API_URL})
                  </button>
                </div>
              </div>
            )}

            {mode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 block">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    autoComplete="username"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="superadmin@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 block">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20"
                >
                  {submitting ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Platform Admin"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 block">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="superadmin@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5 block">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl text-xs font-medium transition-colors shadow-sm shadow-teal-600/20"
                >
                  {submitting ? 'Creating account...' : 'Create Super Admin'}
                </button>
              </form>
            )}

            {isAuthenticated && isSuperAdmin && mode === 'register' && (
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-zinc-800 flex justify-center">
                <Link
                  to="/super-admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Dashboard
                </Link>
              </div>
            )}
          </div>

          <p className="text-center text-[11px] text-zinc-400 mt-4 font-mono">
            {activeApiUrl}
          </p>
        </div>
      </div>
    </div>
  );
}
export default LoginPage;
