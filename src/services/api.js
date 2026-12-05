export const PRODUCTION_API_URL = 'https://dentalbackend.kyleinfotech.co.in/api';
export const FALLBACK_API_URL = PRODUCTION_API_URL;

const LEGACY_API_STORAGE_KEY = 'superadmin_api_base_url';
const STORAGE_KEYS = {
  API_BASE_URL: 'superadmin_live_api_url',
  AUTH_TOKEN: 'superadmin_auth_token',
};

function sanitizeBaseUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const cleaned = url.trim().replace(/\/+$/, '');
  if (!cleaned) return '';

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    if (parsed.username || parsed.password) {
      return '';
    }
    if (
      typeof window !== 'undefined' &&
      (parsed.origin === window.location.origin && (parsed.pathname === '/' || parsed.pathname === '/api' || parsed.pathname === ''))
    ) {
      return '';
    }
    if (!parsed.pathname || parsed.pathname === '/') {
      return `${cleaned}/api`;
    }
    return cleaned;
  } catch {
    return '';
  }
}

function getRootUrl(apiBaseUrl) {
  return String(apiBaseUrl || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');
}

export function getApiConfig() {
  if (typeof window !== 'undefined' && localStorage.getItem(LEGACY_API_STORAGE_KEY) !== null) {
    localStorage.removeItem(LEGACY_API_STORAGE_KEY);
  }
  const rawSaved =
    typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.API_BASE_URL) : '';
  const savedBaseUrl = sanitizeBaseUrl(rawSaved);
  if (typeof window !== 'undefined' && rawSaved && !savedBaseUrl) {
    localStorage.removeItem(STORAGE_KEYS.API_BASE_URL);
  }
  const envBaseUrl = sanitizeBaseUrl(import.meta.env.VITE_API_BASE_URL || '');
  const defaultBaseUrl = envBaseUrl || PRODUCTION_API_URL;
  const activeBaseUrl = savedBaseUrl || defaultBaseUrl;

  return {
    baseUrl: activeBaseUrl,
    rootUrl: getRootUrl(activeBaseUrl),
    activeTargetDisplay: activeBaseUrl,
    token:
      (typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) ||
      import.meta.env.VITE_ADMIN_TOKEN ||
      '',
  };
}

export function setApiConfig({ baseUrl, token }) {
  if (typeof window === 'undefined') return;
  if (baseUrl !== undefined) {
    const cleaned = sanitizeBaseUrl(baseUrl);
    if (cleaned) {
      localStorage.setItem(STORAGE_KEYS.API_BASE_URL, cleaned);
    } else {
      localStorage.removeItem(STORAGE_KEYS.API_BASE_URL);
    }
  }
  if (token !== undefined) {
    const cleanedToken = token.trim();
    if (cleanedToken) {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, cleanedToken);
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    }
  }
}

export class ApiError extends Error {
  constructor(message, status, details = null, endpoint = '', errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
    this.endpoint = endpoint;
    this.errors = errors;
  }
}

async function rawRequest(path, options = {}) {
  const { baseUrl, rootUrl, token } = getApiConfig();
  const targetOrigin = options.useRoot ? rootUrl : baseUrl;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${targetOrigin}${normalizedPath}`;

  if (!/^https?:\/\//i.test(url)) {
    throw new ApiError(
      'Invalid API Base URL configured. Must start with http:// or https://',
      0,
      null,
      url
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout ?? 12000);

  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token && !options.skipAuth ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json().catch(() => null) : null;

    if (!response.ok || payload?.success === false) {
      const errors = Array.isArray(payload?.errors) ? payload.errors : [];
      const validationDetails = errors
        .map((e) => (e?.field ? `${e.field}: ${e.message}` : e?.message))
        .filter(Boolean)
        .join(', ');
      const message =
        validationDetails ||
        payload?.message ||
        payload?.error ||
        `API request failed (${response.status} ${response.statusText})`;
      throw new ApiError(message, response.status, payload, url, errors);
    }

    if (!isJson) {
      throw new ApiError('Backend endpoint did not return JSON', response.status, null, url);
    }

    return payload;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError('API request timed out', 408, null, url);
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'Unable to connect to API server', 0, null, url);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function request(path, options = {}) {
  const payload = await rawRequest(path, options);
  if (payload && typeof payload === 'object' && 'data' in payload && payload.data !== undefined) {
    return payload.data;
  }
  return payload;
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'ALL' && value !== 'All') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

function normalizeClinic(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const sub = raw.subscription && typeof raw.subscription === 'object' ? raw.subscription : {};

  const plan = (sub.plan || raw.plan || 'TRIAL').toUpperCase();
  const subStatus = (sub.status || raw.subscriptionStatus || 'ACTIVE').toUpperCase();

  const isActive =
    typeof raw.isActive === 'boolean'
      ? raw.isActive
      : String(raw.status || '').toUpperCase() !== 'SUSPENDED';

  const doctorCount =
    raw.doctorCount ?? raw.stats?.doctors ?? sub.doctorCount ?? null;
  const patientCount =
    raw.patientCount ?? raw.stats?.patients ?? sub.patientCount ?? null;
  const nextBillingAmount =
    sub.nextBillingAmount ?? sub.amount ?? sub.mrr ?? raw.mrr ?? null;

  return {
    id: raw._id || raw.id || raw.clinicId || '',
    name: raw.name || raw.clinicName || 'Unnamed Clinic',
    logo: raw.logoUrl || raw.logo || '',
    city: raw.city || '',
    state: raw.state || '',
    address: raw.address || '',
    tagline: raw.tagline || '',
    website: raw.website || '',
    ownerName: raw.ownerName || raw.contactName || raw.adminName || '',
    ownerEmail: raw.ownerEmail || raw.email || '',
    phone: raw.phone || '',
    isActive,
    createdAt: raw.createdAt || raw.registeredAt || null,
    registeredAt: raw.createdAt || raw.registeredAt || null,
    doctorCount,
    patientCount,
    stats: {
      doctors: raw.stats?.doctors ?? doctorCount,
      patients: raw.stats?.patients ?? patientCount,
    },
    subscription: {
      plan,
      status: subStatus,
      billingCycle: sub.billingCycle || '',
      maxDoctors: sub.maxDoctors ?? raw.quotas?.maxDoctors ?? null,
      maxPatients: sub.maxPatients ?? raw.quotas?.maxPatients ?? null,
      maxStaff: sub.maxStaff ?? raw.quotas?.maxStaff ?? null,
      smsCreditsUsed: sub.smsCreditsUsed ?? raw.smsUsage?.used ?? null,
      smsCreditsLimit: sub.smsCreditsLimit ?? raw.smsUsage?.total ?? null,
      trialEndsAt: sub.trialEndsAt || raw.trialEndsAt || null,
      currentPeriodEnd: sub.currentPeriodEnd || sub.endDate || sub.expiresAt || null,
      currentPeriodStart: sub.currentPeriodStart || sub.startDate || null,
      nextBillingAmount,
      amount: nextBillingAmount,
      currency: sub.currency || 'INR',
      autoRenew: typeof sub.autoRenew === 'boolean' ? sub.autoRenew : null,
      paymentGateway: sub.paymentGateway || sub.gateway || '',
    },
    smsReminders: Boolean(raw.smsReminders),
    whatsappAlerts: Boolean(raw.whatsappAlerts),
    emailReceipts: Boolean(raw.emailReceipts),
  };
}

function normalizeDoctor(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw._id || raw.id || '',
    name: raw.full_name || raw.name || 'Unnamed Doctor',
    email: raw.email || '',
    phone: raw.phone || '',
    specialization: raw.specialization || '',
    experienceYears: raw.experience_years ?? raw.experienceYears ?? null,
    consultationFee: raw.consultation_fee ?? raw.consultationFee ?? null,
    status: raw.status || 'Active',
  };
}

function normalizePatient(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const combinedName = [raw.firstName, raw.lastName].filter(Boolean).join(' ');
  return {
    id: raw._id || raw.id || '',
    name: raw.full_name || raw.name || combinedName || 'Unnamed Patient',
    uhid: raw.uhid || raw.patientNumber || raw.patientId || '',
    email: raw.email || '',
    phone: raw.phone || raw.contact || '',
    gender: raw.gender || '',
    age: raw.age ?? null,
    createdAt: raw.createdAt || null,
  };
}

function normalizeMetrics(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const planSource = raw.planDistribution || raw.plans || raw.byPlan || {};
  const healthSource = raw.billingHealth || raw.alerts || raw.byStatus || {};

  return {
    total: raw.total ?? raw.totalClinics ?? 0,
    active: raw.active ?? raw.activeClinics ?? 0,
    suspended: raw.suspended ?? raw.inactive ?? null,
    activeSubscriptions: raw.activeSubscriptions ?? healthSource.active ?? 0,
    planDistribution: {
      starter: raw.starter ?? planSource.starter ?? planSource.STARTER ?? 0,
      growth: raw.growth ?? planSource.growth ?? planSource.GROWTH ?? 0,
      pro: raw.pro ?? planSource.pro ?? planSource.PRO ?? 0,
      enterprise: raw.enterprise ?? planSource.enterprise ?? planSource.ENTERPRISE ?? 0,
      trial: raw.trial ?? planSource.trial ?? planSource.TRIAL ?? 0,
    },
    billingHealth: {
      pastDue: raw.pastDue ?? healthSource.pastDue ?? healthSource.PAST_DUE ?? 0,
      cancelled: raw.cancelled ?? healthSource.cancelled ?? healthSource.CANCELLED ?? 0,
      expired: raw.expired ?? healthSource.expired ?? healthSource.EXPIRED ?? 0,
    },
  };
}

function normalizeInvoice(inv) {
  return {
    id: inv.id || inv._id || '',
    clinicId: inv.clinicId || inv.clinic?._id || inv.clinic?.id || '',
    planName: inv.planName || inv.plan || '—',
    tierKey: inv.tierKey || inv.planKey || '',
    billingCycle: inv.billingCycle || '—',
    amountPaid: inv.amountPaid ?? inv.amount ?? inv.grandTotal ?? 0,
    currency: inv.currency || 'INR',
    status: inv.status || '—',
    date: inv.date || inv.paidAt || inv.createdAt || null,
    transactionId: inv.transactionId || inv.orderId || inv.paymentId || '—',
    clinicName: inv.clinicName || inv.clinic?.name || '',
  };
}

export const superAdminApi = {
  // 1. Auth & Session
  async login({ email, password }) {
    const data = await request('/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    });
    if (data?.token) {
      setApiConfig({ token: data.token });
    }
    return data;
  },

  async registerClinic(payload) {
    return request('/auth/register-clinic', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(payload),
    });
  },

  async registerSuperAdmin({ name, email, password }) {
    return request('/auth/create-super-admin', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({
        name: String(name || '').trim(),
        email: String(email || '').trim(),
        password,
      }),
    });
  },

  async getMe() {
    const { token } = getApiConfig();
    if (!token) return null;
    const data = await request('/auth/me');
    return data?.user || data || null;
  },

  async logout() {
    setApiConfig({ token: '' });
  },

  // 2. Platform Overview Metrics: GET /api/clinics/stats/metrics
  async getMetrics() {
    const data = await request('/clinics/stats/metrics');
    return normalizeMetrics(data);
  },

  // 3. Clinics Directory: GET /api/clinics
  async getClinics(params = {}) {
    const query = buildQuery({
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      search: params.search,
      plan: params.plan,
      status: params.status,
    });

    const payload = await rawRequest(`/clinics${query}`);
    const inner = payload?.data !== undefined ? payload.data : payload;
    const rawList = Array.isArray(inner)
      ? inner
      : Array.isArray(inner?.clinics)
        ? inner.clinics
        : Array.isArray(inner?.items)
          ? inner.items
          : [];

    const clinics = rawList.map(normalizeClinic).filter(Boolean);
    const total = payload?.meta?.total ?? payload?.total ?? inner?.total ?? clinics.length;
    const limit = payload?.meta?.limit ?? payload?.limit ?? inner?.limit ?? (params.limit ?? 20);
    const page = payload?.meta?.page ?? payload?.page ?? inner?.page ?? (params.page ?? 1);
    const totalPages =
      payload?.meta?.totalPages ??
      payload?.totalPages ??
      inner?.totalPages ??
      Math.max(1, Math.ceil(total / limit));

    return {
      clinics,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  },

  // 3b. Per-Clinic Details & Drilldowns
  async getClinicById(clinicId) {
    const payload = await rawRequest(`/clinics/${encodeURIComponent(clinicId)}`);
    const inner = payload?.data !== undefined ? payload.data : payload;
    const rawClinic = inner?.clinic || payload?.clinic || inner;
    return normalizeClinic(rawClinic);
  },

  async getClinicDoctors(clinicId, params = {}) {
    const query = buildQuery({
      clinicId,
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    });
    const payload = await rawRequest(`/doctors${query}`);
    const inner = payload?.data !== undefined ? payload.data : payload;
    const rawList = Array.isArray(inner)
      ? inner
      : Array.isArray(inner?.doctors)
        ? inner.doctors
        : Array.isArray(payload?.doctors)
          ? payload.doctors
          : [];
    const doctors = rawList.map(normalizeDoctor).filter(Boolean);
    const total = payload?.meta?.total ?? payload?.total ?? inner?.total ?? doctors.length;
    const limit = payload?.meta?.limit ?? payload?.limit ?? inner?.limit ?? (params.limit ?? 20);
    const page = payload?.meta?.page ?? payload?.page ?? inner?.page ?? (params.page ?? 1);
    const totalPages =
      payload?.meta?.totalPages ??
      payload?.totalPages ??
      inner?.totalPages ??
      Math.max(1, Math.ceil(total / limit));

    return {
      doctors,
      meta: { page, limit, total, totalPages },
    };
  },

  async getClinicPatients(clinicId, params = {}) {
    const query = buildQuery({
      clinicId,
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    });
    const payload = await rawRequest(`/patients${query}`);
    const inner = payload?.data !== undefined ? payload.data : payload;
    const rawList = Array.isArray(inner)
      ? inner
      : Array.isArray(inner?.patients)
        ? inner.patients
        : Array.isArray(payload?.patients)
          ? payload.patients
          : [];
    const patients = rawList.map(normalizePatient).filter(Boolean);
    const total = payload?.meta?.total ?? payload?.total ?? inner?.total ?? patients.length;
    const limit = payload?.meta?.limit ?? payload?.limit ?? inner?.limit ?? (params.limit ?? 20);
    const page = payload?.meta?.page ?? payload?.page ?? inner?.page ?? (params.page ?? 1);
    const totalPages =
      payload?.meta?.totalPages ??
      payload?.totalPages ??
      inner?.totalPages ??
      Math.max(1, Math.ceil(total / limit));

    return {
      patients,
      meta: { page, limit, total, totalPages },
    };
  },

  // 4a. Activate / Suspend Clinic: POST /api/clinics/:id/update-status
  async updateClinicStatus(clinicId, isActive) {
    return request(`/clinics/${encodeURIComponent(clinicId)}/update-status`, {
      method: 'POST',
      body: JSON.stringify({ isActive }),
    });
  },

  // 4b. Manage / Override Clinic Subscription: POST /api/clinics/:id/update-subscription
  async updateClinicSubscription(clinicId, payload) {
    return request(`/clinics/${encodeURIComponent(clinicId)}/update-subscription`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // 4c. Plans: GET /api/subscription/plans
  async getPlans() {
    const data = await request('/subscription/plans');
    return Array.isArray(data) ? data : Array.isArray(data?.plans) ? data.plans : [];
  },

  // 4d. Subscription Invoices: GET /api/subscription/invoices
  async getInvoices(params = {}) {
    const query = buildQuery({
      clinicId: params.clinicId,
      search: params.search,
      status: params.status,
      billingCycle: params.billingCycle,
      page: params.page,
      limit: params.limit,
    });
    const payload = await rawRequest(`/subscription/invoices${query}`);
    const inner = payload?.data !== undefined ? payload.data : payload;
    const rawList = Array.isArray(inner)
      ? inner
      : Array.isArray(inner?.invoices)
        ? inner.invoices
        : [];
    return {
      invoices: rawList.map(normalizeInvoice),
      meta: payload?.meta || null,
    };
  },

  // 5. Gateway Health: GET /health (server root)
  async getSystemHealth() {
    const { rootUrl } = getApiConfig();
    const start = performance.now();
    const healthRes = await rawRequest('/health', { skipAuth: true, useRoot: true });
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    const data = healthRes?.data || healthRes || {};

    if (Array.isArray(data?.services)) {
      return {
        services: data.services,
        overallStatus: data.overallStatus || 'Healthy',
        avgLatency: data.avgLatency ?? latencyMs,
      };
    }

    const isHealthy = String(data?.status || '').toLowerCase() === 'healthy';

    return {
      services: [
        {
          id: 'api-gateway',
          name: 'API Gateway',
          port: 5000,
          url: `${rootUrl}/health`,
          status: isHealthy ? 'Healthy' : 'Degraded',
          latencyMs,
          lastPing: data?.timestamp ? new Date(data.timestamp).toLocaleTimeString() : 'Just now',
          uptime: data?.uptime ? `${Math.round(data.uptime)}s` : '—',
          memoryUsage: '—',
          errorRate: '—',
          version: data?.version || '',
        },
      ],
      overallStatus: isHealthy ? 'Healthy' : 'Degraded',
      avgLatency: latencyMs,
    };
  },
};
