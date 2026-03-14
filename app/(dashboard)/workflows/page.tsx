"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";
import { Badge } from "@/components/ui/badge";

type WorkflowDefinition = { id: string; name: string; department: string; testType: string; stages: string[]; enabled: boolean };
type WorkflowRun = { id: string; workflowId: string; orderId: string; currentStage: string; status: "running" | "completed" };

export default function WorkflowsPage() {
  const router = useRouter();
  const [definitions, setDefinitions] = useState<WorkflowDefinition[]>([]);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [error, setError] = useState<string>();
  const [runForm, setRunForm] = useState({ workflowId: "", orderId: "" });

  const load = async () => {
    try {
      const [defs, runRows] = await Promise.all([
        apiRequest<WorkflowDefinition[]>("/api/v1/workflows/definitions"),
        apiRequest<WorkflowRun[]>("/api/v1/workflows/runs"),
      ]);
      setDefinitions(defs.data);
      setRuns(runRows.data);
      if (!runForm.workflowId && defs.data[0]) {
        setRunForm((prev) => ({ ...prev, workflowId: defs.data[0].id }));
      }
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startRun = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/workflows/runs", { method: "POST", body: runForm });
      setRunForm((prev) => ({ ...prev, orderId: "" }));
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const advanceRun = async (runId: string) => {
    try {
      await apiRequest("/api/v1/workflows/runs", { method: "PATCH", body: { runId } });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Workflow Engine</p>
        <p className="mt-1 text-xs text-blue-700">Define and execute multi-stage laboratory workflows per department and test type. Automate order processing through configurable stages from accessioning to final verification.</p>
      </div>

      <PageSection
        title="Workflow Definitions"
        subtitle="Configure laboratory process stages per department/test type."
        actions={
          <Button size="sm" onClick={() => router.push("/workflows/create")}>
            + Add Workflow
          </Button>
        }
      >
        <ErrorText message={error} />
        <DataTable
          columns={["Name", "Department", "Test Type", "Stages", "Status", "Actions"]}
          rows={definitions.map((definition) => [
            definition.name,
            definition.department,
            definition.testType,
            definition.stages.join(" → "),
            <Badge key={`s-${definition.id}`} tone={definition.enabled ? "success" : "warning"}>
              {definition.enabled ? "Enabled" : "Disabled"}
            </Badge>,
            <Link key={`a-${definition.id}`} href={`/workflows/${definition.id}`}>
              <Button size="sm" variant="secondary">View</Button>
            </Link>,
          ])}
          emptyMessage="No workflow definitions available."
        />
      </PageSection>

      <PageSection title="Workflow Runs" subtitle="Start and advance active workflow runs.">
        <form className="grid gap-3 md:grid-cols-3" onSubmit={startRun}>
          <Field label="Workflow">
            <Select value={runForm.workflowId} onChange={(e) => setRunForm((p) => ({ ...p, workflowId: e.target.value }))} required>
              <option value="">Select workflow…</option>
              {definitions.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.department})</option>)}
            </Select>
          </Field>
          <Field label="Order ID"><Input value={runForm.orderId} onChange={(e) => setRunForm((p) => ({ ...p, orderId: e.target.value }))} required /></Field>
          <div className="flex items-end"><Button className="w-full" type="submit">Start Run</Button></div>
        </form>
        <div className="mt-3">
          <DataTable
            columns={["Workflow", "Current Stage", "Status", "Action"]}
            rows={runs.map((run) => {
              const def = definitions.find((d) => d.id === run.workflowId);
              return [
                def ? `${def.name} (${def.department})` : run.workflowId,
                run.currentStage,
                run.status === "running" ? (
                  <Badge key={`rs-${run.id}`} tone="info">Running</Badge>
                ) : (
                  <Badge key={`rs-${run.id}`} tone="success">Completed</Badge>
                ),
                run.status === "running" ? <Button key={run.id} size="sm" onClick={() => advanceRun(run.id)}>Advance</Button> : "—",
              ];
            })}
            emptyMessage="No workflow runs available."
          />
        </div>
      </PageSection>
    </div>
  );
}