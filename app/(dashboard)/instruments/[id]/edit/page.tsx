"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type InstrumentFormData = {
  code: string;
  name: string;
  department: string;
  model: string;
  vendor: string;
  status: "active" | "maintenance" | "inactive";
  bidirectional: boolean;
};

export default function EditInstrumentPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<InstrumentFormData>({
    code: "",
    name: "",
    department: "",
    model: "",
    vendor: "",
    status: "active",
    bidirectional: true,
  });

  useEffect(() => {
    apiRequest<InstrumentFormData>(`/api/v1/instruments/${params.id}`)
      .then((res) =>
        setForm({
          code: res.data.code,
          name: res.data.name,
          department: res.data.department,
          model: res.data.model,
          vendor: res.data.vendor,
          status: res.data.status,
          bidirectional: res.data.bidirectional,
        }),
      )
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      await apiRequest(`/api/v1/instruments/${params.id}`, {
        method: "PATCH",
        body: form,
      });
      push("Instrument updated", "Changes have been saved.", "success");
      router.push(`/instruments/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Edit Instrument" subtitle="Loading…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Edit Instrument"
      subtitle="Update the details of this instrument record."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push(`/instruments/${params.id}`)}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
        <Field label="Code">
          <Input
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
            required
          />
        </Field>
        <Field label="Name">
          <Input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
        </Field>
        <Field label="Department">
          <Input
            value={form.department}
            onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            required
          />
        </Field>
        <Field label="Model">
          <Input
            value={form.model}
            onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
            required
          />
        </Field>
        <Field label="Vendor">
          <Input
            value={form.vendor}
            onChange={(e) => setForm((p) => ({ ...p, vendor: e.target.value }))}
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
            {submitting ? "Saving…" : "Save Changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push(`/instruments/${params.id}`)}>
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  );
}
