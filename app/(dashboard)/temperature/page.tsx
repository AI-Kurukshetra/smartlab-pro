"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";

type TemperatureSummary = { totalReadings: number; outOfRange: number; complianceRate: number };
type Reading = { id: string; equipmentId: string; location: string; celsius: number; minCelsius: number; maxCelsius: number; recordedAt: string; inRange: boolean };

export default function TemperaturePage() {
  const [summary, setSummary] = useState<TemperatureSummary | null>(null);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [error, setError] = useState<string>();
  const [form, setForm] = useState({ equipmentId: "", location: "", celsius: "", minCelsius: "", maxCelsius: "" });

  const load = async () => {
    try {
      const res = await apiRequest<{ summary: TemperatureSummary; readings: Reading[] }>("/api/v1/equipment/temperature");
      setSummary(res.data.summary);
      setReadings(res.data.readings);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const record = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/equipment/temperature", {
        method: "POST",
        body: {
          equipmentId: form.equipmentId,
          location: form.location,
          celsius: Number(form.celsius),
          minCelsius: Number(form.minCelsius),
          maxCelsius: Number(form.maxCelsius),
        },
      });
      setForm({ equipmentId: "", location: "", celsius: "", minCelsius: "", maxCelsius: "" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Temperature Monitoring</p>
        <p className="mt-1 text-xs text-blue-700">Track environmental conditions for cold-chain compliance. Record and validate equipment temperatures against acceptable ranges to ensure specimen and reagent integrity.</p>
      </div>

      <PageSection title="Temperature Compliance" subtitle="Track cold-chain and ambient equipment readings.">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Readings</p><p className="text-2xl font-semibold">{summary?.totalReadings ?? 0}</p></div>
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Out of Range</p><p className="text-2xl font-semibold text-[var(--color-error)]">{summary?.outOfRange ?? 0}</p></div>
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Compliance</p><p className="text-2xl font-semibold">{Math.round((summary?.complianceRate ?? 0) * 100)}%</p></div>
        </div>
      </PageSection>

      <PageSection title="Record Temperature" subtitle="Capture a new environmental reading.">
        <form className="grid gap-3 md:grid-cols-5" onSubmit={record}>
          <Field label="Equipment ID"><Input value={form.equipmentId} onChange={(e) => setForm((p) => ({ ...p, equipmentId: e.target.value }))} required /></Field>
          <Field label="Location"><Input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} required /></Field>
          <Field label="Celsius"><Input type="number" step="0.1" value={form.celsius} onChange={(e) => setForm((p) => ({ ...p, celsius: e.target.value }))} required /></Field>
          <Field label="Min"><Input type="number" step="0.1" value={form.minCelsius} onChange={(e) => setForm((p) => ({ ...p, minCelsius: e.target.value }))} required /></Field>
          <Field label="Max"><Input type="number" step="0.1" value={form.maxCelsius} onChange={(e) => setForm((p) => ({ ...p, maxCelsius: e.target.value }))} required /></Field>
          <div className="md:col-span-5"><Button type="submit">Record</Button></div>
        </form>
        <ErrorText message={error} />
      </PageSection>

      <PageSection title="Readings" subtitle="Latest equipment temperature events.">
        <DataTable
          columns={["Equipment", "Location", "Celsius", "Range", "In Range", "Recorded At"]}
          rows={readings.map((reading) => [
            reading.equipmentId,
            reading.location,
            reading.celsius,
            `${reading.minCelsius} - ${reading.maxCelsius}`,
            reading.inRange ? "yes" : "no",
            new Date(reading.recordedAt).toLocaleString(),
          ])}
          emptyMessage="No temperature readings available."
        />
      </PageSection>
    </div>
  );
}