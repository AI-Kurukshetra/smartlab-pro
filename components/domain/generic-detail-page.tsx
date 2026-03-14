"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { ErrorText } from "@/components/domain/error-text";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";

type DetailRecord = { id: string; name?: string; status?: string; notes?: string; [k: string]: unknown };

const STATUS_TONES: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  active: "success",
  completed: "info",
  failed: "error",
  draft: "default",
  scheduled: "purple",
  archived: "default",
  overdue: "warning",
};

export function GenericDetailPage({ title, endpoint }: { title: string; endpoint: string }) {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [item, setItem] = useState<DetailRecord | null>(null);
  const [form, setForm] = useState({ name: "", status: "active", notes: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<DetailRecord>(`${endpoint}/${params.id}`)
      .then((res) => {
        setItem(res.data);
        setForm({ name: String(res.data.name ?? ""), status: String(res.data.status ?? "active"), notes: String(res.data.notes ?? "") });
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [endpoint, params.id]);

  const save = async (event: FormEvent) => {
    event.preventDefault();

    try {
      await apiRequest(`${endpoint}/${params.id}`, { method: "PATCH", body: form });
      push(`${title} updated`, "Changes saved.", "success");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <PageSection
      title={`${title} Detail`}
      subtitle="View and update record"
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.back()}>
          ← Back
        </Button>
      }
    >
      <ErrorText message={error} />

      {item && (
        <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
          <code className="rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)] px-3 py-1 text-xs font-mono text-[var(--color-muted)]">
            ID: {item.id}
          </code>
          {item.status && (
            <Badge tone={STATUS_TONES[item.status] ?? "default"}>{item.status}</Badge>
          )}
        </div>
      )}

      <form className="grid gap-5 md:grid-cols-3" onSubmit={save}>
        <Field label="Name">
          <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
            <option value="overdue">Overdue</option>
          </Select>
        </Field>
        <Field label="Notes">
          <Input value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} placeholder="Add notes..." />
        </Field>
        <div className="md:col-span-3 flex gap-3 pt-2">
          <Button type="submit">Save Changes</Button>
          <Button type="button" variant="secondary" onClick={() => router.back()}>Discard</Button>
        </div>
      </form>
    </PageSection>
  );
}
