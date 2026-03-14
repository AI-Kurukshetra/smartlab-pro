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

type Specimen = { barcode: string; status: string; patientId: string; orderId: string };

export default function SpecimenDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [item, setItem] = useState<Specimen | null>(null);
  const [patientName, setPatientName] = useState<string>("");
  const [physician, setPhysician] = useState<string>("");
  const [error, setError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    apiRequest<Specimen>(`/api/v1/specimens/${params.id}`)
      .then((res) => {
        setItem(res.data);
        apiRequest<{ fullName: string }>(`/api/v1/patients/${res.data.patientId}`)
          .then((p) => setPatientName(p.data.fullName))
          .catch(() => {});
        apiRequest<{ orderingPhysician: string }>(`/api/v1/orders/${res.data.orderId}`)
          .then((o) => setPhysician(o.data.orderingPhysician))
          .catch(() => {});
      })
      .catch((e: Error) => setError(e.message));
  }, [params.id]);

  const remove = async () => {
    try { await apiRequest(`/api/v1/specimens/${params.id}`, { method: "DELETE" }); push("Specimen deleted", "Specimen removed.", "success"); router.push("/specimens"); }
    catch (e) { push("Delete failed", (e as Error).message, "error"); }
  };

  return (
    <PageSection title="Specimen Detail" subtitle="View and delete specimen record.">
      <ErrorText message={error} />
      {item ? <Card><p><strong>Barcode:</strong> {item.barcode}</p><p><strong>Status:</strong> {item.status}</p><p><strong>Patient:</strong> {patientName || "—"}</p><p><strong>Physician:</strong> {physician || "—"}</p></Card> : null}
      <div className="mt-3 flex gap-2"><Link href={`/specimens/${params.id}/edit`}><Button>Edit</Button></Link><Button className="bg-rose-700" onClick={() => setConfirmDelete(true)}>Delete</Button></div>
      <Modal open={confirmDelete} title="Delete specimen" description="This action cannot be undone." onClose={() => setConfirmDelete(false)} onConfirm={remove} confirmLabel="Delete" />
    </PageSection>
  );
}
