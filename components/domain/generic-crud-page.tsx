"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

type FieldConfig = { name: string; label: string; type?: "text" | "number" | "datetime-local"; required?: boolean };

type GenericRow = { id: string; name?: string; status?: string; [k: string]: unknown };

const STATUS_TONES: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  active: "success",
  completed: "info",
  failed: "error",
  draft: "default",
  scheduled: "purple",
  archived: "default",
  overdue: "warning",
};

export function GenericCrudPage({
  title,
  subtitle,
  endpoint,
  fields,
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  fields: FieldConfig[];
}) {
  const { push } = useToast();
  const [items, setItems] = useState<GenericRow[]>([]);
  const [form, setForm] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, ""])));
  const [error, setError] = useState<string>();
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    apiRequest<GenericRow[]>(endpoint)
      .then((res) => setItems(res.data))
      .catch((e: Error) => setError(e.message));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    try {
      const body: Record<string, unknown> = {};
      for (const field of fields) {
        body[field.name] = field.type === "number" ? Number(form[field.name]) : form[field.name];
      }
      await apiRequest(endpoint, { method: "POST", body });
      push(`${title} created`, "Record created successfully.", "success");
      setForm(Object.fromEntries(fields.map((f) => [f.name, ""])));
      setShowForm(false);
      load();
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    }
  };

  return (
    <div className="space-y-6">
      <PageSection
        title={title}
        subtitle={subtitle}
        actions={
          <Button size="sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : `+ New ${title.replace(/s$/, "")}`}
          </Button>
        }
      >
        {showForm && (
          <form className="mb-6 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 animate-fade-in" onSubmit={submit}>
            <div className="grid gap-4 md:grid-cols-3">
              {fields.map((field) => (
                <Field key={field.name} label={field.label}>
                  <Input
                    type={field.type ?? "text"}
                    value={form[field.name] ?? ""}
                    required={field.required}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
                  />
                </Field>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <Button type="submit" size="sm">Create</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        )}
        <ErrorText message={error} />
        <div className="mt-4">
          <DataTable
            columns={["Name", "Status", "ID", "Actions"]}
            rows={items.map((item) => [
              <span key={`${item.id}-name`} className="font-medium">{String(item.name ?? "-")}</span>,
              item.status ? (
                <Badge key={`${item.id}-status`} tone={STATUS_TONES[item.status] ?? "default"}>
                  {item.status}
                </Badge>
              ) : (
                "-"
              ),
              <code key={`${item.id}-id`} className="text-xs text-[var(--color-muted)] font-mono">{item.id.slice(0, 8)}...</code>,
              <div key={`${item.id}-actions`} className="flex gap-2">
                <Link href={`${endpoint.replace("/api/v1", "")}/${item.id}`}>
                  <Button variant="secondary" size="sm">View</Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--color-error)] hover:bg-[var(--color-error-soft)]"
                  onClick={() => apiRequest(`${endpoint}/${item.id}`, { method: "DELETE" }).then(() => load())}
                >
                  Delete
                </Button>
              </div>,
            ])}
            emptyMessage={`No ${title.toLowerCase()} available. Create your first record to get started.`}
          />
        </div>
      </PageSection>
    </div>
  );
}
