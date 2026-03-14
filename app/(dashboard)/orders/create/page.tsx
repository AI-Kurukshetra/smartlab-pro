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

export default function CreateOrderPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [form, setForm] = useState({ patientId: "", orderingPhysician: "", priority: "routine", panelCode: "", notes: "" });

  useEffect(() => {
    apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } })
      .then((res) => setPatients(res.data))
      .catch(() => {});
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const res = await apiRequest<{ id: string }>("/api/v1/orders", { method: "POST", body: form });
      push("Order created", "Order added successfully.", "success");
      router.push(`/orders/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection title="Create Order" subtitle="Create a new test order.">
      <form className="grid gap-3 md:grid-cols-4" onSubmit={submit}>
        <Field label="Patient"><Select value={form.patientId} onChange={(e) => setForm((p) => ({ ...p, patientId: e.target.value }))} required><option value="">Select a patient...</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName} ({p.medicalRecordNumber})</option>)}</Select></Field>
        <Field label="Physician"><Input value={form.orderingPhysician} onChange={(e) => setForm((p) => ({ ...p, orderingPhysician: e.target.value }))} required /></Field>
        <Field label="Priority"><Select value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}><option value="routine">routine</option><option value="urgent">urgent</option><option value="stat">stat</option></Select></Field>
        <Field label="Panel"><Input value={form.panelCode} onChange={(e) => setForm((p) => ({ ...p, panelCode: e.target.value }))} required /></Field>
        <div className="md:col-span-4"><ErrorText message={error} /></div>
        <div className="md:col-span-4 flex gap-2"><Button type="submit">Create</Button><Button type="button" className="bg-slate-700" onClick={() => router.push("/orders")}>Cancel</Button></div>
      </form>
    </PageSection>
  );
}
