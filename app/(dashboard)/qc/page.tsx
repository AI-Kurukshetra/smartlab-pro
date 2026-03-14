"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { readStoredAuth } from "@/lib/api/session";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";
import { DataTable } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";

type QcDashboard = {
  summary: {
    totalMeasurements: number;
    outOfControl: number;
    controlRate: number;
    criticalResults: number;
    approvedResults: number;
  };
  analytes: Record<string, { total: number; outOfControl: number }>;
  recentMeasurements: Array<{
    id: string;
    analyteCode: string;
    value: number;
    lowerLimit: number;
    upperLimit: number;
    measuredAt: string;
    inControl: boolean;
  }>;
};

type Measurement = {
  id: string;
  analyteCode: string;
  value: number;
  lowerLimit: number;
  upperLimit: number;
  measuredAt: string;
  instrumentId?: string;
  inControl: boolean;
};

const SUMMARY_CARDS = [
  { key: "totalMeasurements", label: "Total Measurements", icon: "📊", color: "text-blue-600", bg: "bg-blue-50" },
  { key: "outOfControl", label: "Out of Control", icon: "⚠", color: "text-rose-600", bg: "bg-rose-50" },
  { key: "controlRate", label: "Control Rate", icon: "✓", color: "text-emerald-600", bg: "bg-emerald-50", format: "percent" as const },
  { key: "criticalResults", label: "Critical Results", icon: "🔴", color: "text-amber-600", bg: "bg-amber-50" },
  { key: "approvedResults", label: "Approved Results", icon: "✅", color: "text-violet-600", bg: "bg-violet-50" },
];

export default function QcDashboardPage() {
  const [dashboard, setDashboard] = useState<QcDashboard | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ analyteCode: "", value: "", lowerLimit: "", upperLimit: "", instrumentId: "" });

  const load = async () => {
    try {
      const [dashRes, measurementsRes] = await Promise.all([
        apiRequest<QcDashboard>("/api/v1/qc/dashboard"),
        apiRequest<Measurement[]>("/api/v1/qc/measurements", { query: { page: 1, pageSize: 100 } }),
      ]);
      setDashboard(dashRes.data);
      setMeasurements(measurementsRes.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const auth = readStoredAuth();
    if (!auth?.sessionHeader) return;

    const stream = new EventSource(`/api/v1/realtime/stream?session=${encodeURIComponent(auth.sessionHeader)}`);
    stream.addEventListener("qc", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as QcDashboard;
      setDashboard(payload);
    });
    return () => { stream.close(); };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/qc/measurements", {
        method: "POST",
        body: {
          analyteCode: form.analyteCode,
          value: Number(form.value),
          lowerLimit: Number(form.lowerLimit),
          upperLimit: Number(form.upperLimit),
          ...(form.instrumentId ? { instrumentId: form.instrumentId } : {}),
        },
      });
      setForm({ analyteCode: "", value: "", lowerLimit: "", upperLimit: "", instrumentId: "" });
      setShowForm(false);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const analyteRows = useMemo(
    () =>
      Object.entries(dashboard?.analytes ?? {}).map(([code, value]) => [
        <span key={`${code}-n`} className="font-medium">{code}</span>,
        value.total,
        <span key={`${code}-o`} className={value.outOfControl > 0 ? "font-semibold text-[var(--color-error)]" : ""}>{value.outOfControl}</span>,
        <Badge
          key={`${code}-r`}
          tone={((value.total - value.outOfControl) / Math.max(value.total, 1)) >= 0.95 ? "success" : "warning"}
        >
          {`${Math.round(((value.total - value.outOfControl) / Math.max(value.total, 1)) * 100)}%`}
        </Badge>,
      ]),
    [dashboard],
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Quality Control</p>
        <p className="mt-1 text-xs text-blue-700">Monitor analytical performance through Levey-Jennings statistical process control. Track control measurements, detect out-of-control conditions, and ensure result accuracy meets CLIA/CAP standards.</p>
      </div>

      {/* Summary Cards */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">QC Overview</h2>
          <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--color-success)] animate-pulse" />
            Live
          </div>
        </div>
        <ErrorText message={error} />
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {SUMMARY_CARDS.map((card, i) => {
            const val = (dashboard?.summary as Record<string, number> | undefined)?.[card.key] ?? 0;
            const display = card.format === "percent" ? `${Math.round(val * 100)}%` : val;
            return (
              <Card key={card.key} className={`p-5 animate-fade-in stagger-${i + 1}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">{card.label}</p>
                    <p className="mt-2 text-2xl font-bold text-[var(--foreground)]">{display}</p>
                  </div>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] ${card.bg}`}>
                    <span className={`text-base ${card.color}`}>{card.icon}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Record Measurement */}
      <PageSection
        title="Record Measurement"
        subtitle="Capture QC control values for analytes"
        actions={
          <Button size="sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ New Measurement"}
          </Button>
        }
      >
        {showForm && (
          <form className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 animate-fade-in" onSubmit={submit}>
            <div className="grid gap-4 md:grid-cols-5">
              <Field label="Analyte"><Input value={form.analyteCode} onChange={(e) => setForm((p) => ({ ...p, analyteCode: e.target.value }))} required /></Field>
              <Field label="Value"><Input type="number" step="0.01" value={form.value} onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))} required /></Field>
              <Field label="Lower Limit"><Input type="number" step="0.01" value={form.lowerLimit} onChange={(e) => setForm((p) => ({ ...p, lowerLimit: e.target.value }))} required /></Field>
              <Field label="Upper Limit"><Input type="number" step="0.01" value={form.upperLimit} onChange={(e) => setForm((p) => ({ ...p, upperLimit: e.target.value }))} required /></Field>
              <Field label="Instrument"><Input value={form.instrumentId} onChange={(e) => setForm((p) => ({ ...p, instrumentId: e.target.value }))} placeholder="Optional" /></Field>
            </div>
            <div className="mt-4">
              <Button type="submit" size="sm">Save Measurement</Button>
            </div>
          </form>
        )}
      </PageSection>

      {/* Analyte Summary */}
      <PageSection title="Analyte Summary" subtitle="Statistical process control overview by analyte">
        <DataTable columns={["Analyte", "Total", "Out of Control", "Control Rate"]} rows={analyteRows} emptyMessage="No analyte data recorded yet." />
      </PageSection>

      {/* Recent Measurements */}
      <PageSection title="Recent Measurements" subtitle="Latest QC entries with control window checks">
        <DataTable
          columns={["Analyte", "Value", "Limits", "Measured At", "Status"]}
          rows={measurements.map((m) => [
            <span key={`${m.id}-a`} className="font-medium">{m.analyteCode}</span>,
            <span key={`${m.id}-v`} className="font-mono text-sm">{m.value}</span>,
            <span key={`${m.id}-l`} className="text-xs text-[var(--color-muted)]">{m.lowerLimit} – {m.upperLimit}</span>,
            <span key={`${m.id}-d`} className="text-xs text-[var(--color-muted)]">{new Date(m.measuredAt).toLocaleString()}</span>,
            <Badge key={`${m.id}-s`} tone={m.inControl ? "success" : "error"}>{m.inControl ? "In Control" : "Out of Control"}</Badge>,
          ])}
          emptyMessage="No QC measurements available."
        />
      </PageSection>
    </div>
  );
}
