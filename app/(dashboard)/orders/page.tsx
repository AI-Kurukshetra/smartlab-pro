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
import { Input } from "@/components/ui/input";

type Order = {
  id: string;
  patientId: string;
  orderingPhysician: string;
  priority: "routine" | "urgent" | "stat";
  panelCode: string;
  status: string;
};

type Patient = { id: string; fullName: string };

const priorityTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  routine: "default",
  urgent: "warning",
  stat: "error",
};

const statusTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  pending: "default",
  in_progress: "info",
  completed: "success",
  cancelled: "error",
};

export default function OrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } }),
      apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } }),
    ])
      .then(([ordersRes, patientsRes]) => {
        setItems(ordersRes.data);
        setPatients(patientsRes.data);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const patientMap = useMemo(
    () => new Map(patients.map((p) => [p.id, p.fullName])),
    [patients],
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (o) =>
        o.orderingPhysician.toLowerCase().includes(q) ||
        o.panelCode.toLowerCase().includes(q),
    );
  }, [items, search]);

  return (
    <PageSection
      title="Test Orders"
      subtitle="Manage laboratory test orders and track their progress"
      actions={
        <Link href="/orders/create">
          <Button size="sm">+ New Order</Button>
        </Link>
      }
    >
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Test Orders</p>
        <p className="mt-1 text-xs text-blue-700">
          Create and track laboratory test orders from physician requests through completion. Orders link patients to specific test panels and drive the specimen collection and result workflow.
        </p>
      </div>

      <ErrorText message={error} />

      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Search by physician or panel code…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <DataTable
          columns={["Panel", "Patient", "Physician", "Priority", "Status", "Actions"]}
          rows={filtered.map((item) => [
            <code key={`${item.id}-panel`} className="text-xs font-mono font-medium text-[var(--foreground)]">{item.panelCode}</code>,
            <span key={`${item.id}-p`} className="font-medium">{patientMap.get(item.patientId) ?? item.patientId.slice(0, 8) + "…"}</span>,
            <span key={`${item.id}-ph`} className="font-medium">{item.orderingPhysician}</span>,
            <Badge key={`${item.id}-pri`} tone={priorityTone[item.priority] ?? "default"}>{item.priority}</Badge>,
            <Badge key={`${item.id}-st`} tone={statusTone[item.status] ?? "default"}>{item.status}</Badge>,
            <div key={`${item.id}-a`} className="flex gap-2">
              <Link href={`/orders/${item.id}`}><Button variant="secondary" size="sm">View</Button></Link>
              <Link href={`/orders/${item.id}/edit`}><Button variant="ghost" size="sm">Edit</Button></Link>
            </div>,
          ])}
          emptyMessage="No orders yet. Create your first test order to get started."
        />
      )}
    </PageSection>
  );
}
