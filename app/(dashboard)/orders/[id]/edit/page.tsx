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
type OrderForm = { patientId: string; orderingPhysician: string; priority: string; panelCode: string; notes: string; status: string };

export default function EditOrderPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [form, setForm] = useState<OrderForm>({ patientId: "", orderingPhysician: "", priority: "routine", panelCode: "", notes: "", status: "created" });

  useEffect(() => {
    apiRequest<OrderForm>(`/api/v1/orders/${params.id}`).then((res) => setForm((prev) => ({ ...prev, ...res.data }))).catch((e: Error) => setError(e.message));
    apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } })
      .then((res) => setPatients(res.data))
      .catch(() => {});
  }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try { await apiRequest(`/api/v1/orders/${params.id}`, { method: "PATCH", body: form }); push("Order updated", "Changes saved.", "success"); router.push(`/orders/${params.id}`); }
    catch (e) { setError((e as Error).message); push("Update failed", (e as Error).message, "error"); }
  };

  return (
    <PageSection title="Edit Order" subtitle="Update order fields.">
      <form className="grid gap-3 md:grid-cols-4" onSubmit={submit}>
        <Field label="Patient"><Select value={form.patientId} onChange={(e) => setForm((p) => ({ ...p, patientId: e.target.value }))} required><option value="">Select a patient...</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName} ({p.medicalRecordNumber})</option>)}</Select></Field>
        <Field label="Physician"><Input value={form.orderingPhysician} onChange={(e) => setForm((p) => ({ ...p, orderingPhysician: e.target.value }))} required /></Field>
        <Field label="Priority"><Select value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}><option value="routine">routine</option><option value="urgent">urgent</option><option value="stat">stat</option></Select></Field>
        <Field label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}><option value="created">created</option><option value="in_process">in_process</option><option value="completed">completed</option></Select></Field>
        <div className="md:col-span-4"><ErrorText message={error} /></div>
        <div className="md:col-span-4 flex gap-2"><Button type="submit">Save</Button><Button type="button" className="bg-slate-700" onClick={() => router.push(`/orders/${params.id}`)}>Cancel</Button></div>
      </form>
    </PageSection>
  );
}
