"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { readStoredAuth, writeStoredAuth } from "@/lib/api/session";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Session } from "@/lib/core/auth/types";

type UserProfile = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export default function SettingsPage() {
  const { push } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const [profileForm, setProfileForm] = useState({ fullName: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({ newPassword: "", confirmPassword: "" });
  const [passwordError, setPasswordError] = useState<string>();

  useEffect(() => {
    apiRequest<UserProfile>("/api/v1/auth/profile")
      .then((res) => {
        setProfile(res.data);
        setProfileForm({ fullName: res.data.fullName, email: res.data.email });
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const updateSession = (updates: Partial<Session>) => {
    const auth = readStoredAuth();
    if (auth) {
      const updatedSession = { ...auth.session, ...updates };
      const sessionHeader = btoa(JSON.stringify(updatedSession));
      writeStoredAuth({ session: updatedSession, sessionHeader });
    }
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(undefined);

    try {
      const res = await apiRequest<UserProfile>("/api/v1/auth/profile", {
        method: "PATCH",
        body: { fullName: profileForm.fullName, email: profileForm.email },
      });
      setProfile(res.data);
      updateSession({ fullName: res.data.fullName, email: res.data.email });
      push("Profile updated", "Your profile has been saved.", "success");
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError(undefined);

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/api/v1/auth/profile", {
        method: "PATCH",
        body: { password: passwordForm.newPassword },
      });
      setPasswordForm({ newPassword: "", confirmPassword: "" });
      push("Password changed", "Your password has been updated.", "success");
    } catch (e) {
      setPasswordError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  const roleTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
    lab_admin: "purple",
    pathologist: "success",
    lab_technician: "info",
    phlebotomist: "warning",
    compliance_officer: "info",
    read_only: "default",
  };

  return (
    <div className="space-y-6">
      {/* Account Overview */}
      {profile && (
        <Card className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-2xl font-bold text-white">
              {profile.fullName
                .split(" ")
                .slice(0, 2)
                .map((s) => s[0]?.toUpperCase() ?? "")
                .join("")}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-[var(--foreground)]">{profile.fullName}</h2>
              <p className="text-sm text-[var(--color-muted)]">{profile.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge tone={roleTone[profile.role] ?? "default"}>
                  {profile.role.replace(/_/g, " ")}
                </Badge>
                <Badge tone={profile.status === "active" ? "success" : "warning"}>
                  {profile.status}
                </Badge>
              </div>
            </div>
            <div className="text-right text-xs text-[var(--color-muted)]">
              <p>Member since</p>
              <p className="font-medium">{new Date(profile.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Profile Settings */}
      <PageSection title="Profile Settings" subtitle="Update your personal information">
        <form onSubmit={saveProfile} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full Name">
              <Input
                value={profileForm.fullName}
                onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
            </Field>
            <Field label="Email Address">
              <Input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </Field>
          </div>
          <ErrorText message={error} />
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} size="sm">
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </PageSection>

      {/* Change Password */}
      <PageSection title="Change Password" subtitle="Update your account password">
        <form onSubmit={changePassword} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="New Password" hint="Minimum 6 characters">
              <Input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="Enter new password"
                required
                autoComplete="new-password"
              />
            </Field>
            <Field label="Confirm Password">
              <Input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                placeholder="Repeat new password"
                required
                autoComplete="new-password"
              />
            </Field>
          </div>
          <ErrorText message={passwordError} />
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} size="sm">
              {saving ? "Updating..." : "Change Password"}
            </Button>
          </div>
        </form>
      </PageSection>

      {/* Session Info */}
      <PageSection title="Session Information" subtitle="Current session details">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
            <p className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">User ID</p>
            <code className="mt-1 block text-xs font-mono text-[var(--foreground)] break-all">{profile?.id}</code>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
            <p className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">Role</p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{profile?.role.replace(/_/g, " ")}</p>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
            <p className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">Last Updated</p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{profile?.updatedAt ? new Date(profile.updatedAt).toLocaleString() : "-"}</p>
          </div>
        </div>
      </PageSection>
    </div>
  );
}
