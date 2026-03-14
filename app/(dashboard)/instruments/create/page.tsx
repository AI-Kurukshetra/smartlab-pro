"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function CreateInstrumentPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    code: "",
    name: "",
    department: "",
    model: "",
    vendor: "",
    status: "active" as "active" | "maintenance" | "inactive",
    bidirectional: true,
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      const res = await apiRequest<{ id: string }>("/api/v1/instruments", {
        method: "POST",
        body: form,
      });
      push("Instrument registered", "New instrument has been added.", "success");
      router.push(`/instruments/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageSection
      title="Register Instrument"
      subtitle="Add a new laboratory instrument to the integration registry."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/instruments")}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
        <Field label="Code">
          <Input
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
            placeholder="CHEM-A1"
            required
          />
        </Field>
        <Field label="Name">
          <Input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Instrument name"
            required
          />
        </Field>
        <Field label="Department">
          <Input
            value={form.department}
            onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            placeholder="Clinical Chemistry"
            required
          />
        </Field>
        <Field label="Model">
          <Input
            value={form.model}
            onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
            placeholder="AU5800"
            required
          />
        </Field>
        <Field label="Vendor">
          <Input
            value={form.vendor}
            onChange={(e) => setForm((p) => ({ ...p, vendor: e.target.value }))}
            placeholder="Beckman Coulter"
            required
          />
        </Field>
        <Field label="Status">
          <Select
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as typeof form.status }))}
            required
          >
            <option value="active">Active</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </Select>
        </Field>
        <Field label="Bidirectional">
          <Select
            value={form.bidirectional ? "true" : "false"}
            onChange={(e) => setForm((p) => ({ ...p, bidirectional: e.target.value === "true" }))}
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </Select>
        </Field>
        <div className="md:col-span-3">
          <ErrorText message={error} />
        </div>
        <div className="md:col-span-3 flex gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Registering…" : "Register Instrument"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/instruments")}>
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  );
}
