"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type Patient = { id: string; fullName: string; medicalRecordNumber: string };
type Order = { id: string; patientId: string; orderingPhysician: string; panelCode: string };
type Template = { id: string; name: string; active: boolean };

export default function CreateReportPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [form, setForm] = useState({ orderId: "", template: "standard" });

  useEffect(() => {
    apiRequest<Template[]>("/api/v1/reports/templates", { query: { activeOnly: true } })
      .then((res) => {
        setTemplates(res.data);
        if (res.data[0]) {
          setForm((prev) => ({ ...prev, template: prev.template || res.data[0].id }));
        }
      })
      .catch(() => undefined);
    apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } })
      .then((res) => setOrders(res.data))
      .catch(() => {});
    apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } })
      .then((res) => setPatients(res.data))
      .catch(() => {});
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const res = await apiRequest<{ id: string }>("/api/v1/reports", { method: "POST", body: form });
      push("Report created", "Report generated as draft.", "success");
      router.push(`/reports/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection title="Create Report" subtitle="Generate a report for an order using template registry.">
      <form className="grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <Field label="Order"><Select value={form.orderId} onChange={(e) => setForm((p) => ({ ...p, orderId: e.target.value }))} required><option value="">Select an order...</option>{orders.map((o) => { const pat = patients.find((p) => p.id === o.patientId); return <option key={o.id} value={o.id}>{pat?.fullName ?? "Unknown"} — {o.orderingPhysician} — {o.panelCode}</option>; })}</Select></Field>
        <Field label="Template"><Select value={form.template} onChange={(e) => setForm((p) => ({ ...p, template: e.target.value }))}>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</Select></Field>
        <div className="flex items-end"><Button className="w-full" type="submit">Create</Button></div>
        <div className="md:col-span-3"><ErrorText message={error} /></div>
      </form>
    </PageSection>
  );
}