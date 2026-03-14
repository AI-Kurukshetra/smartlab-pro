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

type UserForm = { email: string; role: string; status: string };

export default function EditUserPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [form, setForm] = useState<UserForm>({ email: "", role: "lab_admin", status: "active" });

  useEffect(() => { apiRequest<UserForm>(`/api/v1/users/${params.id}`).then((res) => setForm(res.data)).catch((e: Error) => setError(e.message)); }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try { await apiRequest(`/api/v1/users/${params.id}`, { method: "PATCH", body: form }); push("User updated", "Changes saved.", "success"); router.push(`/users/${params.id}`); }
    catch (e) { setError((e as Error).message); push("Update failed", (e as Error).message, "error"); }
  };

  return (
    <PageSection title="Edit User" subtitle="Update user record.">
      <form className="grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <Field label="Email"><Input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></Field>
        <Field label="Role"><Select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}><option value="lab_admin">lab_admin</option><option value="pathologist">pathologist</option><option value="lab_technician">lab_technician</option><option value="phlebotomist">phlebotomist</option><option value="compliance_officer">compliance_officer</option><option value="read_only">read_only</option></Select></Field>
        <Field label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}><option value="active">active</option><option value="disabled">disabled</option></Select></Field>
        <div className="md:col-span-3"><ErrorText message={error} /></div>
        <div className="md:col-span-3 flex gap-2"><Button type="submit">Save</Button><Button type="button" className="bg-slate-700" onClick={() => router.push(`/users/${params.id}`)}>Cancel</Button></div>
      </form>
    </PageSection>
  );
}
