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

export default function CreateInventoryItemPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    sku: "",
    name: "",
    category: "reagent" as "reagent" | "consumable" | "supply",
    locationId: "",
    quantityOnHand: 0,
    reorderLevel: 0,
    expiresOn: "",
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      const res = await apiRequest<{ id: string }>("/api/v1/inventory/items", {
        method: "POST",
        body: {
          ...form,
          expiresOn: form.expiresOn || undefined,
        },
      });
      push("Item created", "New inventory item has been added.", "success");
      router.push(`/inventory/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageSection
      title="Add Inventory Item"
      subtitle="Register a new reagent, consumable, or supply in the inventory system."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/inventory")}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-3" onSubmit={submit}>
        <Field label="SKU">
          <Input
            value={form.sku}
            onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
            placeholder="RGT-GLU-100"
            required
          />
        </Field>
        <Field label="Name">
          <Input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Item name"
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
            placeholder="HQ"
            required
          />
        </Field>
        <Field label="Quantity on Hand">
          <Input
            type="number"
            min={0}
            value={form.quantityOnHand}
            onChange={(e) => setForm((p) => ({ ...p, quantityOnHand: Number(e.target.value) }))}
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
            {submitting ? "Creating…" : "Add Item"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/inventory")}>
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  );
}
