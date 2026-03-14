"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

export default function CreateSpecimenPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState({ patientId: "", orderId: "", barcode: "", specimenType: "", collectedAt: "" });

  useEffect(() => {
    apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } })
      .then((res) => setPatients(res.data))
      .catch(() => {});
    apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } })
      .then((res) => setOrders(res.data))
      .catch(() => {});
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const res = await apiRequest<{ id: string }>("/api/v1/specimens", { method: "POST", body: form });
      push("Specimen created", "Specimen added.", "success");
      router.push(`/specimens/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection title="Create Specimen" subtitle="Register a new specimen.">
      <form className="grid gap-3 md:grid-cols-5" onSubmit={submit}>
        <Field label="Patient"><Select value={form.patientId} onChange={(e) => setForm((p) => ({ ...p, patientId: e.target.value }))} required><option value="">Select a patient...</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName} ({p.medicalRecordNumber})</option>)}</Select></Field>
        <Field label="Order"><Select value={form.orderId} onChange={(e) => setForm((p) => ({ ...p, orderId: e.target.value }))} required><option value="">Select an order...</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.orderingPhysician} — {o.panelCode}</option>)}</Select></Field>
        <Field label="Barcode"><Input value={form.barcode} onChange={(e) => setForm((p) => ({ ...p, barcode: e.target.value }))} required /></Field>
        <Field label="Type"><Input value={form.specimenType} onChange={(e) => setForm((p) => ({ ...p, specimenType: e.target.value }))} required /></Field>
        <Field label="Collected At"><Input type="datetime-local" value={form.collectedAt} onChange={(e) => setForm((p) => ({ ...p, collectedAt: e.target.value }))} required /></Field>
        <div className="md:col-span-5"><ErrorText message={error} /></div>
        <div className="md:col-span-5 flex gap-2"><Button type="submit">Create</Button><Button type="button" className="bg-slate-700" onClick={() => router.push("/specimens")}>Cancel</Button></div>
      </form>
    </PageSection>
  );
}
