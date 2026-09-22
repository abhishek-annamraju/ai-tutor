"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { NivCoach } from "@/components/ui/Niv";
import type { NivEmotion } from "@/components/ui/Niv";
import { Card } from "@/components/ui/Card";

/** Shared input styling for the auth forms — matches the token-driven surface/border system. */
export const authInputClass =
  "w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-accent/60 focus:ring-2 focus:ring-accent/20";

/** A centered auth page: Niv sets the tone up top, the form lives in a Card. */
export function AuthShell({
  emotion,
  greeting,
  title,
  subtitle,
  children,
  footer,
}: {
  emotion: NivEmotion;
  greeting: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-md flex-col justify-center gap-5 px-4 py-10">
      <NivCoach emotion={emotion} text={greeting} size={72} className="justify-center" />
      <Card>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </Card>
      {footer && <p className="text-center text-sm text-muted">{footer}</p>}
    </div>
  );
}

/** A labelled field. */
export function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

/** An inline error/notice, colour + icon so it never relies on colour alone. */
export function AuthNotice({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  if (!children) return null;
  const styles =
    tone === "error"
      ? "border-danger/40 bg-[var(--danger-soft)] text-danger"
      : "border-success/40 bg-[var(--success-soft)] text-success";
  return (
    <p role="status" className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-sm ${styles}`}>
      <span aria-hidden="true">{tone === "error" ? "⚠️" : "✅"}</span>
      <span>{children}</span>
    </p>
  );
}

/** "Continue with Google" — a Google-marked OAuth button. */
export function GoogleButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center justify-center gap-2.5 rounded-full border border-border bg-surface-2 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <GoogleGlyph />
      Continue with Google
    </button>
  );
}

/** A divider like "— or —" between OAuth and the email form. */
export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Shown on every auth page when Supabase isn't configured — the app is guest-only. */
export function AuthDisabledCard() {
  return (
    <AuthShell
      emotion="curious"
      greeting="You're exploring as a guest — everything you learn is saved on this device."
      title="Accounts aren't enabled here"
      subtitle="Sign-in and cross-device sync need a Supabase project configured for this deployment. Your progress is safe locally in the meantime."
    >
      <Link
        href="/"
        className="inline-flex w-full items-center justify-center rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-[#062430] transition-transform hover:scale-[1.02]"
      >
        Keep exploring →
      </Link>
    </AuthShell>
  );
}

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}
