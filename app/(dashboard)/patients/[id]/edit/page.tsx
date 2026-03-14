"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function EditPatientPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [form, setForm] = useState({ fullName: "", dateOfBirth: "", medicalRecordNumber: "" });

  useEffect(() => {
    apiRequest<{ fullName: string; dateOfBirth: string; medicalRecordNumber: string }>(`/api/v1/patients/${params.id}`)
      .then((res) => setForm(res.data))
      .catch((e: Error) => setError(e.message));
  }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);

    try {
      await apiRequest(`/api/v1/patients/${params.id}`, { method: "PATCH", body: form });
      push("Patient updated", "Changes saved.", "success");
      router.push(`/patients/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection title="Edit Patient" subtitle="Update existing patient record.">
      <form className="grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <Field label="Full Name"><Input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} required /></Field>
        <Field label="Date of Birth"><Input type="date" value={form.dateOfBirth} onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))} required /></Field>
        <Field label="MRN"><Input value={form.medicalRecordNumber} onChange={(e) => setForm((p) => ({ ...p, medicalRecordNumber: e.target.value }))} required /></Field>
        <div className="md:col-span-3"><ErrorText message={error} /></div>
        <div className="md:col-span-3 flex gap-2">
          <Button type="submit">Save</Button>
          <Button type="button" className="bg-slate-700" onClick={() => router.push(`/patients/${params.id}`)}>Cancel</Button>
        </div>
      </form>
    </PageSection>
  );
}
