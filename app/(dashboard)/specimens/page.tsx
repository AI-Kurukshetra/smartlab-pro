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

type Specimen = { id: string; barcode: string; specimenType: string; status: string; patientId: string; orderId: string };
type Patient = { id: string; fullName: string };
type Order = { id: string; orderingPhysician: string; patientId: string };

const statusTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  collected: "info",
  in_transit: "warning",
  received: "purple",
  processing: "info",
  completed: "success",
  rejected: "error",
};

export default function SpecimensPage() {
  const [items, setItems] = useState<Specimen[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<Specimen[]>("/api/v1/specimens", { query: { page: 1, pageSize: 100 } }),
      apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } }),
      apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } }),
    ])
      .then(([specimensRes, patientsRes, ordersRes]) => {
        setItems(specimensRes.data);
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

  return (
    <PageSection
      title="Specimens"
      subtitle="Track specimens through their lifecycle"
      actions={
        <Link href="/specimens/create"><Button size="sm">+ Register Specimen</Button></Link>
      }
    >
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Specimen Tracking</p>
        <p className="mt-1 text-xs text-blue-700">
          Track biological specimens from collection through processing. Each specimen is linked to a patient and test order, with barcode identification for chain-of-custody compliance.
        </p>
      </div>

      <ErrorText message={error} />

      {loading ? (
        <div className="flex items-center justify-center py-12"><Spinner /></div>
      ) : (
        <DataTable
          columns={["Barcode", "Type", "Status", "Patient", "Order", "Actions"]}
          rows={items.map((item) => [
            <code key={`${item.id}-b`} className="text-xs font-mono font-medium text-[var(--foreground)]">{item.barcode}</code>,
            <span key={`${item.id}-t`} className="capitalize">{item.specimenType}</span>,
            <Badge key={`${item.id}-s`} tone={statusTone[item.status] ?? "default"}>{item.status}</Badge>,
            <span key={`${item.id}-p`} className="font-medium">{patientMap.get(item.patientId) ?? item.patientId.slice(0, 8) + "…"}</span>,
            <span key={`${item.id}-o`} className="font-medium">{orderMap.get(item.orderId) ?? item.orderId.slice(0, 8) + "…"}</span>,
            <div key={`${item.id}-a`} className="flex gap-2">
              <Link href={`/specimens/${item.id}`}><Button variant="secondary" size="sm">View</Button></Link>
              <Link href={`/specimens/${item.id}/edit`}><Button variant="ghost" size="sm">Edit</Button></Link>
            </div>,
          ])}
          emptyMessage="No specimens registered yet. Register your first specimen to begin tracking."
        />
      )}
    </PageSection>
  );
}
