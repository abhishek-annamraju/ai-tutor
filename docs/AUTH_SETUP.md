# Auth & cloud sync setup (Supabase)

Learning Lab works fully as a **guest** with progress saved in the browser. Wiring up Supabase adds
optional **accounts** (Google + email/password, with password reset) and **per-user cloud sync**, so a
learner's progress follows them across devices. On first sign-in, the device's local guest progress is
**merged** into the account (never overwritten).

Everything below is one-time configuration outside the code. Until it's done, the app just stays in
guest mode — no crashes, no sign-in UI.

## 1. Create a Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL` (e.g. `https://abcd1234.supabase.co`)
   - **anon / publishable key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   Both are safe to expose to the browser — Row Level Security (step 3) is what protects the data.
   **Never** use the *secret* key or the database password in this app; they are not needed and must
   stay server-side only. If either was ever shared, rotate it in the dashboard.

## 2. Set the environment variables

Local dev — create `.env.local` (see `.env.local.example`):

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Production (Vercel) — add the same two variables under **Project → Settings → Environment Variables**,
then redeploy (they're inlined at build time).

## 3. Create the table + RLS

In the Supabase dashboard: **SQL Editor → New query**, paste the contents of
[`supabase/schema.sql`](../supabase/schema.sql), and **Run**. This creates the `user_state` table (one
JSON blob per user) and Row Level Security policies so each user can only read/write their own row.

## 4. Enable auth providers

**Authentication → Providers:**

- **Email** — enable. Keep "Confirm email" on (recommended) or off for instant sign-up. The built-in
  **reset-password** email is on by default; leave it enabled.
- **Google** — enable, then paste a Google OAuth **Client ID** and **Client secret**:
  1. In [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials,
     create an **OAuth client ID** (type: Web application).
  2. Add the **Authorized redirect URI** that Supabase shows you on the Google provider page
     (it looks like `https://<project-ref>.supabase.co/auth/v1/callback`).
  3. Copy the client id/secret back into Supabase.

**Authentication → URL Configuration:**

- **Site URL** → your production URL (e.g. `https://your-app.vercel.app`).
- **Redirect URLs** → add both:
  - `https://your-app.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback` (for local dev)

## How it fits together

- `proxy.ts` — refreshes the auth session cookie on navigation (Next.js 16 renamed `middleware` →
  `proxy`). Never gates routes; guest mode always works.
- `app/auth/callback/route.ts` — exchanges the OAuth / reset-email code for a session.
- `lib/supabase/{client,server}.ts` — browser + server clients; both return `null` (guest mode) when
  the env vars are absent.
- `components/sync/SyncProvider.tsx` — on login: pulls the account blob, runs the pure
  `lib/sync/merge.ts` `mergeState(local, cloud)`, writes the result back into the local stores and up
  to Supabase, then debounce-upserts on every change.
- `lib/sync/merge.ts` — pure, unit-tested union merge (mastery dimensions = max, completions = earliest,
  credits = union by idempotency key, planet = chosen wins, tour.seen = OR).

## Test checklist (on your deploy)

1. **Guest** — open in a private window, choose a planet, complete a lesson: progress persists on reload.
2. **Email sign-up** — create an account; confirm via email if enabled; land signed in (avatar in nav).
3. **Merge** — as a guest do a lesson, then sign in: the guest progress is present in the account.
4. **Cross-device** — sign in on a second device/browser: the same progress appears.
5. **Google** — "Continue with Google" completes and returns you signed in.
6. **Reset** — "Forgot password?" → email → link → set a new password → sign in with it.
7. **Sign out** — progress stays locally; nav shows "Sign in" again.
