# EnvVault-v3 🔒

> **Enterprise-Grade Web Application for Developers to Securely Store, Manage, and Sync Environment Variables & Agent Harness Credentials Across Teams.**

EnvVault-v3 is a developer-first secrets management application engineered with end-to-end security and premium UX at its core. Centralize, encrypt, and instantly pull your environment variables across local development, CI/CD pipelines, and production environments, alongside a dedicated global vault for LLM and agent orchestration credentials.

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

### 🤖 5. Agent & LLM Harness (Global Vault) `[NEW]`
- **Global Variables**: Profile-independent variables (e.g., API keys, model parameters) scoped to your user account and injected across environment agents.
- **Inference Provider Cards**: Live handshake tools for verifying connectivity with key agent harnesses:
  - **Ollama**: Local model server configuration on `http://localhost:11434`.
  - **OpenRouter**: Endpoint pinging for aggregator APIs accessing 100+ open-source models.
  - **OpenAI**: Verification test checks for direct GPT-4o keys.
  - **Anthropic**: Connection tests for direct Claude 3.5 Sonnet endpoints.
- **Developer Integration Center**: Direct access to code templates for Python, Node.js, and cURL showing how to dynamically load secrets and handle cloud fallbacks.

### 📂 6. Multiple Workspaces & Project Switcher `[NEW]`
- **Workspace Isolation**: Create and maintain separate project contexts (e.g., Core API Gateway, Customer Portal).
- **Interactive Switcher**: Instantly switch workspace context from the sidebar menu, displaying active secret counts dynamically.

### ⚡ 7. Production Database & Supabase RLS
- PostgreSQL Row Level Security (RLS) policies in [`supabase/schema.sql`](file:///c:/Users/Owner/Desktop/env3/envvault-v3/supabase/schema.sql).
- **Profiles Trigger**: Custom database trigger to automatically map authenticated users to public profiles.
- **Global Vault Owner RLS**: Custom policies ensuring global keys are only accessible by their authentic owner (`user_id = auth.uid()`).
- Seamless fallback to an in-memory Zustand store when Supabase credentials aren't configured, ensuring full demoability out of the box.

---

## 🛠 Tech Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Language**: TypeScript
- **State Management**: [Zustand v5](https://github.com/pmndrs/zustand)
- **UI & Animations**: React 19, [Framer Motion](https://www.framer.com/motion/)
- **Styling**: Tailwind CSS v4 + OKLCH custom color palette (`emerald-500` accent on `zinc-950` background)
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
3. Execute the SQL script found in [`supabase/schema.sql`](file:///c:/Users/Owner/Desktop/env3/envvault-v3/supabase/schema.sql) in your Supabase SQL Editor to initialize tables, database triggers, and Row Level Security policies.

### Tables Configured:
- `projects`: Workspace metadata.
- `project_members`: User assignments with `owner`, `admin`, or `member` privileges.
- `secrets`: Target environment-scoped secrets (JSONB payload for dev/staging/prod values).
- `activity`: Auditable activity logs.
- `global_secrets`: `[NEW]` User-owned LLM keys and local harness server hosts.
- `profiles`: `[NEW]` Mirror table for auth users triggered automatically.

---

## 📁 Project Structure

```
envvault-v3/
├── app/
│   ├── globals.css         # OKLCH variables, premium tailwind configurations, and globs
│   ├── layout.tsx          # Root app layout wrapper with dark theme & Toaster
│   └── page.tsx            # View state router (Landing -> Auth -> Dashboard)
├── src/
│   ├── components/
│   │   ├── LandingPage.tsx     # Public landing page with features, terminal preview & DB details
│   │   ├── AuthPage.tsx        # Auth panel supporting password forms, GitHub, and Magic Links
│   │   ├── DashboardShell.tsx  # Workspace layout, sidebar, active project switcher, profile logs
│   │   ├── SecretsTab.tsx      # Secrets grid, env switcher, copy/download/cli utilities
│   │   ├── DiffTab.tsx         # Two-way comparison diff utility
│   │   ├── TeamTab.tsx         # Role stats and member invitation tables
│   │   ├── ActivityTab.tsx     # Vertical audit log trail with granular search & filters
│   │   ├── AgentHarnessTab.tsx # [NEW] Agent & LLM Harness tab for API endpoints & code setups
│   │   └── SettingsTab.tsx     # Webhook management and project API keys
│   └── lib/
│       ├── types.ts            # Domain types for Projects, Secrets, Activities, and GlobalSecrets
│       ├── supabase.ts         # Supabase client wrapper & fallback check
│       ├── seed.ts             # Pre-filled datasets (includes pre-seeded global secrets)
│       └── store.ts            # State actions for secrets, workspace actions, and audit logs
└── supabase/
    └── schema.sql              # Supabase schema definitions and database trigger logic
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
