"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function CreateWorkflowDefinitionPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    department: "",
    testType: "",
    stages: "accessioning, analysis, verification",
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    const stages = form.stages
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (stages.length < 2) {
      setError("At least two stages are required.");
      setSubmitting(false);
      return;
    }

    try {
      await apiRequest<{ id: string }>("/api/v1/workflows/definitions", {
        method: "POST",
        body: {
          name: form.name,
          department: form.department,
          testType: form.testType,
          stages,
        },
      });
      push("Workflow created", "New workflow definition has been added.", "success");
      router.push("/workflows");
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageSection
      title="Add Workflow Definition"
      subtitle="Define a new multi-stage laboratory workflow for a department and test type."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/workflows")}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={submit}>
        <Field label="Name">
          <Input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Chemistry Standard Flow"
            required
          />
        </Field>
        <Field label="Department">
          <Input
            value={form.department}
            onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            placeholder="Chemistry"
            required
          />
        </Field>
        <Field label="Test Type">
          <Input
            value={form.testType}
            onChange={(e) => setForm((p) => ({ ...p, testType: e.target.value }))}
            placeholder="CMP"
            required
          />
        </Field>
        <Field label="Stages (comma-separated)">
          <Input
            value={form.stages}
            onChange={(e) => setForm((p) => ({ ...p, stages: e.target.value }))}
            placeholder="accessioning, analysis, verification"
            required
          />
        </Field>
        <div className="md:col-span-2">
          <ErrorText message={error} />
        </div>
        <div className="md:col-span-2 flex gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating…" : "Add Workflow"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/workflows")}>
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  );
}
