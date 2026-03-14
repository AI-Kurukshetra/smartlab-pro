"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";

type Analytics = {
  generatedAt: string;
  operational: Record<string, number>;
  adoption: Record<string, number>;
  quality: Record<string, number>;
  business: Record<string, number>;
};

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-3">
      <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </Card>
  );
}

export default function AnalyticsPage() {
  const [locationId, setLocationId] = useState("");
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string>();

  const load = async () => {
    try {
      const response = await apiRequest<Analytics>("/api/v1/analytics/dashboard", {
        query: { ...(locationId ? { locationId } : {}) },
      });
      setData(response.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Analytics Dashboard</p>
        <p className="mt-1 text-xs text-blue-700">Comprehensive operational, quality, adoption, and revenue metrics. Drill down into inventory levels, interface throughput, QC performance, and billing KPIs across locations.</p>
      </div>

      <PageSection title="Analytics" subtitle="Operational, quality, adoption and revenue drill-down.">
        <div className="flex items-end gap-2">
          <Field label="Location ID">
            <Input value={locationId} onChange={(e) => setLocationId(e.target.value)} placeholder="Optional site/location filter" />
          </Field>
          <Button onClick={load}>Apply Filter</Button>
        </div>
        <ErrorText message={error} />
      </PageSection>

      <PageSection title="Operational" subtitle="Inventory and interface throughput metrics.">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Inventory Items" value={data?.operational.inventoryItemCount ?? 0} />
          <MetricCard label="Low Stock" value={data?.operational.lowStockCount ?? 0} />
          <MetricCard label="Interface Processed" value={data?.operational.interfaceProcessed ?? 0} />
          <MetricCard label="Interface Failures" value={data?.operational.interfaceFailures ?? 0} />
        </div>
      </PageSection>

      <PageSection title="Quality & Adoption" subtitle="Quality control and adoption indicators.">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="QC In Control Rate" value={data?.quality.qcInControlRate ?? 0} />
          <MetricCard label="QC Out Of Control" value={data?.quality.qcOutOfControlCount ?? 0} />
          <MetricCard label="Report Count" value={data?.adoption.reportCount ?? 0} />
          <MetricCard label="Notifications" value={data?.adoption.notificationCount ?? 0} />
        </div>
      </PageSection>

      <PageSection title="Business" subtitle="Billing KPIs and claims progress.">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Invoices" value={data?.business.invoiceCount ?? 0} />
          <MetricCard label="Revenue" value={data?.business.totalRevenue ?? 0} />
          <MetricCard label="Claims" value={data?.business.claimsCount ?? 0} />
          <MetricCard label="Accepted Claims" value={data?.business.acceptedClaims ?? 0} />
        </div>
      </PageSection>
    </div>
  );
}