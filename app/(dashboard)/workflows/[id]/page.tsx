"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/table";

type WorkflowDefinition = {
  id: string;
  name: string;
  department: string;
  testType: string;
  stages: string[];
  enabled: boolean;
  createdAt: string;
};

type WorkflowRun = {
  id: string;
  workflowId: string;
  orderId: string;
  currentStage: string;
  status: "running" | "completed";
  startedAt: string;
  completedAt?: string;
};

type Order = {
  id: string;
  physicianName: string;
};

export default function WorkflowDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [definition, setDefinition] = useState<WorkflowDefinition | null>(null);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [startingRun, setStartingRun] = useState(false);
  const [runForm, setRunForm] = useState({ orderId: "" });

  const loadData = async () => {
    try {
      const [defRes, runsRes, ordersRes] = await Promise.all([
        apiRequest<WorkflowDefinition>(`/api/v1/workflows/definitions/${params.id}`),
        apiRequest<WorkflowRun[]>("/api/v1/workflows/runs"),
        apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 200 } }).catch(() => ({
          data: [] as Order[],
        })),
      ]);
      setDefinition(defRes.data);
      setRuns(runsRes.data.filter((r) => r.workflowId === params.id));
      setOrders(ordersRes.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [params.id]);

  const resolveOrder = (orderId: string): string => {
    const order = orders.find((o) => o.id === orderId);
    return order ? order.physicianName : orderId.slice(0, 8) + "…";
  };

  const startRun = async (event: FormEvent) => {
    event.preventDefault();
    setStartingRun(true);

    try {
      await apiRequest("/api/v1/workflows/runs", {
        method: "POST",
        body: { workflowId: params.id, orderId: runForm.orderId },
      });
      setRunForm({ orderId: "" });
      push("Run started", "Workflow run has been initiated.", "success");
      await loadData();
    } catch (e) {
      push("Start failed", (e as Error).message, "error");
    } finally {
      setStartingRun(false);
    }
  };

  const advanceRun = async (runId: string) => {
    try {
      await apiRequest("/api/v1/workflows/runs", {
        method: "PATCH",
        body: { runId },
      });
      push("Run advanced", "Workflow has moved to the next stage.", "success");
      await loadData();
    } catch (e) {
      push("Advance failed", (e as Error).message, "error");
    }
  };

  if (loading) {
    return (
      <PageSection title="Workflow Definition" subtitle="Loading workflow details…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Workflow Definition"
      subtitle="View workflow details, stages pipeline, and associated runs."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/workflows")}>
          ← Back
        </Button>
      }
    >
      <ErrorText message={error} />

      {definition && (
        <>
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-[var(--color-muted)]">Name</p>
                <p className="font-medium">{definition.name}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Department</p>
                <p className="font-medium">{definition.department}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Test Type</p>
                <p className="font-medium">{definition.testType}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Status</p>
                <Badge tone={definition.enabled ? "success" : "warning"}>
                  {definition.enabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="mt-4 p-5">
            <h3 className="text-sm font-semibold mb-3">Stage Pipeline</h3>
            <div className="flex flex-wrap items-center gap-2">
              {definition.stages.map((stage, idx) => (
                <span key={stage} className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-800">
                    {idx + 1}. {stage}
                  </span>
                  {idx < definition.stages.length - 1 && (
                    <span className="text-[var(--color-muted)]">→</span>
                  )}
                </span>
              ))}
            </div>
          </Card>

          <Card className="mt-4 p-5">
            <h3 className="text-sm font-semibold mb-3">Start New Run</h3>
            <form className="flex flex-wrap items-end gap-3" onSubmit={startRun}>
              <Field label="Order">
                {orders.length > 0 ? (
                  <Select
                    value={runForm.orderId}
                    onChange={(e) => setRunForm({ orderId: e.target.value })}
                    required
                  >
                    <option value="">Select order…</option>
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.physicianName}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    value={runForm.orderId}
                    onChange={(e) => setRunForm({ orderId: e.target.value })}
                    placeholder="Order ID"
                    required
                  />
                )}
              </Field>
              <Button type="submit" size="sm" disabled={startingRun}>
                {startingRun ? "Starting…" : "Start Run"}
              </Button>
            </form>
          </Card>

          <Card className="mt-4 p-5">
            <h3 className="text-sm font-semibold mb-3">Associated Runs</h3>
            <DataTable
              columns={["Order", "Current Stage", "Status", "Action"]}
              rows={runs.map((run) => [
                resolveOrder(run.orderId),
                run.currentStage,
                run.status === "running" ? (
                  <Badge key={`s-${run.id}`} tone="info">Running</Badge>
                ) : (
                  <Badge key={`s-${run.id}`} tone="success">Completed</Badge>
                ),
                run.status === "running" ? (
                  <Button key={`a-${run.id}`} size="sm" onClick={() => advanceRun(run.id)}>
                    Advance
                  </Button>
                ) : (
                  "—"
                ),
              ])}
              emptyMessage="No runs for this workflow yet."
            />
          </Card>
        </>
      )}
    </PageSection>
  );
}
