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

export default function CreateSitePage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    code: "",
    name: "",
    timezone: "Asia/Kolkata",
    active: true,
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      await apiRequest<{ id: string }>("/api/v1/sites", {
        method: "POST",
        body: form,
      });
      push("Site created", "New laboratory site has been added.", "success");
      router.push("/sites");
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageSection
      title="Add Site"
      subtitle="Register a new laboratory location with timezone and operational settings."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/sites")}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={submit}>
        <Field label="Code">
          <Input
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
            placeholder="HQ"
            required
          />
        </Field>
        <Field label="Name">
          <Input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="SmartLab Central Laboratory"
            required
          />
        </Field>
        <Field label="Timezone">
          <Input
            value={form.timezone}
            onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
            placeholder="Asia/Kolkata"
            required
          />
        </Field>
        <Field label="Active">
          <Select
            value={String(form.active)}
            onChange={(e) => setForm((p) => ({ ...p, active: e.target.value === "true" }))}
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </Select>
        </Field>
        <div className="md:col-span-2">
          <ErrorText message={error} />
        </div>
        <div className="md:col-span-2 flex gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating…" : "Add Site"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/sites")}>
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  );
}
