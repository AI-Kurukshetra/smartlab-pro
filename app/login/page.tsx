"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { writeStoredAuth } from "@/lib/api/session";
import { Session } from "@/lib/core/auth/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LoginResponse = {
  data?: { session?: Session; sessionHeader?: string };
  error?: { message?: string };
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@smartlab.local");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setLoading(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json()) as LoginResponse;

      if (!response.ok || !payload.data) {
        setError(payload.error?.message ?? "Login failed");
        return;
      }

      if (!payload.data.session || !payload.data.sessionHeader) {
        setError("Invalid login response");
        return;
      }

      writeStoredAuth({ session: payload.data.session, sessionHeader: payload.data.sessionHeader });
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to reach login endpoint");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
      <div className="hidden w-[45%] flex-col justify-between overflow-hidden bg-[var(--color-primary)] p-12 lg:flex">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-white/20 text-lg font-bold text-white">
              S
            </div>
            <span className="text-lg font-bold text-white tracking-tight">SmartLab Pro</span>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-4xl font-bold leading-tight text-white">
            Next-Generation<br />Laboratory System
          </h2>
          <p className="max-w-md text-base leading-relaxed text-white/70">
            Streamline sample tracking, test management, and quality control with an intelligent platform built for modern laboratories.
          </p>
          <div className="flex gap-8 text-sm text-white/60">
            <div>
              <p className="text-2xl font-bold text-white">99.9%</p>
              <p>Uptime SLA</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">CLIA</p>
              <p>Compliant</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">HL7</p>
              <p>FHIR Ready</p>
            </div>
          </div>
        </div>

        <div className="relative h-40">
          <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-white/5" />
          <div className="absolute -bottom-10 left-40 h-40 w-40 rounded-full bg-white/5" />
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-sm font-bold text-white">
                S
              </div>
              <span className="text-lg font-bold tracking-tight">SmartLab Pro</span>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[var(--foreground)]">Welcome back</h1>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Sign in to your SmartLab Pro account to continue.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                Email address
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@lab.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="animate-fade-in flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-rose-200 bg-rose-50 px-4 py-3">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-200 text-[10px] font-bold text-rose-700">!</span>
                <p className="text-sm text-rose-700">{error}</p>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full h-11 text-sm">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing in...
                </span>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--color-muted)]">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-medium text-[var(--color-primary)] hover:underline">
                Create account
              </Link>
            </p>
          </div>

          <div className="mt-6 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3">
            <p className="text-xs text-[var(--color-muted-foreground)] text-center">
              Demo: <code className="rounded bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[var(--color-muted)]">admin@smartlab.local</code> / <code className="rounded bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[var(--color-muted)]">admin123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
