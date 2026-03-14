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

type DocumentFormData = {
  title: string;
  category: string;
  version: string;
  fileUrl: string;
  status: "active" | "archived";
};

export default function EditDocumentPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<DocumentFormData>({
    title: "",
    category: "SOP",
    version: "",
    fileUrl: "",
    status: "active",
  });

  useEffect(() => {
    apiRequest<DocumentFormData>(`/api/v1/documents/${params.id}`)
      .then((res) =>
        setForm({
          title: res.data.title,
          category: res.data.category,
          version: res.data.version,
          fileUrl: res.data.fileUrl,
          status: res.data.status,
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
      await apiRequest(`/api/v1/documents/${params.id}`, {
        method: "PATCH",
        body: form,
      });
      push("Document updated", "Changes have been saved.", "success");
      router.push(`/documents/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Edit Document" subtitle="Loading…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Edit Document</p>
        <p className="mt-1 text-xs text-blue-700">Update document metadata, version, or status.</p>
      </div>

      <PageSection
        title="Edit Document"
        subtitle="Update the details of this document record."
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push(`/documents/${params.id}`)}>
            ← Back
          </Button>
        }
      >
        <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
          <Field label="Title">
            <Input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </Field>
          <Field label="Category">
            <Select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              required
            >
              <option value="SOP">SOP</option>
              <option value="Certificate">Certificate</option>
              <option value="Policy">Policy</option>
              <option value="Guideline">Guideline</option>
              <option value="Form">Form</option>
            </Select>
          </Field>
          <Field label="Version">
            <Input
              value={form.version}
              onChange={(e) => setForm((p) => ({ ...p, version: e.target.value }))}
              required
            />
          </Field>
          <Field label="File URL">
            <Input
              value={form.fileUrl}
              onChange={(e) => setForm((p) => ({ ...p, fileUrl: e.target.value }))}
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
              <option value="archived">Archived</option>
            </Select>
          </Field>
          <div className="md:col-span-3">
            <ErrorText message={error} />
          </div>
          <div className="md:col-span-3 flex gap-3">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Save Changes"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push(`/documents/${params.id}`)}>
              Cancel
            </Button>
          </div>
        </form>
      </PageSection>
    </div>
  );
}
