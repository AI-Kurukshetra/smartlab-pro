"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type Patient = { id: string; fullName: string; medicalRecordNumber: string };
type Order = { id: string; orderingPhysician: string; panelCode: string };
type SpecimenForm = { patientId: string; orderId: string; barcode: string; specimenType: string; collectedAt: string; status: string };

export default function EditSpecimenPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState<SpecimenForm>({ patientId: "", orderId: "", barcode: "", specimenType: "", collectedAt: "", status: "registered" });

  useEffect(() => {
    apiRequest<SpecimenForm>(`/api/v1/specimens/${params.id}`).then((res) => setForm((prev) => ({ ...prev, ...res.data }))).catch((e: Error) => setError(e.message));
    apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } })
      .then((res) => setPatients(res.data))
      .catch(() => {});
    apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } })
      .then((res) => setOrders(res.data))
      .catch(() => {});
  }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try { await apiRequest(`/api/v1/specimens/${params.id}`, { method: "PATCH", body: form }); push("Specimen updated", "Changes saved.", "success"); router.push(`/specimens/${params.id}`); }
    catch (e) { setError((e as Error).message); push("Update failed", (e as Error).message, "error"); }
  };

  return (
    <PageSection title="Edit Specimen" subtitle="Update specimen record.">
      <form className="grid gap-3 md:grid-cols-4" onSubmit={submit}>
        <Field label="Patient"><Select value={form.patientId} onChange={(e) => setForm((p) => ({ ...p, patientId: e.target.value }))}><option value="">Select a patient...</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName} ({p.medicalRecordNumber})</option>)}</Select></Field>
        <Field label="Order"><Select value={form.orderId} onChange={(e) => setForm((p) => ({ ...p, orderId: e.target.value }))}><option value="">Select an order...</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.orderingPhysician} — {o.panelCode}</option>)}</Select></Field>
        <Field label="Barcode"><Input value={form.barcode} onChange={(e) => setForm((p) => ({ ...p, barcode: e.target.value }))} /></Field>
        <Field label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}><option value="registered">registered</option><option value="received">received</option><option value="in_process">in_process</option><option value="completed">completed</option></Select></Field>
        <div className="md:col-span-4"><ErrorText message={error} /></div>
        <div className="md:col-span-4 flex gap-2"><Button type="submit">Save</Button><Button type="button" className="bg-slate-700" onClick={() => router.push(`/specimens/${params.id}`)}>Cancel</Button></div>
      </form>
    </PageSection>
  );
}
