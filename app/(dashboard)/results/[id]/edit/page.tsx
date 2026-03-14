"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type Order = { id: string; orderingPhysician: string; panelCode: string };
type Specimen = { id: string; barcode: string; specimenType: string };
type ResultForm = { orderId: string; specimenId: string; analyteCode: string; value: string; unit: string; referenceRange: string };
type ReferenceRange = { analyteCode: string; displayName: string; unit: string; referenceRange: string };

function parseRange(range?: string): { low: number; high: number } | null {
  if (!range) return null;
  const match = range.match(/^(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  return { low: Number(match[1]), high: Number(match[2]) };
}

export default function EditResultPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [ranges, setRanges] = useState<ReferenceRange[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [specimens, setSpecimens] = useState<Specimen[]>([]);
  const [form, setForm] = useState<ResultForm>({ orderId: "", specimenId: "", analyteCode: "", value: "", unit: "", referenceRange: "" });

  useEffect(() => {
    apiRequest<ResultForm>(`/api/v1/results/${params.id}`).then((res) => setForm((prev) => ({ ...prev, ...res.data }))).catch((e: Error) => setError(e.message));
    apiRequest<ReferenceRange[]>("/api/v1/results/reference-ranges").then((res) => setRanges(res.data)).catch(() => undefined);
    apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } })
      .then((res) => setOrders(res.data))
      .catch(() => {});
    apiRequest<Specimen[]>("/api/v1/specimens", { query: { page: 1, pageSize: 100 } })
      .then((res) => setSpecimens(res.data))
      .catch(() => {});
  }, [params.id]);

  useEffect(() => {
    const match = ranges.find((range) => range.analyteCode.toUpperCase() === form.analyteCode.trim().toUpperCase());
    if (!match) return;
    setForm((prev) => ({ ...prev, unit: prev.unit || match.unit, referenceRange: prev.referenceRange || match.referenceRange }));
  }, [form.analyteCode, ranges]);

  const outOfRange = useMemo(() => {
    const value = Number(form.value);
    if (!Number.isFinite(value)) return false;
    const parsed = parseRange(form.referenceRange);
    if (!parsed) return false;
    return value < parsed.low || value > parsed.high;
  }, [form.value, form.referenceRange]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest(`/api/v1/results/${params.id}`, { method: "PATCH", body: form });
      push("Result updated", "Changes saved.", "success");
      router.push(`/results/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection title="Edit Result" subtitle="Update result fields with reference range guidance.">
      <form className="grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <Field label="Order"><Select value={form.orderId} onChange={(e) => setForm((p) => ({ ...p, orderId: e.target.value }))}><option value="">Select an order...</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.orderingPhysician} — {o.panelCode}</option>)}</Select></Field>
        <Field label="Specimen"><Select value={form.specimenId} onChange={(e) => setForm((p) => ({ ...p, specimenId: e.target.value }))}><option value="">Select a specimen...</option>{specimens.map((s) => <option key={s.id} value={s.id}>{s.barcode} ({s.specimenType})</option>)}</Select></Field>
        <Field label="Analyte"><Input list="analyte-codes" value={form.analyteCode} onChange={(e) => setForm((p) => ({ ...p, analyteCode: e.target.value }))} /></Field>
        <Field label="Value"><Input value={form.value} onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))} /></Field>
        <Field label="Unit"><Input value={form.unit} onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))} /></Field>
        <Field label="Ref Range"><Input value={form.referenceRange} onChange={(e) => setForm((p) => ({ ...p, referenceRange: e.target.value }))} /></Field>
        <datalist id="analyte-codes">
          {ranges.map((range) => <option key={range.analyteCode} value={range.analyteCode}>{range.displayName}</option>)}
        </datalist>
        {outOfRange ? <p className="md:col-span-3 text-sm text-[var(--color-warning)]">Value is outside reference range and may require review.</p> : null}
        <div className="md:col-span-3"><ErrorText message={error} /></div>
        <div className="md:col-span-3 flex gap-2"><Button type="submit">Save</Button><Button type="button" className="bg-slate-700" onClick={() => router.push(`/results/${params.id}`)}>Cancel</Button></div>
      </form>
    </PageSection>
  );
}