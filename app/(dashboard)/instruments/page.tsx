"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";

type Instrument = {
  id: string;
  code: string;
  name: string;
  department: string;
  model: string;
  vendor: string;
  status: "active" | "maintenance" | "inactive";
  bidirectional: boolean;
  lastSeenAt?: string;
};

export default function InstrumentsPage() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [error, setError] = useState<string>();
  const [createForm, setCreateForm] = useState({ code: "", name: "", department: "", model: "", vendor: "", status: "active", bidirectional: true });
  const [statusForm, setStatusForm] = useState({ id: "", status: "active" });

  const load = async () => {
    try {
      const res = await apiRequest<Instrument[]>("/api/v1/instruments");
      setInstruments(res.data);
      if (!statusForm.id && res.data[0]) {
        setStatusForm((prev) => ({ ...prev, id: res.data[0].id }));
      }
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
      await apiRequest("/api/v1/instruments", { method: "POST", body: createForm });
      setCreateForm({ code: "", name: "", department: "", model: "", vendor: "", status: "active", bidirectional: true });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const updateStatus = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest(`/api/v1/instruments/${statusForm.id}`, {
        method: "PATCH",
        body: { status: statusForm.status, lastSeenAt: new Date().toISOString() },
      });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Instrument Management</p>
        <p className="mt-1 text-xs text-blue-700">Configure and monitor laboratory analyzers with bidirectional interface support. Track instrument status, maintenance schedules, and connectivity for uninterrupted operations.</p>
      </div>

      <PageSection title="Instruments" subtitle="Bidirectional analyzer and instrument management.">
        <form className="mb-3 grid gap-3 md:grid-cols-4" onSubmit={create}>
          <Field label="Code"><Input value={createForm.code} onChange={(e) => setCreateForm((p) => ({ ...p, code: e.target.value }))} required /></Field>
          <Field label="Name"><Input value={createForm.name} onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))} required /></Field>
          <Field label="Department"><Input value={createForm.department} onChange={(e) => setCreateForm((p) => ({ ...p, department: e.target.value }))} required /></Field>
          <Field label="Model"><Input value={createForm.model} onChange={(e) => setCreateForm((p) => ({ ...p, model: e.target.value }))} required /></Field>
          <Field label="Vendor"><Input value={createForm.vendor} onChange={(e) => setCreateForm((p) => ({ ...p, vendor: e.target.value }))} required /></Field>
          <Field label="Status"><Select value={createForm.status} onChange={(e) => setCreateForm((p) => ({ ...p, status: e.target.value }))}><option value="active">active</option><option value="maintenance">maintenance</option><option value="inactive">inactive</option></Select></Field>
          <Field label="Bidirectional"><Select value={String(createForm.bidirectional)} onChange={(e) => setCreateForm((p) => ({ ...p, bidirectional: e.target.value === "true" }))}><option value="true">true</option><option value="false">false</option></Select></Field>
          <div className="md:col-span-4"><Button type="submit">Create Instrument</Button></div>
        </form>

        <form className="mb-3 grid gap-3 md:grid-cols-3" onSubmit={updateStatus}>
          <Field label="Instrument">
            <Select value={statusForm.id} onChange={(e) => setStatusForm((p) => ({ ...p, id: e.target.value }))} required>
              <option value="">Select instrument…</option>
              {instruments.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.code})</option>)}
            </Select>
          </Field>
          <Field label="Status"><Select value={statusForm.status} onChange={(e) => setStatusForm((p) => ({ ...p, status: e.target.value }))}><option value="active">active</option><option value="maintenance">maintenance</option><option value="inactive">inactive</option></Select></Field>
          <div className="flex items-end"><Button className="w-full" type="submit">Update Status</Button></div>
        </form>

        <ErrorText message={error} />
        <DataTable
          columns={["Code", "Name", "Department", "Model", "Vendor", "Status", "Bidirectional", "Last Seen"]}
          rows={instruments.map((instrument) => [
            instrument.code,
            instrument.name,
            instrument.department,
            instrument.model,
            instrument.vendor,
            instrument.status,
            instrument.bidirectional ? "yes" : "no",
            instrument.lastSeenAt ? new Date(instrument.lastSeenAt).toLocaleString() : "-",
          ])}
          emptyMessage="No instruments configured yet."
        />
      </PageSection>
    </div>
  );
}