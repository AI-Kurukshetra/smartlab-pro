"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { ErrorText } from "@/components/domain/error-text";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/table";
import { Spinner } from "@/components/ui/spinner";

type Report = { id: string; orderId: string; patientId: string; status: "draft" | "released"; generatedAt: string; template: string };
type Patient = { id: string; fullName: string };
type Order = { id: string; orderingPhysician: string; patientId: string };

export default function ReportsPage() {
  const [items, setItems] = useState<Report[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<Report[]>("/api/v1/reports", { query: { page: 1, pageSize: 100 } }),
      apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } }),
      apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } }),
    ])
      .then(([reportsRes, patientsRes, ordersRes]) => {
        setItems(reportsRes.data);
        setPatients(patientsRes.data);
        setOrders(ordersRes.data);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const patientMap = useMemo(
    () => new Map(patients.map((p) => [p.id, p.fullName])),
    [patients],
  );

  const orderMap = useMemo(
    () => new Map(orders.map((o) => [o.id, o.orderingPhysician])),
    [orders],
  );

  function formatDate(iso: string): string {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  return (
    <PageSection
      title="Reports"
      subtitle="Generate, review, and distribute laboratory reports"
      actions={
        <div className="flex gap-2">
          <Link href="/reports/templates"><Button variant="secondary" size="sm">Templates</Button></Link>
          <Link href="/reports/create"><Button size="sm">+ New Report</Button></Link>
        </div>
      }
    >
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Laboratory Reports</p>
        <p className="mt-1 text-xs text-blue-700">
          Generate, review, and distribute clinical reports. Reports compile test results into standardized templates for physician review, with support for automated distribution via email, SMS, or patient portal.
        </p>
      </div>

      <ErrorText message={error} />

      {loading ? (
        <div className="flex items-center justify-center py-12"><Spinner /></div>
      ) : (
        <DataTable
          columns={["Report #", "Order", "Patient", "Template", "Generated", "Status", "Actions"]}
          rows={items.map((item, idx) => [
            <span key={`${item.id}-num`} className="font-mono text-xs font-medium text-[var(--foreground)]">RPT-{String(idx + 1).padStart(4, "0")}</span>,
            <span key={`${item.id}-o`} className="font-medium">{orderMap.get(item.orderId) ?? item.orderId.slice(0, 8) + "…"}</span>,
            <span key={`${item.id}-p`} className="font-medium">{patientMap.get(item.patientId) ?? item.patientId.slice(0, 8) + "…"}</span>,
            <Badge key={`${item.id}-t`} tone="purple">{item.template}</Badge>,
            <span key={`${item.id}-d`} className="text-xs text-[var(--color-muted)]">{formatDate(item.generatedAt)}</span>,
            <Badge key={`${item.id}-s`} tone={item.status === "released" ? "success" : "default"}>{item.status}</Badge>,
            <div key={`${item.id}-a`} className="flex gap-2">
              <Link href={`/reports/${item.id}`}><Button variant="secondary" size="sm">View</Button></Link>
              <Link href={`/reports/${item.id}/edit`}><Button variant="ghost" size="sm">Edit</Button></Link>
            </div>,
          ])}
          emptyMessage="No reports generated yet. Create your first report to get started."
        />
      )}
    </PageSection>
  );
}
