"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";

type MaintenanceTask = {
  id: string;
  equipmentId: string;
  equipmentName: string;
  frequencyDays: number;
  lastServiceAt?: string;
  nextDueAt: string;
  status: "scheduled" | "completed" | "overdue";
  notes?: string;
};

const statusTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  scheduled: "info",
  completed: "success",
  overdue: "error",
};

export default function MaintenancePage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<MaintenanceTask[]>("/api/v1/maintenance")
      .then((res) => setTasks(res.data))
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const overdueCount = tasks.filter((t) => t.status === "overdue").length;
  const scheduledCount = tasks.filter((t) => t.status === "scheduled").length;

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Preventive Maintenance</p>
        <p className="mt-1 text-xs text-blue-700">Schedule and track equipment maintenance activities. Ensure analyzer uptime through proactive service scheduling, compliance logging, and overdue task monitoring.</p>
      </div>

      <PageSection title="Maintenance Overview" subtitle="Equipment service status at a glance">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-[var(--color-border)] p-3">
            <p className="text-xs uppercase text-[var(--color-muted)]">Total Tasks</p>
            <p className="text-2xl font-semibold">{tasks.length}</p>
          </div>
          <div className="rounded-lg border border-[var(--color-border)] p-3">
            <p className="text-xs uppercase text-[var(--color-muted)]">Scheduled</p>
            <p className="text-2xl font-semibold">{scheduledCount}</p>
          </div>
          <div className="rounded-lg border border-[var(--color-border)] p-3">
            <p className="text-xs uppercase text-[var(--color-muted)]">Overdue</p>
            <p className="text-2xl font-semibold text-[var(--color-error)]">{overdueCount}</p>
          </div>
        </div>
      </PageSection>

      <PageSection
        title="Maintenance Schedule"
        subtitle="Track and manage preventive maintenance tasks"
        actions={
          <Button size="sm" onClick={() => router.push("/maintenance/create")}>
            + Schedule Maintenance
          </Button>
        }
      >
        <ErrorText message={error} />

        {loading ? (
          <div className="flex items-center justify-center py-12"><Spinner /></div>
        ) : (
          <DataTable
            columns={["Equipment", "Frequency", "Next Due", "Status", "Actions"]}
            rows={tasks.map((task) => [
              <span key={`${task.id}-n`} className="font-medium">{task.equipmentName}</span>,
              <span key={`${task.id}-f`} className="text-sm">{task.frequencyDays} days</span>,
              <span key={`${task.id}-nd`} className="text-xs text-[var(--color-muted)]">{new Date(task.nextDueAt).toLocaleDateString()}</span>,
              <Badge key={`${task.id}-s`} tone={statusTone[task.status] ?? "default"}>{task.status}</Badge>,
              <span key={`${task.id}-a`} className="flex gap-2">
                <Link href={`/maintenance/${task.id}`}>
                  <Button variant="ghost" size="sm">View</Button>
                </Link>
                <Link href={`/maintenance/${task.id}/edit`}>
                  <Button variant="secondary" size="sm">Edit</Button>
                </Link>
              </span>,
            ])}
            emptyMessage="No maintenance tasks scheduled yet."
          />
        )}
      </PageSection>
    </div>
  );
}
