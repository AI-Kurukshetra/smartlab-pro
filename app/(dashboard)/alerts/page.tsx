"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { readStoredAuth } from "@/lib/api/session";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Field } from "@/components/domain/field";

type AlertItem = {
  id: string;
  patientId: string;
  resultId: string;
  message: string;
  severity: "critical" | "high" | "medium";
  status: "open" | "acknowledged";
  escalationLevel: number;
  createdAt: string;
};

const severityTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  critical: "error",
  high: "warning",
  medium: "info",
};

type Patient = { id: string; fullName: string };

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [patientMap, setPatientMap] = useState<Map<string, string>>(new Map());
  const [status, setStatus] = useState<string>("");
  const [severity, setSeverity] = useState<string>("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [alertRes, patientRes] = await Promise.all([
        apiRequest<{ alerts: AlertItem[] }>("/api/v1/alerts", {
          query: {
            ...(status ? { status } : {}),
            ...(severity ? { severity } : {}),
          },
        }),
        apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } }),
      ]);
      setAlerts(alertRes.data.alerts);
      setPatientMap(new Map(patientRes.data.map((p) => [p.id, p.fullName])));
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [status, severity]);

  useEffect(() => {
    const auth = readStoredAuth();
    if (!auth?.sessionHeader) return;

    const stream = new EventSource(`/api/v1/realtime/stream?session=${encodeURIComponent(auth.sessionHeader)}`);
    stream.addEventListener("alerts", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as { alerts: AlertItem[] };
      setAlerts(payload.alerts);
    });
    return () => stream.close();
  }, []);

  const acknowledge = async (id: string) => {
    try {
      await apiRequest(`/api/v1/alerts/${id}/ack`, { method: "PATCH" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const openCount = alerts.filter((a) => a.status === "open").length;

  return (
    <div className="space-y-6">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Critical Value Alerts</p>
        <p className="mt-1 text-xs text-blue-700">Real-time notifications for abnormal test results requiring immediate clinical attention. Track alert acknowledgement and escalation to ensure timely patient care response.</p>
      </div>

      {openCount > 0 && (
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-rose-200 bg-rose-50 px-5 py-4 animate-fade-in">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-200 text-sm">🔔</span>
          <div>
            <p className="text-sm font-semibold text-rose-800">{openCount} open alert{openCount !== 1 ? "s" : ""} require attention</p>
            <p className="text-xs text-rose-600">Review and acknowledge critical value alerts below.</p>
          </div>
        </div>
      )}

      <PageSection title="Critical Alerts" subtitle="Manage critical-value alert acknowledgement and escalation">
        <div className="mb-5 grid gap-4 sm:grid-cols-4">
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="acknowledged">Acknowledged</option>
            </Select>
          </Field>
          <Field label="Severity">
            <Select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
            </Select>
          </Field>
        </div>

        <ErrorText message={error} />

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner />
          </div>
        ) : (
          <DataTable
            columns={["Severity", "Message", "Patient", "Escalation", "Status", "Action"]}
            rows={alerts.map((alert) => [
              <Badge key={`${alert.id}-s`} tone={severityTone[alert.severity] ?? "default"}>{alert.severity}</Badge>,
              <span key={`${alert.id}-m`} className="max-w-xs truncate">{alert.message}</span>,
              <span key={`${alert.id}-p`} className="text-sm">{patientMap.get(alert.patientId) ?? "Unknown Patient"}</span>,
              <span key={`${alert.id}-e`} className="text-center">{alert.escalationLevel}</span>,
              <Badge key={`${alert.id}-st`} tone={alert.status === "open" ? "warning" : "success"}>{alert.status}</Badge>,
              alert.status === "open" ? (
                <Button key={alert.id} size="sm" variant="success" onClick={() => acknowledge(alert.id)}>
                  Acknowledge
                </Button>
              ) : (
                <span key={alert.id} className="text-xs text-[var(--color-muted)]">Done</span>
              ),
            ])}
            emptyMessage="No alerts found. All clear!"
          />
        )}
      </PageSection>
    </div>
  );
}
