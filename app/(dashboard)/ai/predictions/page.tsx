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

type Prediction = {
  id: string;
  modelPurpose: string;
  targetType: string;
  targetId: string;
  horizonDays: number;
  value: number;
  confidence: number;
  generatedAt: string;
};

const PURPOSE_LABELS: Record<string, string> = {
  equipment_failure_prediction: "Equipment Failure",
  inventory_forecast: "Inventory Forecast",
};

const TARGET_TYPE_LABELS: Record<string, string> = {
  equipment: "Equipment",
  inventory_item: "Inventory Item",
};

function confidenceTone(c: number): "success" | "warning" | "error" {
  if (c >= 0.8) return "success";
  if (c >= 0.6) return "warning";
  return "error";
}

function shortId(id: string) {
  return id.length > 8 ? id.slice(0, 8) + "…" : id;
}

function formatValue(value: number, purpose: string): string {
  if (purpose === "equipment_failure_prediction") {
    return `${(value * 100).toFixed(1)}% risk`;
  }
  return value % 1 === 0 ? value.toLocaleString() + " units" : value.toFixed(2);
}

export default function PredictionsPage() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    modelPurpose: "equipment_failure_prediction" as "equipment_failure_prediction" | "inventory_forecast",
    targetType: "equipment" as "equipment" | "inventory_item",
    targetId: "",
    horizonDays: "30",
  });

  const load = async () => {
    try {
      const res = await apiRequest<Prediction[]>("/api/v1/ai/predictions");
      setPredictions(res.data);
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
      await apiRequest("/api/v1/ai/predictions", {
        method: "POST",
        body: {
          modelPurpose: form.modelPurpose,
          targetType: form.targetType,
          targetId: form.targetId,
          horizonDays: Number(form.horizonDays),
        },
      });
      setForm({ modelPurpose: "equipment_failure_prediction", targetType: "equipment", targetId: "", horizonDays: "30" });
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
            <span className="text-base text-blue-600">📈</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--foreground)]">Predictive Analytics Engine</h1>
            <p className="mt-1 text-sm text-blue-700">
              Uses historical trends to forecast equipment failures and inventory demand. Predictions help labs plan
              maintenance schedules proactively and optimize stock levels before shortages occur.
            </p>
          </div>
        </div>
      </Card>

      <ErrorText message={error} />

      {/* Generate prediction */}
      <PageSection
        title="Generate Prediction"
        subtitle="Run predictive models against equipment or inventory targets"
        actions={
          <Button size="sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ New Prediction"}
          </Button>
        }
      >
        {showForm && (
          <form
            className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 animate-fade-in"
            onSubmit={submit}
          >
            <div className="grid gap-4 md:grid-cols-4">
              <Field label="Model Purpose">
                <Select
                  value={form.modelPurpose}
                  onChange={(e) => {
                    const purpose = e.target.value as typeof form.modelPurpose;
                    setForm((p) => ({
                      ...p,
                      modelPurpose: purpose,
                      targetType: purpose === "equipment_failure_prediction" ? "equipment" : "inventory_item",
                    }));
                  }}
                >
                  <option value="equipment_failure_prediction">Equipment Failure Prediction</option>
                  <option value="inventory_forecast">Inventory Forecast</option>
                </Select>
              </Field>
              <Field label="Target Type">
                <Select
                  value={form.targetType}
                  onChange={(e) => setForm((p) => ({ ...p, targetType: e.target.value as typeof form.targetType }))}
                >
                  <option value="equipment">Equipment</option>
                  <option value="inventory_item">Inventory Item</option>
                </Select>
              </Field>
              <Field label="Target ID">
                <Input
                  value={form.targetId}
                  onChange={(e) => setForm((p) => ({ ...p, targetId: e.target.value }))}
                  placeholder="Enter target identifier"
                  required
                />
              </Field>
              <Field label="Horizon (Days)">
                <Input
                  type="number"
                  min="1"
                  max="365"
                  value={form.horizonDays}
                  onChange={(e) => setForm((p) => ({ ...p, horizonDays: e.target.value }))}
                  required
                />
              </Field>
            </div>
            <div className="mt-4">
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? <><Spinner size="sm" /> Generating…</> : "Generate Prediction"}
              </Button>
            </div>
          </form>
        )}
      </PageSection>

      {/* Predictions table */}
      <PageSection title="Prediction Results" subtitle="AI-generated forecasts and risk assessments">
        <DataTable
          columns={["Model", "Target", "Horizon", "Predicted Value", "Confidence", "Generated"]}
          rows={predictions.map((p) => [
            <Badge key={`${p.id}-m`} tone={p.modelPurpose === "equipment_failure_prediction" ? "purple" : "info"}>
              {PURPOSE_LABELS[p.modelPurpose] ?? p.modelPurpose}
            </Badge>,
            <span key={`${p.id}-t`} className="text-sm">
              <span className="text-[var(--color-muted)] text-xs">{TARGET_TYPE_LABELS[p.targetType] ?? p.targetType}:</span>{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-700">
                {shortId(p.targetId)}
              </code>
            </span>,
            <span key={`${p.id}-h`} className="font-mono text-sm">{p.horizonDays}d</span>,
            <span key={`${p.id}-v`} className="font-semibold text-sm">
              {formatValue(p.value, p.modelPurpose)}
            </span>,
            <Badge key={`${p.id}-c`} tone={confidenceTone(p.confidence)}>{`${(p.confidence * 100).toFixed(0)}%`}</Badge>,
            <span key={`${p.id}-g`} className="text-xs text-[var(--color-muted)]">
              {new Date(p.generatedAt).toLocaleString()}
            </span>,
          ])}
          emptyMessage="No predictions generated yet. Create one to get started."
        />
      </PageSection>
    </div>
  );
}
