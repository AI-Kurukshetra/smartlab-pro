"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  category: "reagent" | "consumable" | "supply";
  locationId: string;
  quantityOnHand: number;
  reorderLevel: number;
  lotNumber?: string;
  expiresOn?: string;
  vendor?: string;
  createdAt: string;
  updatedAt: string;
};

const categoryLabel: Record<string, string> = {
  reagent: "Reagent",
  consumable: "Consumable",
  supply: "Supply",
};

export default function InventoryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [adjustDelta, setAdjustDelta] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState<"receipt" | "consumption" | "correction">("receipt");
  const [adjusting, setAdjusting] = useState(false);

  useEffect(() => {
    apiRequest<InventoryItem>(`/api/v1/inventory/items/${params.id}`)
      .then((res) => setItem(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const remove = async () => {
    try {
      await apiRequest(`/api/v1/inventory/items/${params.id}`, { method: "DELETE" });
      push("Item deleted", "Inventory item has been removed.", "success");
      router.push("/inventory");
    } catch (e) {
      push("Delete failed", (e as Error).message, "error");
    } finally {
      setConfirmDelete(false);
    }
  };

  const adjustStock = async (event: FormEvent) => {
    event.preventDefault();
    if (adjustDelta === 0) return;
    setAdjusting(true);

    try {
      const res = await apiRequest<InventoryItem>(
        `/api/v1/inventory/items/${params.id}/stock`,
        { method: "PATCH", body: { delta: adjustDelta, reason: adjustReason } },
      );
      setItem(res.data);
      setAdjustDelta(0);
      push("Stock adjusted", `Quantity updated by ${adjustDelta > 0 ? "+" : ""}${adjustDelta}.`, "success");
    } catch (e) {
      push("Adjustment failed", (e as Error).message, "error");
    } finally {
      setAdjusting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Inventory Item" subtitle="Loading item details…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  const lowStock = item ? item.quantityOnHand <= item.reorderLevel : false;

  return (
    <PageSection
      title="Inventory Item"
      subtitle="View item details, adjust stock, or manage this record."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/inventory")}>
          ← Back
        </Button>
      }
    >
      <ErrorText message={error} />

      {item && (
        <>
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-xs text-[var(--color-muted)]">SKU</p>
                <p className="font-medium">{item.sku}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Name</p>
                <p className="font-medium">{item.name}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Category</p>
                <p className="font-medium">{categoryLabel[item.category] ?? item.category}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Location</p>
                <p className="font-medium">{item.locationId}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Quantity on Hand</p>
                <p className={`font-medium ${lowStock ? "text-[var(--color-error)]" : ""}`}>
                  {item.quantityOnHand}
                  {lowStock && <span className="ml-2 text-xs">(below reorder level)</span>}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Reorder Level</p>
                <p className="font-medium">{item.reorderLevel}</p>
              </div>
              {item.expiresOn && (
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Expires On</p>
                  <p className="font-medium">{item.expiresOn}</p>
                </div>
              )}
              {item.vendor && (
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Vendor</p>
                  <p className="font-medium">{item.vendor}</p>
                </div>
              )}
              {item.lotNumber && (
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Lot Number</p>
                  <p className="font-medium">{item.lotNumber}</p>
                </div>
              )}
            </div>
          </Card>

          <Card className="mt-4 p-5">
            <h3 className="text-sm font-semibold mb-3">Stock Adjustment</h3>
            <form className="flex flex-wrap items-end gap-3" onSubmit={adjustStock}>
              <Field label="Delta">
                <Input
                  type="number"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(Number(e.target.value))}
                  className="w-28"
                  required
                />
              </Field>
              <Field label="Reason">
                <Select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value as typeof adjustReason)}
                >
                  <option value="receipt">Receipt</option>
                  <option value="consumption">Consumption</option>
                  <option value="correction">Correction</option>
                </Select>
              </Field>
              <Button type="submit" size="sm" disabled={adjusting || adjustDelta === 0}>
                {adjusting ? "Adjusting…" : "Apply"}
              </Button>
            </form>
          </Card>

          <div className="mt-4 flex gap-2">
            <Link href={`/inventory/${params.id}/edit`}>
              <Button>Edit</Button>
            </Link>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Delete
            </Button>
          </div>

          <Modal
            open={confirmDelete}
            title="Delete inventory item"
            description="This action cannot be undone. The item will be permanently removed."
            onClose={() => setConfirmDelete(false)}
            onConfirm={remove}
            confirmLabel="Delete"
          />
        </>
      )}
    </PageSection>
  );
}
