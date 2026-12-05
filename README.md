# MediSync Multi-Tenant Clinic SaaS Platform — Super Admin Dashboard

A high-performance, responsive **Super Admin Dashboard** engineered for multi-tenant clinic platforms. The Super Admin oversees tenant clinics, global subscriptions & MRR, microservice cluster health (ports 5000–5013), compliance audit trails, and platform configurations.

---

## 🚀 Key Features

### 1. Executive Overview (`/super-admin`)
- **Global KPI Cards**: Active Clinics (+growth % & trial count), MRR (with INR/USD switcher & ARR projection), Cumulative Consultations, and Service Mesh SLA.
- **MRR & Revenue Growth**: Area chart showing 12-month trajectory with metric toggle (MRR vs Gross Total).
- **Plan Distribution**: Interactive Donut chart showing tenant breakdown across Starter, Growth, Enterprise, and Trial tiers.
- **Onboarding Velocity**: Bar chart plotting weekly new clinic acquisitions vs churn.
- **Recent Platform Events**: Live feed of signups, renewals, upgrades, and dunning alerts.

### 2. Tenant & Clinic Management (`/super-admin/clinics`)
- **Search & Filter Toolbar**: Live filter by clinic name, doctor, email, city, subscription plan, and account status (`Active`, `Trialing`, `Suspended`, `Overdue`).
- **TanStack Data Table**: Sortable columns, high-contrast badges, pagination, and instant CSV export.
- **One-Click Actions**:
  - **Impersonate / Login as Clinic**: Generates a 30-minute scoped JWT delegation token to access tenant console directly.
  - **View Detailed Analytics**: Slide-over drawer with doctor rosters, resource quotas (SMS/WhatsApp), and historical invoices.
  - **Edit Quotas & Plan**: Extend trial days, adjust seat limits (doctors, patient volume), and toggle add-ons (AI Skin Mapping, WhatsApp gateway).
  - **Suspend / Reactivate Clinic**: Administrative modal with compliance justification requirement.
  - **Archive / Delete**: Strict hard-delete modal requiring "DELETE" text confirmation.

### 3. Subscriptions & Billing Engine (`/super-admin/billing`)
- **Financial Metrics**: Gross platform revenue, net MRR, churn rate (%), and ARPU.
- **Plan Tier Management**: Live controls to modify monthly/annual base pricing, seat caps, and module entitlements.
- **Complimentary Access Modal**: Grant custom promotional waivers (1–12 months) with feature pack bundles.
- **Transaction Audit Table**: Reconciled logs of Razorpay and Stripe auto-debits, mandate retries, and refunds.

### 4. Microservice & System Mesh Health (`/super-admin/system`)
- **13 Microservice Heartbeats**:
  - `API Gateway` (Port 5000)
  - `Auth Service` (Port 5001)
  - `Patient Service` (Port 5002)
  - `Doctor Service` (Port 5003)
  - `Appointment Service` (Port 5004)
  - `Skin Chart / Odontogram` (Port 5005)
  - `Prescription Service` (Port 5006)
  - `Enquiry Service` (Port 5007)
  - `Staff Service` (Port 5008)
  - `Invoice Service` (Port 5010)
  - `Queue Service` (Port 5011)
  - `Clinic Service` (Port 5012)
  - `Lab Service` (Port 5013)
- Shows: HTTP health status (`Healthy` / `Degraded`), latency (ms), uptime percentage, RAM consumption, and last check timestamp.
- **"Test All Endpoints"**: Runs an asynchronous health check sweep across all microservice URLs.

### 5. Security & Audit Logs (`/super-admin/logs`)
- SOC-2 / HIPAA immutable audit trail logging all impersonation tokens, clinic suspensions, trial extensions, and quota overrides.
- Filterable by audit action type or searched by actor email, target clinic, or IP address.

### 6. Global Platform Settings (`/super-admin/settings`)
- Platform-wide maintenance window toggle.
- Default tenant trial period configuration.
- Mandatory 2FA enforcement policy.
- Razorpay & Stripe live webhook configuration.
- WhatsApp Cloud API & DLT SMS gateway selection.

---

## 🛠 Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS with full Dark / Light mode toggle
- **Data Table**: TanStack Table v8 (Sorting, Filtering, Pagination, CSV Export)
- **State Management & Fetching**: TanStack Query (React Query) v5
- **Charts**: Recharts
- **Icons**: Lucide React
- **Notifications**: Sonner

---

## 💻 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Build for production
npm run build
```
