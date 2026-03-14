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

type InventoryFormData = {
  name: string;
  category: "reagent" | "consumable" | "supply";
  locationId: string;
  reorderLevel: number;
  expiresOn: string;
};

export default function EditInventoryItemPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<InventoryFormData>({
    name: "",
    category: "reagent",
    locationId: "",
    reorderLevel: 0,
    expiresOn: "",
  });

  useEffect(() => {
    apiRequest<InventoryFormData & { expiresOn?: string }>(`/api/v1/inventory/items/${params.id}`)
      .then((res) =>
        setForm({
          name: res.data.name,
          category: res.data.category,
          locationId: res.data.locationId,
          reorderLevel: res.data.reorderLevel,
          expiresOn: res.data.expiresOn ?? "",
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
      await apiRequest(`/api/v1/inventory/items/${params.id}`, {
        method: "PATCH",
        body: {
          ...form,
          expiresOn: form.expiresOn || undefined,
        },
      });
      push("Item updated", "Changes have been saved.", "success");
      router.push(`/inventory/${params.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Edit Inventory Item" subtitle="Loading…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Edit Inventory Item"
      subtitle="Update the details of this inventory record."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push(`/inventory/${params.id}`)}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
        <Field label="Name">
          <Input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
        </Field>
        <Field label="Category">
          <Select
            value={form.category}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as typeof form.category }))}
            required
          >
            <option value="reagent">Reagent</option>
            <option value="consumable">Consumable</option>
            <option value="supply">Supply</option>
          </Select>
        </Field>
        <Field label="Location">
          <Input
            value={form.locationId}
            onChange={(e) => setForm((p) => ({ ...p, locationId: e.target.value }))}
            required
          />
        </Field>
        <Field label="Reorder Level">
          <Input
            type="number"
            min={0}
            value={form.reorderLevel}
            onChange={(e) => setForm((p) => ({ ...p, reorderLevel: Number(e.target.value) }))}
            required
          />
        </Field>
        <Field label="Expires On">
          <Input
            type="date"
            value={form.expiresOn}
            onChange={(e) => setForm((p) => ({ ...p, expiresOn: e.target.value }))}
          />
        </Field>
        <div className="md:col-span-3">
          <ErrorText message={error} />
        </div>
        <div className="md:col-span-3 flex gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save Changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push(`/inventory/${params.id}`)}>
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  );
}
