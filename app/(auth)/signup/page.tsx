"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthShell, AuthDisabledCard, AuthNotice, Field, authInputClass } from "@/components/auth/AuthUI";

export default function SignupPage() {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  if (!supabase) return <AuthDisabledCard />;

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    setError("");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    // If email confirmation is on, there's no session yet — tell the learner to check their inbox.
    if (data.session) {
      router.push("/");
      router.refresh();
    } else {
      setNotice("Almost there! Check your email to confirm your account, then sign in.");
      setBusy(false);
    }
  };

  return (
    <AuthShell
      emotion="welcome"
      greeting="Let's make it yours — an account keeps your colony safe across every device."
      title="Create your account"
      subtitle="Free, and your guest progress on this device comes with you."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <form onSubmit={signUp} className="space-y-4">
          <AuthNotice tone="error">{error}</AuthNotice>
          <AuthNotice tone="success">{notice}</AuthNotice>
          <Field label="Email" id="email">
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={authInputClass}
              placeholder="you@example.com"
            />
          </Field>
          <Field label="Password" id="password">
            <input
              id="password"
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={authInputClass}
              placeholder="At least 6 characters"
            />
          </Field>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-[#062430] transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>
        <Link
          href="/"
          className="flex w-full items-center justify-center rounded-full border border-border bg-surface-2 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/50"
        >
          Continue as guest →
        </Link>
      </div>
    </AuthShell>
  );
}
