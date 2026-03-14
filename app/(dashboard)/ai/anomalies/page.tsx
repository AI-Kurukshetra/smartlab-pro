"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";
import { DataTable } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/domain/field";
import { Select } from "@/components/ui/select";

type Anomaly = {
  id: string;
  resultId: string;
  severity: "high" | "medium" | "low";
  reason: string;
  score: number;
  status: "open" | "confirmed" | "overridden";
  createdAt: string;
};

const SEVERITY_TONE: Record<Anomaly["severity"], "error" | "warning" | "info"> = {
  high: "error",
  medium: "warning",
  low: "info",
};

const STATUS_TONE: Record<Anomaly["status"], "warning" | "success" | "default"> = {
  open: "warning",
  confirmed: "success",
  overridden: "default",
};

function shortId(id: string) {
  return id.length > 8 ? id.slice(0, 8) + "…" : id;
}

export default function AnomaliesPage() {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [overrideTarget, setOverrideTarget] = useState<string | null>(null);
  const [overrideForm, setOverrideForm] = useState({ decision: "accept" as "accept" | "reject", rationale: "" });
  const [overrideLoading, setOverrideLoading] = useState(false);

  const load = async () => {
    try {
      const res = await apiRequest<Anomaly[]>("/api/v1/ai/anomalies");
      setAnomalies(res.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const runDetection = async () => {
    setRunning(true);
    try {
      await apiRequest("/api/v1/ai/anomalies", {
        method: "POST",
        body: { minimumScore: 0.5 },
      });
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRunning(false);
    }
  };

  const submitOverride = async (e: FormEvent) => {
    e.preventDefault();
    if (!overrideTarget) return;
    setOverrideLoading(true);
    try {
      await apiRequest("/api/v1/ai/governance/overrides", {
        method: "POST",
        body: {
          anomalyId: overrideTarget,
          decision: overrideForm.decision,
          rationale: overrideForm.rationale,
        },
      });
      setOverrideTarget(null);
      setOverrideForm({ decision: "accept", rationale: "" });
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOverrideLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  const openCount = anomalies.filter((a) => a.status === "open").length;
  const highCount = anomalies.filter((a) => a.severity === "high").length;

  return (
    <div className="space-y-6">
      {/* Module description */}
      <Card className="border-blue-200 bg-blue-50/60 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-blue-100">
            <span className="text-base text-blue-600">🔬</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--foreground)]">AI-Powered Result Verification</h1>
            <p className="mt-1 text-sm text-blue-700">
              Machine learning-based anomaly detection identifies unusual test results by analyzing patterns in
              historical data. Flagged results are reviewed by lab staff who can accept or override the AI&apos;s findings.
            </p>
          </div>
        </div>
      </Card>

      <ErrorText message={error} />

      {/* Summary stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">Total Anomalies</p>
          <p className="mt-2 text-2xl font-bold text-[var(--foreground)]">{anomalies.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">Open</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">{openCount}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">High Severity</p>
          <p className="mt-2 text-2xl font-bold text-rose-600">{highCount}</p>
        </Card>
      </div>

      {/* Anomaly list */}
      <PageSection
        title="Detected Anomalies"
        subtitle="AI-flagged test results requiring review"
        actions={
          <Button size="sm" onClick={runDetection} disabled={running}>
            {running ? <><Spinner size="sm" /> Running…</> : "Run Anomaly Detection"}
          </Button>
        }
      >
        <DataTable
          columns={["Result", "Severity", "Score", "Reason", "Status", "Detected", "Actions"]}
          rows={anomalies.map((a) => [
            <code key={`${a.id}-r`} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-700">
              {shortId(a.resultId)}
            </code>,
            <Badge key={`${a.id}-sev`} tone={SEVERITY_TONE[a.severity]}>{a.severity}</Badge>,
            <span key={`${a.id}-sc`} className="font-mono text-sm">{(a.score * 100).toFixed(0)}%</span>,
            <span key={`${a.id}-re`} className="max-w-[240px] truncate text-sm">{a.reason}</span>,
            <Badge key={`${a.id}-st`} tone={STATUS_TONE[a.status]}>{a.status}</Badge>,
            <span key={`${a.id}-d`} className="text-xs text-[var(--color-muted)]">
              {new Date(a.createdAt).toLocaleString()}
            </span>,
            a.status === "open" ? (
              <Button
                key={`${a.id}-btn`}
                size="sm"
                variant="outline"
                onClick={() => {
                  setOverrideTarget(a.id);
                  setOverrideForm({ decision: "accept", rationale: "" });
                }}
              >
                Override
              </Button>
            ) : (
              <span key={`${a.id}-na`} className="text-xs text-[var(--color-muted)]">—</span>
            ),
          ])}
          emptyMessage="No anomalies detected. Run a detection scan to begin."
        />
      </PageSection>

      {/* Override modal-like form */}
      {overrideTarget && (
        <PageSection title="Override Anomaly" subtitle="Provide your decision and rationale for this anomaly">
          <form
            className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 animate-fade-in"
            onSubmit={submitOverride}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Decision">
                <Select
                  value={overrideForm.decision}
                  onChange={(e) =>
                    setOverrideForm((p) => ({ ...p, decision: e.target.value as "accept" | "reject" }))
                  }
                >
                  <option value="accept">Accept — Confirm anomaly</option>
                  <option value="reject">Reject — False positive</option>
                </Select>
              </Field>
              <Field label="Rationale">
                <Input
                  value={overrideForm.rationale}
                  onChange={(e) => setOverrideForm((p) => ({ ...p, rationale: e.target.value }))}
                  placeholder="Explain your decision…"
                  required
                />
              </Field>
            </div>
            <div className="mt-4 flex gap-2">
              <Button type="submit" size="sm" disabled={overrideLoading}>
                {overrideLoading ? <><Spinner size="sm" /> Submitting…</> : "Submit Override"}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setOverrideTarget(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </PageSection>
      )}
    </div>
  );
}
