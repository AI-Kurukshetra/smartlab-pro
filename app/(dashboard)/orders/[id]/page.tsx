"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/domain/error-text";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type Order = { id: string; patientId: string; orderingPhysician: string; panelCode: string; priority: string; status: string };

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [item, setItem] = useState<Order | null>(null);
  const [patientName, setPatientName] = useState<string>("");
  const [error, setError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    apiRequest<Order>(`/api/v1/orders/${params.id}`)
      .then((res) => {
        setItem(res.data);
        return apiRequest<{ fullName: string }>(`/api/v1/patients/${res.data.patientId}`);
      })
      .then((res) => setPatientName(res.data.fullName))
      .catch((e: Error) => setError(e.message));
  }, [params.id]);

  const remove = async () => {
    try { await apiRequest(`/api/v1/orders/${params.id}`, { method: "DELETE" }); push("Order deleted", "Order removed.", "success"); router.push("/orders"); }
    catch (e) { push("Delete failed", (e as Error).message, "error"); }
  };

  return (
    <PageSection title="Order Detail" subtitle="View and delete order.">
      <ErrorText message={error} />
      {item ? <Card><p><strong>Patient:</strong> {patientName || "—"}</p><p><strong>Panel:</strong> {item.panelCode}</p><p><strong>Priority:</strong> {item.priority}</p><p><strong>Physician:</strong> {item.orderingPhysician}</p><p><strong>Status:</strong> {item.status}</p></Card> : null}
      <div className="mt-3 flex gap-2"><Link href={`/orders/${params.id}/edit`}><Button>Edit</Button></Link><Button className="bg-rose-700" onClick={() => setConfirmDelete(true)}>Delete</Button></div>
      <Modal open={confirmDelete} title="Delete order" description="This action cannot be undone." onClose={() => setConfirmDelete(false)} onConfirm={remove} confirmLabel="Delete" />
    </PageSection>
  );
}
