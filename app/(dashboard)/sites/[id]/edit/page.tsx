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

type SiteFormData = {
  name: string;
  timezone: string;
  active: boolean;
};

export default function EditSitePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [siteCode, setSiteCode] = useState("");
  const [form, setForm] = useState<SiteFormData>({
    name: "",
    timezone: "",
    active: true,
  });

  useEffect(() => {
    apiRequest<{ code: string; name: string; timezone: string; active: boolean }>(
      `/api/v1/sites/${params.id}`,
    )
      .then((res) => {
        setSiteCode(res.data.code);
        setForm({
          name: res.data.name,
          timezone: res.data.timezone,
          active: res.data.active,
        });
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      await apiRequest(`/api/v1/sites/${params.id}`, {
        method: "PATCH",
        body: form,
      });
      push("Site updated", "Changes have been saved.", "success");
      router.push(`/sites/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Edit Site" subtitle="Loading…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Edit Site"
      subtitle={`Update the details of site ${siteCode}.`}
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push(`/sites/${params.id}`)}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={submit}>
        <Field label="Code">
          <Input value={siteCode} disabled />
        </Field>
        <Field label="Name">
          <Input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
        </Field>
        <Field label="Timezone">
          <Input
            value={form.timezone}
            onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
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
            {submitting ? "Saving…" : "Save Changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push(`/sites/${params.id}`)}>
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  );
}
