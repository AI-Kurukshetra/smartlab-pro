"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { ErrorText } from "@/components/domain/error-text";

type AuditEvent = {
  eventId: string;
  occurredAt: string;
  actorRole: string;
  actionType: string;
  entityType: string;
  entityId: string;
};

type Checklist = { checks: Array<{ id: string; name: string; passed: boolean }>; generatedAt: string };

export default function CompliancePage() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    Promise.all([
      apiRequest<AuditEvent[]>("/api/v1/audit/events"),
      apiRequest<{ counters: Record<string, number> }>("/api/v1/admin/metrics"),
      apiRequest<Checklist>("/api/v1/integration/conformance/checklist"),
    ])
      .then(([eventRes, metricRes, checklistRes]) => {
        setEvents(eventRes.data);
        setMetrics(metricRes.data.counters);
        setChecklist(checklistRes.data);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Regulatory Compliance</p>
        <p className="mt-1 text-xs text-blue-700">CLIA/CAP/ISO 15189 compliance dashboard with audit trails, conformance checklists, and operational evidence. Demonstrates regulatory readiness through automated monitoring.</p>
      </div>

      <PageSection title="Compliance Summary" subtitle="CLIA/CAP/ISO 15189 operational evidence and audit posture.">
        <ErrorText message={error} />
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Audit Events</p><p className="text-2xl font-semibold">{events.length}</p></div>
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">API Requests</p><p className="text-2xl font-semibold">{metrics["api.request.total"] ?? 0}</p></div>
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Conformance Checks</p><p className="text-2xl font-semibold">{checklist?.checks.length ?? 0}</p></div>
        </div>
      </PageSection>

      <PageSection title="Conformance Checklist" subtitle="Integration and reliability controls.">
        <DataTable columns={["Control", "Passed"]} rows={(checklist?.checks ?? []).map((check) => [check.name, check.passed ? "yes" : "no"])} emptyMessage="No conformance checks available." />
      </PageSection>

      <PageSection title="Recent Audit Events" subtitle="High-value actions and access traces.">
        <DataTable
          columns={["At", "Actor Role", "Action", "Entity Type"]}
          rows={events.slice(0, 50).map((event) => [new Date(event.occurredAt).toLocaleString(), event.actorRole.replace(/_/g, " "), event.actionType, event.entityType])}
          emptyMessage="No audit events available."
        />
      </PageSection>
    </div>
  );
}