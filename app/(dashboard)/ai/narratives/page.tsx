"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/domain/field";
import { Select } from "@/components/ui/select";

type Narrative = {
  id: string;
  reportId: string;
  tone: "clinical" | "patient_friendly";
  draftText: string;
  generatedAt: string;
};

const TONE_LABELS: Record<Narrative["tone"], string> = {
  clinical: "Clinical",
  patient_friendly: "Patient Friendly",
};

const TONE_BADGE: Record<Narrative["tone"], "info" | "success"> = {
  clinical: "info",
  patient_friendly: "success",
};

function shortId(id: string) {
  return id.length > 8 ? id.slice(0, 8) + "…" : id;
}

export default function NarrativesPage() {
  const [narratives, setNarratives] = useState<Narrative[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    reportId: "",
    tone: "clinical" as Narrative["tone"],
  });

  const load = async () => {
    try {
      const res = await apiRequest<Narrative[]>("/api/v1/ai/narratives/drafts");
      setNarratives(res.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/api/v1/ai/narratives/drafts", {
        method: "POST",
        body: { reportId: form.reportId, tone: form.tone },
      });
      setForm({ reportId: "", tone: "clinical" });
      setShowForm(false);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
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
    <div className="space-y-6">
      {/* Module description */}
      <Card className="border-blue-200 bg-blue-50/60 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-blue-100">
            <span className="text-base text-blue-600">📝</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--foreground)]">Automated Report Narratives</h1>
            <p className="mt-1 text-sm text-blue-700">
              AI generates clinical interpretations and patient-friendly summaries from laboratory results. Narratives
              can be drafted in clinical or plain language tone and attached to reports for physician review.
            </p>
          </div>
        </div>
      </Card>

      <ErrorText message={error} />

      {/* Generate narrative */}
      <PageSection
        title="Generate Narrative"
        subtitle="Create AI-drafted interpretations for lab reports"
        actions={
          <Button size="sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ New Narrative"}
          </Button>
        }
      >
        {showForm && (
          <form
            className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 animate-fade-in"
            onSubmit={submit}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Report ID">
                <Input
                  value={form.reportId}
                  onChange={(e) => setForm((p) => ({ ...p, reportId: e.target.value }))}
                  placeholder="Enter the report identifier"
                  required
                />
              </Field>
              <Field label="Tone">
                <Select
                  value={form.tone}
                  onChange={(e) => setForm((p) => ({ ...p, tone: e.target.value as Narrative["tone"] }))}
                >
                  <option value="clinical">Clinical — Professional medical language</option>
                  <option value="patient_friendly">Patient Friendly — Plain language summary</option>
                </Select>
              </Field>
            </div>
            <div className="mt-4">
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? <><Spinner size="sm" /> Generating…</> : "Generate Narrative"}
              </Button>
            </div>
          </form>
        )}
      </PageSection>

      {/* Narrative list */}
      <PageSection title="Draft Narratives" subtitle="AI-generated report interpretations">
        {narratives.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
            <div className="mb-2 text-3xl opacity-30">📋</div>
            <p className="text-sm text-[var(--color-muted)]">No narratives generated yet. Create one to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {narratives.map((n) => (
              <Card key={n.id} className="p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge tone={TONE_BADGE[n.tone]}>{TONE_LABELS[n.tone]}</Badge>
                  <span className="text-sm text-[var(--color-muted)]">
                    Report:{" "}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-700">
                      {shortId(n.reportId)}
                    </code>
                  </span>
                  <span className="text-xs text-[var(--color-muted)]">
                    {new Date(n.generatedAt).toLocaleString()}
                  </span>
                </div>
                <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--foreground)]">
                    {n.draftText}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PageSection>
    </div>
  );
}
