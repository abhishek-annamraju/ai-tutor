"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthShell, AuthDisabledCard, AuthNotice, Field, authInputClass } from "@/components/auth/AuthUI";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!supabase) return <AuthDisabledCard />;

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setBusy(true);
    setError("");
    // The recovery link (via /auth/callback) established a session, so updateUser can set the new password.
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    setDone(true);
    setBusy(false);
    setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 1400);
  };

  return (
    <AuthShell
      emotion="determined"
      greeting="New password, fresh start. Let's lock your account back down."
      title="Set a new password"
      subtitle="Choose a strong password you'll remember."
      footer={
        <Link href="/login" className="font-medium text-accent hover:underline">
          ← Back to sign in
        </Link>
      }
    >
      {done ? (
        <AuthNotice tone="success">Password updated! Taking you home…</AuthNotice>
      ) : (
        <form onSubmit={updatePassword} className="space-y-4">
          <AuthNotice tone="error">{error}</AuthNotice>
          <Field label="New password" id="password">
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
          <Field label="Confirm password" id="confirm">
            <input
              id="confirm"
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={authInputClass}
              placeholder="Re-enter your password"
            />
          </Field>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-[#062430] transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Updating…" : "Update password"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
