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
import { Spinner } from "@/components/ui/spinner";

type Item = { id: string; sku: string; name: string; category: string; locationId: string; quantityOnHand: number; reorderLevel: number; expiresOn?: string };
type AlertSummary = { lowStock: Item[]; expiringSoon: Item[] };

export default function InventoryPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [alerts, setAlerts] = useState<AlertSummary>({ lowStock: [], expiringSoon: [] });
  const [error, setError] = useState<string>();
  const [createForm, setCreateForm] = useState({ sku: "", name: "", category: "reagent", locationId: "HQ", quantityOnHand: "", reorderLevel: "", expiresOn: "" });
  const [adjustForm, setAdjustForm] = useState({ itemId: "", delta: "", reason: "receipt" });

  const load = async () => {
    try {
      const [itemRes, alertRes] = await Promise.all([
        apiRequest<Item[]>("/api/v1/inventory/items", { query: { page: 1, pageSize: 100 } }),
        apiRequest<AlertSummary>("/api/v1/inventory/alerts"),
      ]);
      setItems(itemRes.data);
      setAlerts(alertRes.data);
      setError(undefined);
      if (!adjustForm.itemId && itemRes.data[0]) {
        setAdjustForm((prev) => ({ ...prev, itemId: itemRes.data[0].id }));
      }
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createItem = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/inventory/items", {
        method: "POST",
        body: {
          sku: createForm.sku,
          name: createForm.name,
          category: createForm.category,
          locationId: createForm.locationId,
          quantityOnHand: Number(createForm.quantityOnHand),
          reorderLevel: Number(createForm.reorderLevel),
          ...(createForm.expiresOn ? { expiresOn: createForm.expiresOn } : {}),
        },
      });
      setCreateForm({ sku: "", name: "", category: "reagent", locationId: "HQ", quantityOnHand: "", reorderLevel: "", expiresOn: "" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const adjust = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest(`/api/v1/inventory/items/${adjustForm.itemId}/stock`, {
        method: "PATCH",
        body: {
          delta: Number(adjustForm.delta),
          reason: adjustForm.reason,
        },
      });
      setAdjustForm((prev) => ({ ...prev, delta: "" }));
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Inventory Management</p>
        <p className="mt-1 text-xs text-blue-700">Track reagents, consumables, and supplies with automated reorder alerts. Monitor stock levels, expiration dates, and consumption patterns across all lab locations.</p>
      </div>

      <PageSection title="Inventory Alerts" subtitle="Low-stock and expiring inventory signals.">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-[var(--color-border)] p-3">
            <p className="text-xs uppercase text-[var(--color-muted)]">Low Stock</p>
            <p className="text-2xl font-semibold">{alerts.lowStock.length}</p>
          </div>
          <div className="rounded-lg border border-[var(--color-border)] p-3">
            <p className="text-xs uppercase text-[var(--color-muted)]">Expiring Soon</p>
            <p className="text-2xl font-semibold">{alerts.expiringSoon.length}</p>
          </div>
        </div>
      </PageSection>

      <PageSection title="Create Item" subtitle="Add a new inventory catalog item.">
        <form className="grid gap-3 md:grid-cols-4" onSubmit={createItem}>
          <Field label="SKU"><Input value={createForm.sku} onChange={(e) => setCreateForm((p) => ({ ...p, sku: e.target.value }))} required /></Field>
          <Field label="Name"><Input value={createForm.name} onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))} required /></Field>
          <Field label="Category"><Select value={createForm.category} onChange={(e) => setCreateForm((p) => ({ ...p, category: e.target.value }))}><option value="reagent">reagent</option><option value="consumable">consumable</option><option value="supply">supply</option></Select></Field>
          <Field label="Location ID"><Input value={createForm.locationId} onChange={(e) => setCreateForm((p) => ({ ...p, locationId: e.target.value }))} required /></Field>
          <Field label="Quantity"><Input type="number" value={createForm.quantityOnHand} onChange={(e) => setCreateForm((p) => ({ ...p, quantityOnHand: e.target.value }))} required /></Field>
          <Field label="Reorder Level"><Input type="number" value={createForm.reorderLevel} onChange={(e) => setCreateForm((p) => ({ ...p, reorderLevel: e.target.value }))} required /></Field>
          <Field label="Expires On"><Input type="datetime-local" value={createForm.expiresOn} onChange={(e) => setCreateForm((p) => ({ ...p, expiresOn: e.target.value }))} /></Field>
          <div className="flex items-end"><Button className="w-full" type="submit">Create Item</Button></div>
        </form>
      </PageSection>

      <PageSection title="Adjust Stock" subtitle="Apply receipt/consumption/correction adjustments.">
        <form className="grid gap-3 md:grid-cols-3" onSubmit={adjust}>
          <Field label="Inventory Item">
            <Select value={adjustForm.itemId} onChange={(e) => setAdjustForm((p) => ({ ...p, itemId: e.target.value }))} required>
              <option value="">Select item…</option>
              {items.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.sku})</option>)}
            </Select>
          </Field>
          <Field label="Delta"><Input type="number" value={adjustForm.delta} onChange={(e) => setAdjustForm((p) => ({ ...p, delta: e.target.value }))} required /></Field>
          <Field label="Reason"><Select value={adjustForm.reason} onChange={(e) => setAdjustForm((p) => ({ ...p, reason: e.target.value }))}><option value="receipt">receipt</option><option value="consumption">consumption</option><option value="correction">correction</option></Select></Field>
          <div className="md:col-span-3"><Button type="submit">Apply Adjustment</Button></div>
        </form>
      </PageSection>

      <PageSection title="Inventory Items" subtitle="Current stock status by item.">
        <ErrorText message={error} />
        <DataTable
          columns={["SKU", "Name", "Category", "Location", "QOH", "Reorder", "Expires"]}
          rows={items.map((item) => [item.sku, item.name, item.category, item.locationId, item.quantityOnHand, item.reorderLevel, item.expiresOn ? new Date(item.expiresOn).toLocaleString() : "-"])}
          emptyMessage="No inventory items available."
        />
      </PageSection>
    </div>
  );
}