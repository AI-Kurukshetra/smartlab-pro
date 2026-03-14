"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type Instrument = {
  id: string;
  code: string;
  name: string;
};

export default function CreateMaintenancePage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [loadingInstruments, setLoadingInstruments] = useState(true);
  const [form, setForm] = useState({
    equipmentId: "",
    equipmentName: "",
    frequencyDays: 90,
    lastServiceAt: "",
    nextDueAt: "",
    status: "scheduled" as "scheduled" | "completed" | "overdue",
    notes: "",
  });

  useEffect(() => {
    apiRequest<Instrument[]>("/api/v1/instruments")
      .then((res) => setInstruments(res.data))
      .catch(() => {})
      .finally(() => setLoadingInstruments(false));
  }, []);

  const handleInstrumentSelect = (value: string) => {
    if (value === "__custom__") {
      setForm((p) => ({ ...p, equipmentId: "", equipmentName: "" }));
      return;
    }
    const inst = instruments.find((i) => i.id === value);
    if (inst) {
      setForm((p) => ({ ...p, equipmentId: inst.code, equipmentName: inst.name }));
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      const res = await apiRequest<{ id: string }>("/api/v1/maintenance", {
        method: "POST",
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
      push("Task created", "Maintenance schedule has been added.", "success");
      router.push(`/maintenance/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Schedule Maintenance</p>
        <p className="mt-1 text-xs text-blue-700">Create a new preventive maintenance schedule for laboratory equipment. Link to an existing instrument or enter details manually.</p>
      </div>

      <PageSection
        title="New Maintenance Task"
        subtitle="Fill in the details to schedule a maintenance task."
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push("/maintenance")}>
            ← Back
          </Button>
        }
      >
        <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
          {loadingInstruments ? (
            <div className="md:col-span-3 flex items-center gap-2 text-sm text-[var(--color-muted)]">
              <Spinner /> Loading instruments…
            </div>
          ) : instruments.length > 0 ? (
            <Field label="Select Instrument">
              <Select
                defaultValue="__custom__"
                onChange={(e) => handleInstrumentSelect(e.target.value)}
              >
                <option value="__custom__">— Enter manually —</option>
                {instruments.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.code} — {inst.name}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}

          <Field label="Equipment ID">
            <Input
              value={form.equipmentId}
              onChange={(e) => setForm((p) => ({ ...p, equipmentId: e.target.value }))}
              placeholder="EQ-001"
              required
            />
          </Field>
          <Field label="Equipment Name">
            <Input
              value={form.equipmentName}
              onChange={(e) => setForm((p) => ({ ...p, equipmentName: e.target.value }))}
              placeholder="Chemistry Analyzer A"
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
              {submitting ? "Creating…" : "Schedule Task"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/maintenance")}>
              Cancel
            </Button>
          </div>
        </form>
      </PageSection>
    </div>
  );
}
