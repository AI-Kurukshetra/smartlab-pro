"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Field } from "@/components/domain/field";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";

type Worklist = { id: string; createdAt: string; criteria: { priority?: string; panelCode?: string }; orderIds: string[] };

export default function BatchesPage() {
  const [worklists, setWorklists] = useState<Worklist[]>([]);
  const [error, setError] = useState<string>();
  const [form, setForm] = useState({ priority: "", panelCode: "" });

  const load = async () => {
    try {
      const res = await apiRequest<Worklist[]>("/api/v1/batches/worklists");
      setWorklists(res.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const generate = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/batches/worklists", {
        method: "POST",
        body: {
          ...(form.priority ? { priority: form.priority } : {}),
          ...(form.panelCode ? { panelCode: form.panelCode } : {}),
        },
      });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
    <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
      <p className="text-sm font-medium text-blue-900">Batch Processing</p>
      <p className="mt-1 text-xs text-blue-700">Generate and manage worklists for efficient batch processing of laboratory orders. Group orders by priority, panel code, or other criteria for streamlined analysis runs.</p>
    </div>

    <PageSection title="Batch Worklists" subtitle="Generate and review batched order worklists.">
      <form className="mb-3 grid gap-3 md:grid-cols-3" onSubmit={generate}>
        <Field label="Priority">
          <Select value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}>
            <option value="">all</option>
            <option value="routine">routine</option>
            <option value="urgent">urgent</option>
            <option value="stat">stat</option>
          </Select>
        </Field>
        <Field label="Panel Code"><Input value={form.panelCode} onChange={(e) => setForm((p) => ({ ...p, panelCode: e.target.value }))} /></Field>
        <div className="flex items-end"><Button className="w-full" type="submit">Generate Worklist</Button></div>
      </form>
      <ErrorText message={error} />
      <DataTable
        columns={["Created", "Criteria", "Order Count"]}
        rows={worklists.map((worklist) => [
          new Date(worklist.createdAt).toLocaleString(),
          [worklist.criteria.priority, worklist.criteria.panelCode].filter(Boolean).join(" | ") || "all open",
          worklist.orderIds.length,
        ])}
        emptyMessage="No worklists generated yet."
      />
    </PageSection>
    </div>
  );
}