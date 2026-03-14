"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { writeStoredAuth } from "@/lib/api/session";
import { Session } from "@/lib/core/auth/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type RegisterResponse = {
  data?: { session?: Session; sessionHeader?: string };
  error?: { message?: string };
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "lab_technician",
  });
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          fullName: form.fullName,
          role: form.role,
        }),
      });

      const payload = (await response.json()) as RegisterResponse;

      if (!response.ok || !payload.data) {
        setError(payload.error?.message ?? "Registration failed");
        return;
      }

      if (!payload.data.session || !payload.data.sessionHeader) {
        setError("Invalid registration response");
        return;
      }

      writeStoredAuth({ session: payload.data.session, sessionHeader: payload.data.sessionHeader });
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to reach registration endpoint");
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
            Join the Future<br />of Lab Management
          </h2>
          <p className="max-w-md text-base leading-relaxed text-white/70">
            Create your account to access powerful laboratory workflows, real-time quality monitoring, and AI-powered insights.
          </p>
          <div className="grid grid-cols-2 gap-4 text-sm text-white/70">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs text-white">✓</span>
              <span>Sample Tracking</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs text-white">✓</span>
              <span>QC Dashboard</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs text-white">✓</span>
              <span>FHIR Integration</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs text-white">✓</span>
              <span>AI Insights</span>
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
            <h1 className="text-2xl font-bold text-[var(--foreground)]">Create your account</h1>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Get started with SmartLab Pro in seconds.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                Full name
              </label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Dr. Jane Smith"
                required
                autoComplete="name"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                Email address
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@lab.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                Role
              </label>
              <Select
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              >
                <option value="lab_technician">Lab Technician</option>
                <option value="pathologist">Pathologist</option>
                <option value="phlebotomist">Phlebotomist</option>
                <option value="compliance_officer">Compliance Officer</option>
                <option value="read_only">Read Only</option>
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                Password
              </label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Minimum 6 characters"
                required
                autoComplete="new-password"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                Confirm password
              </label>
              <Input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                placeholder="Repeat your password"
                required
                autoComplete="new-password"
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
                  Creating account...
                </span>
              ) : (
                "Create account"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--color-muted)]">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-[var(--color-primary)] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
