"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/table";
import { ErrorText } from "@/components/domain/error-text";

type Template = { id: string; name: string; content: string; active: boolean; system: boolean };

export default function ReportTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [error, setError] = useState<string>();
  const [form, setForm] = useState({ name: "", content: "Patient: {{patientLine}}\nOrder: {{orderLine}}\n{{resultLines}}", active: true });

  const load = async () => {
    try {
      const res = await apiRequest<Template[]>("/api/v1/reports/templates");
      setTemplates(res.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/reports/templates", { method: "POST", body: form });
      setForm({ name: "", content: "Patient: {{patientLine}}\nOrder: {{orderLine}}\n{{resultLines}}", active: true });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const toggle = async (template: Template) => {
    try {
      await apiRequest(`/api/v1/reports/templates/${template.id}`, {
        method: "PATCH",
        body: { active: !template.active },
      });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const remove = async (template: Template) => {
    try {
      await apiRequest(`/api/v1/reports/templates/${template.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <PageSection title="Report Templates" subtitle="Customizable report template management for lab admins.">
      <div className="mb-3 flex justify-end">
        <Link href="/reports"><Button className="bg-slate-700">Back to Reports</Button></Link>
      </div>
      <form className="grid gap-3 md:grid-cols-3" onSubmit={create}>
        <Field label="Template Name"><Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required /></Field>
        <Field label="Active"><Input value={String(form.active)} onChange={(e) => setForm((p) => ({ ...p, active: e.target.value === "true" }))} /></Field>
        <div className="flex items-end"><Button className="w-full" type="submit">Create Template</Button></div>
        <div className="md:col-span-3">
          <Field label="Template Content">
            <textarea
              className="min-h-28 w-full rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
              required
            />
          </Field>
        </div>
      </form>
      <ErrorText message={error} />
      <div className="mt-3">
        <DataTable
          columns={["Name", "Active", "System", "Actions"]}
          rows={templates.map((template) => [
            template.name,
            template.active ? "yes" : "no",
            template.system ? "yes" : "no",
            <div key={template.id} className="flex gap-2"><Button onClick={() => toggle(template)}>{template.active ? "Disable" : "Enable"}</Button>{!template.system ? <Button className="bg-rose-700" onClick={() => remove(template)}>Delete</Button> : null}</div>,
          ])}
          emptyMessage="No templates configured."
        />
      </div>
    </PageSection>
  );
}