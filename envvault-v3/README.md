# EnvVault-v2 🔒

> **Enterprise-Grade Web Application for Developers to Securely Store, Manage, and Sync Environment Variables (`.env` Files) Across Teams.**

EnvVault-v2 is a developer-first secrets management application engineered with end-to-end security and premium UX at its core. Centralize, encrypt, and instantly pull your environment variables across local development, CI/CD pipelines, and production environments.

---

## 🌟 Key Features

### 🔐 1. Secrets Management & Scope Tracking
- **Multi-Environment Support**: Manage `Development`, `Staging`, and `Production` environment values in a single place.
- **Sensitive Key Obfuscation**: High-sensitivity values (e.g. database credentials, Stripe live keys) are masked by default to prevent shoulder-surfing.
- **Instant Export & Pull**:
  - **Copy `.env`**: Instant single-click key=value string copy for active environments.
  - **Download `.env`**: Export `.env.development`, `.env.staging`, or `.env.production` files directly to your device.
  - **CLI Terminal Simulation**: Full terminal integration preview with SDK support for Node.js, Python, and cURL.

### 🔄 2. Side-by-Side Environment Diff & Compare
- Select any two environments (`base` → `target`) to immediately see missing keys, changed values, and identical configurations.
- Clear visual status badges: **Added** (emerald), **Changed** (amber), **Missing** (rose), and **Identical** (muted).

### 👥 3. Team Access Control & RBAC
- Role-Based Access Control (**Owner**, **Admin**, **Member**).
- Invite team members with role cards and granular privilege descriptions.
- Protections preventing self-removal or owner deletion.

### 📜 4. Immutable Append-Only Audit Trail
- Automated logging of every action (creation, updates, deletions, member invitations, and role modifications).
- Categorized filtering for secret changes, team changes, and project configuration events.

### ⚡ 5. Production Database & Supabase RLS
- PostgreSQL Row Level Security (RLS) policies in [`supabase/schema.sql`](file:///c:/Users/Owner/Desktop/env3/envvault-v3/supabase/schema.sql).
- Seamless fallback to an in-memory Zustand store when Supabase credentials aren't configured, ensuring full demoability out of the box.

---

## 🛠 Tech Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + OKLCH custom color palette (`emerald-500` accent on `zinc-950` background)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Database & Auth**: [Supabase `@supabase/supabase-js`](https://supabase.com/)
- **Notifications**: [Sonner](https://sonner.emilkowal.si/)

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have **Node.js 18+** and **npm** installed.

### 2. Installation & Setup

Clone the repository and install dependencies:

```bash
cd envvault-v3
npm install
```

### 3. Running Development Server

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or `http://localhost:3001` if port 3000 is occupied) in your browser.

---

## 📊 Demo Credentials

When opening the app in demo mode, you can sign in with pre-filled demo credentials or any email/password combination:

- **Email**: `you@envvault.dev`
- **Password**: `demo-password`

Or click **"Launch Interactive Demo"** on the landing page for immediate access.

---

## 🗄 Database Schema & RLS Setup

If you wish to attach a live Supabase PostgreSQL instance:

1. Create a project at [supabase.com](https://supabase.com).
2. Copy your project URL and Anon API key to `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Execute the SQL script found in [`supabase/schema.sql`](file:///c:/Users/Owner/Desktop/env3/envvault-v3/supabase/schema.sql) in your Supabase SQL Editor to initialize tables and Row Level Security policies.

---

## 📁 Project Structure

```
envvault-v3/
├── app/
│   ├── globals.css         # OKLCH color variables & custom utility classes
│   ├── layout.tsx          # Root layout with hardcoded dark theme & Sonner Toaster
│   └── page.tsx            # View state router (Landing -> Auth -> Dashboard)
├── src/
│   ├── components/
│   │   ├── LandingPage.tsx    # Public landing page with hero, features, RLS code, CLI
│   │   ├── AuthPage.tsx       # Auth card with GitHub OAuth, Magic Link & Password forms
│   │   ├── DashboardShell.tsx # Workspace sidebar, topbar breadcrumbs & search
│   │   ├── SecretsTab.tsx     # Secrets table, env switcher, copy/download .env
│   │   ├── DiffTab.tsx        # Base vs Target env diff tool
│   │   ├── TeamTab.tsx        # Role statistics, member table & invite modal
│   │   ├── ActivityTab.tsx    # Vertical audit log timeline & filter
│   │   └── SettingsTab.tsx    # General settings, API token copy & webhook URL
│   └── lib/
│       ├── types.ts           # Domain data models
│       ├── supabase.ts        # Supabase client wrapper & fallback check
│       ├── seed.ts            # Rich initial demo dataset
│       └── store.ts           # Zustand store with CRUD & automated audit logging
└── supabase/
    └── schema.sql             # PostgreSQL tables & RLS security policies
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
