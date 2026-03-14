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

export default function CreateDocumentPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "SOP" as "SOP" | "Certificate" | "Policy" | "Guideline" | "Form",
    version: "1.0",
    fileUrl: "",
    status: "active" as "active" | "archived",
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      await apiRequest("/api/v1/documents", {
        method: "POST",
        body: form,
      });
      push("Document created", "New document has been added.", "success");
      router.push("/documents");
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Add Document</p>
        <p className="mt-1 text-xs text-blue-700">Register a new SOP, certificate, policy, or other regulatory document in the centralized repository.</p>
      </div>

      <PageSection
        title="New Document"
        subtitle="Fill in the details to add a new document to the repository."
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push("/documents")}>
            ← Back
          </Button>
        }
      >
        <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
          <Field label="Title">
            <Input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="SOP - Sample Reception"
              required
            />
          </Field>
          <Field label="Category">
            <Select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as typeof form.category }))}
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
              placeholder="v1.0"
              required
            />
          </Field>
          <Field label="File URL">
            <Input
              value={form.fileUrl}
              onChange={(e) => setForm((p) => ({ ...p, fileUrl: e.target.value }))}
              placeholder="https://example.com/doc.pdf"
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
              {submitting ? "Creating…" : "Add Document"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/documents")}>
              Cancel
            </Button>
          </div>
        </form>
      </PageSection>
    </div>
  );
}
