"use client";

import { useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthShell, AuthDisabledCard, AuthNotice, Field, authInputClass } from "@/components/auth/AuthUI";

export default function ForgotPasswordPage() {
  const supabase = getSupabaseBrowserClient();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!supabase) return <AuthDisabledCard />;

  const sendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    // The email link lands on /auth/callback, which exchanges the code then forwards to /reset-password.
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    setSent(true);
    setBusy(false);
  };

  return (
    <AuthShell
      emotion="encourage"
      greeting="Locked out? No problem — I'll help you back in."
      title="Reset your password"
      subtitle="Enter your email and we'll send you a secure reset link."
      footer={
        <Link href="/login" className="font-medium text-accent hover:underline">
          ← Back to sign in
        </Link>
      }
    >
      {sent ? (
        <AuthNotice tone="success">
          If an account exists for <strong>{email}</strong>, a reset link is on its way. Check your inbox.
        </AuthNotice>
      ) : (
        <form onSubmit={sendReset} className="space-y-4">
          <AuthNotice tone="error">{error}</AuthNotice>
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
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-[#062430] transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
