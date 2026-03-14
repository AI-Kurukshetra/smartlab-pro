"use client";

import { ReactNode, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { readStoredAuth } from "@/lib/api/session";
import { Session } from "@/lib/core/auth/types";
import { AppShell } from "@/components/layout/app-shell";

export function ProtectedLayout({ children }: { children: ReactNode }) {
  const [session] = useState<Session | null>(() => readStoredAuth()?.session ?? null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      window.location.assign("/login");
      return;
    }

    apiRequest<{ userId: string }>("/api/v1/auth/session")
      .catch(() => {
        window.location.assign("/login");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [session]);

  if (loading || !session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--background)]">
        <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-xl font-bold text-white shadow-[var(--shadow-lg)]">
          S
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-[var(--color-primary-muted)] border-t-[var(--color-primary)]" />
          <p className="text-sm text-[var(--color-muted)]">Loading SmartLab Pro...</p>
        </div>
      </div>
    );
  }

  return <AppShell session={session}>{children}</AppShell>;
}
