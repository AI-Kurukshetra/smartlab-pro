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

type ReportForm = { template: string; summary: string; status: string };
type Template = { id: string; name: string; active: boolean };

export default function EditReportPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [form, setForm] = useState<ReportForm>({ template: "standard", summary: "", status: "draft" });

  useEffect(() => {
    apiRequest<ReportForm>(`/api/v1/reports/${params.id}`)
      .then((res) => setForm({ template: res.data.template, summary: res.data.summary, status: res.data.status }))
      .catch((e: Error) => setError(e.message));
    apiRequest<Template[]>("/api/v1/reports/templates")
      .then((res) => setTemplates(res.data))
      .catch(() => undefined);
  }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest(`/api/v1/reports/${params.id}`, { method: "PATCH", body: form });
      push("Report updated", "Changes saved.", "success");
      router.push(`/reports/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection title="Edit Report" subtitle="Update report fields and selected template.">
      <form className="grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <Field label="Template"><Select value={form.template} onChange={(e) => setForm((p) => ({ ...p, template: e.target.value }))}>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</Select></Field>
        <Field label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}><option value="draft">draft</option><option value="released">released</option></Select></Field>
        <Field label="Summary"><Input value={form.summary} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} /></Field>
        <div className="md:col-span-3"><ErrorText message={error} /></div>
        <div className="md:col-span-3 flex gap-2"><Button type="submit">Save</Button><Button type="button" className="bg-slate-700" onClick={() => router.push(`/reports/${params.id}`)}>Cancel</Button></div>
      </form>
    </PageSection>
  );
}