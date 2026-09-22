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

