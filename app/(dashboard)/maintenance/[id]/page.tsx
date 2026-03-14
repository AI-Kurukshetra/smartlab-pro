"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type MaintenanceRecord = {
  id: string;
  equipmentId: string;
  equipmentName: string;
  frequencyDays: number;
  lastServiceAt?: string;
  nextDueAt: string;
  status: "scheduled" | "completed" | "overdue";
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

const statusTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  scheduled: "info",
  completed: "success",
  overdue: "error",
};

export default function MaintenanceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [record, setRecord] = useState<MaintenanceRecord | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    apiRequest<MaintenanceRecord>(`/api/v1/maintenance/${params.id}`)
      .then((res) => setRecord(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const remove = async () => {
    try {
      await apiRequest(`/api/v1/maintenance/${params.id}`, { method: "DELETE" });
      push("Task deleted", "Maintenance record has been removed.", "success");
      router.push("/maintenance");
    } catch (e) {
      push("Delete failed", (e as Error).message, "error");
    } finally {
      setConfirmDelete(false);
    }
  };

  const markComplete = async () => {
    setCompleting(true);
    try {
      const res = await apiRequest<MaintenanceRecord>(`/api/v1/maintenance/${params.id}`, {
        method: "PATCH",
        body: {
          status: "completed",
          lastServiceAt: new Date().toISOString(),
        },
      });
      setRecord(res.data);
      push("Marked complete", "Maintenance task has been marked as completed.", "success");
    } catch (e) {
      push("Update failed", (e as Error).message, "error");
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Maintenance Details" subtitle="Loading record…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  const isOverdue = record?.status === "overdue";

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Maintenance Details</p>
        <p className="mt-1 text-xs text-blue-700">View maintenance schedule details, mark tasks complete, or manage this record.</p>
      </div>

      <PageSection
        title="Maintenance Details"
        subtitle="View and manage this maintenance record."
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push("/maintenance")}>
            ← Back
          </Button>
        }
      >
        <ErrorText message={error} />

        {record && (
          <>
            <Card className={`p-5 ${isOverdue ? "border-[var(--color-error)] border-2" : ""}`}>
              {isOverdue && (
                <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-4 py-2">
                  <p className="text-sm font-medium text-red-800">This maintenance task is overdue</p>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Equipment Name</p>
                  <p className="font-medium">{record.equipmentName}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Equipment ID</p>
                  <p className="font-medium">{record.equipmentId}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Status</p>
                  <Badge tone={statusTone[record.status] ?? "default"}>{record.status}</Badge>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Frequency</p>
                  <p className="font-medium">{record.frequencyDays} days</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Last Service</p>
                  <p className="font-medium">
                    {record.lastServiceAt ? new Date(record.lastServiceAt).toLocaleString() : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Next Due</p>
                  <p className={`font-medium ${isOverdue ? "text-[var(--color-error)]" : ""}`}>
                    {new Date(record.nextDueAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Notes</p>
                  <p className="text-sm">{record.notes || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Created</p>
                  <p className="text-sm">{new Date(record.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Updated</p>
                  <p className="text-sm">{new Date(record.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            </Card>

            <div className="mt-4 flex flex-wrap gap-2">
              {record.status !== "completed" && (
                <Button
                  onClick={markComplete}
                  disabled={completing}
                >
                  {completing ? "Updating…" : "Mark Complete"}
                </Button>
              )}
              <Link href={`/maintenance/${params.id}/edit`}>
                <Button variant={record.status !== "completed" ? "secondary" : "primary"}>Edit</Button>
              </Link>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                Delete
              </Button>
            </div>

            <Modal
              open={confirmDelete}
              title="Delete maintenance record"
              description="This action cannot be undone. The maintenance record will be permanently removed."
              onClose={() => setConfirmDelete(false)}
              onConfirm={remove}
              confirmLabel="Delete"
            />
          </>
        )}
      </PageSection>
    </div>
  );
}
