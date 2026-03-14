"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type MaintenanceFormData = {
  equipmentId: string;
  equipmentName: string;
  frequencyDays: number;
  lastServiceAt: string;
  nextDueAt: string;
  status: "scheduled" | "completed" | "overdue";
  notes: string;
};

function toLocalDatetime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export default function EditMaintenancePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<MaintenanceFormData>({
    equipmentId: "",
    equipmentName: "",
    frequencyDays: 90,
    lastServiceAt: "",
    nextDueAt: "",
    status: "scheduled",
    notes: "",
  });

  useEffect(() => {
    apiRequest<MaintenanceFormData & { lastServiceAt?: string; notes?: string }>(
      `/api/v1/maintenance/${params.id}`,
    )
      .then((res) =>
        setForm({
          equipmentId: res.data.equipmentId,
          equipmentName: res.data.equipmentName,
          frequencyDays: res.data.frequencyDays,
          lastServiceAt: toLocalDatetime(res.data.lastServiceAt),
          nextDueAt: toLocalDatetime(res.data.nextDueAt),
          status: res.data.status,
          notes: res.data.notes ?? "",
        }),
      )
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      await apiRequest(`/api/v1/maintenance/${params.id}`, {
        method: "PATCH",
        body: {
          equipmentId: form.equipmentId,
          equipmentName: form.equipmentName,
          frequencyDays: form.frequencyDays,
          nextDueAt: new Date(form.nextDueAt).toISOString(),
          status: form.status,
          ...(form.lastServiceAt ? { lastServiceAt: new Date(form.lastServiceAt).toISOString() } : {}),
          ...(form.notes ? { notes: form.notes } : {}),
        },
      });
      push("Task updated", "Maintenance record has been saved.", "success");
      router.push(`/maintenance/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Edit Maintenance Task" subtitle="Loading…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Edit Maintenance Task</p>
        <p className="mt-1 text-xs text-blue-700">Update the maintenance schedule, service dates, or status for this equipment.</p>
      </div>

      <PageSection
        title="Edit Maintenance Task"
        subtitle="Update the details of this maintenance record."
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push(`/maintenance/${params.id}`)}>
            ← Back
          </Button>
        }
      >
        <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
          <Field label="Equipment ID">
            <Input
              value={form.equipmentId}
              onChange={(e) => setForm((p) => ({ ...p, equipmentId: e.target.value }))}
              required
            />
          </Field>
          <Field label="Equipment Name">
            <Input
              value={form.equipmentName}
              onChange={(e) => setForm((p) => ({ ...p, equipmentName: e.target.value }))}
              required
            />
          </Field>
          <Field label="Frequency (days)">
            <Input
              type="number"
              min={1}
              value={form.frequencyDays}
              onChange={(e) => setForm((p) => ({ ...p, frequencyDays: Number(e.target.value) }))}
              required
            />
          </Field>
          <Field label="Last Service Date">
            <Input
              type="datetime-local"
              value={form.lastServiceAt}
              onChange={(e) => setForm((p) => ({ ...p, lastServiceAt: e.target.value }))}
            />
          </Field>
          <Field label="Next Due Date">
            <Input
              type="datetime-local"
              value={form.nextDueAt}
              onChange={(e) => setForm((p) => ({ ...p, nextDueAt: e.target.value }))}
              required
            />
          </Field>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as typeof form.status }))}
              required
            >
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </Select>
          </Field>
          <Field label="Notes">
            <Input
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Optional notes"
            />
          </Field>
          <div className="md:col-span-3">
            <ErrorText message={error} />
          </div>
          <div className="md:col-span-3 flex gap-3">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Save Changes"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push(`/maintenance/${params.id}`)}>
              Cancel
            </Button>
          </div>
        </form>
      </PageSection>
    </div>
  );
}
