"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function CreatePatientPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [form, setForm] = useState({ fullName: "", dateOfBirth: "", medicalRecordNumber: "" });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);

    try {
      const res = await apiRequest<{ id: string }>("/api/v1/patients", { method: "POST", body: form });
      push("Patient created", "New patient has been added.", "success");
      router.push(`/patients/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection
      title="Register Patient"
      subtitle="Add a new patient demographic record"
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/patients")}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
        <Field label="Full Name">
          <Input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} placeholder="Patient full name" required />
        </Field>
        <Field label="Date of Birth">
          <Input type="date" value={form.dateOfBirth} onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))} required />
        </Field>
        <Field label="Medical Record Number">
          <Input value={form.medicalRecordNumber} onChange={(e) => setForm((p) => ({ ...p, medicalRecordNumber: e.target.value }))} placeholder="MRN-XXXX" required />
        </Field>
        <div className="md:col-span-3">
          <ErrorText message={error} />
        </div>
        <div className="md:col-span-3 flex gap-3">
          <Button type="submit">Register Patient</Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/patients")}>Cancel</Button>
        </div>
      </form>
    </PageSection>
  );
}
