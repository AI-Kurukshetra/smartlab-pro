"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api/client";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";

type Analytics = {
  generatedAt: string;
  operational: Record<string, number>;
  adoption: Record<string, number>;
  quality: Record<string, number>;
  business: Record<string, number>;
};

type MetricConfig = {
  label: string;
  key: string;
  category: keyof Analytics;
  icon: string;
  color: string;
  bg: string;
  format?: "percent" | "currency";
};

const METRICS: MetricConfig[] = [
  { label: "Inventory Items", key: "inventoryItemCount", category: "operational", icon: "📦", color: "text-blue-600", bg: "bg-blue-50" },
  { label: "Low Stock Alerts", key: "lowStockCount", category: "operational", icon: "⚠", color: "text-amber-600", bg: "bg-amber-50" },
  { label: "QC Control Rate", key: "qcInControlRate", category: "quality", icon: "✓", color: "text-emerald-600", bg: "bg-emerald-50", format: "percent" },
  { label: "Total Revenue", key: "totalRevenue", category: "business", icon: "💰", color: "text-violet-600", bg: "bg-violet-50", format: "currency" },
];

const QUICK_ACTIONS = [
  { label: "Register Patient", href: "/patients/create", icon: "👤", desc: "Add new patient demographics" },
  { label: "Create Order", href: "/orders/create", icon: "📋", desc: "Place a new test order" },
  { label: "Enter Results", href: "/results/create", icon: "📊", desc: "Submit test results" },
  { label: "View Alerts", href: "/alerts", icon: "🔔", desc: "Check critical value alerts" },
  { label: "QC Dashboard", href: "/qc", icon: "✓", desc: "Quality control status" },
  { label: "Generate Report", href: "/reports/create", icon: "📄", desc: "Create a new report" },
];

function formatValue(val: number, format?: "percent" | "currency"): string {
  if (format === "percent") return `${Math.round(val * 100)}%`;
  if (format === "currency") return `$${val.toLocaleString()}`;
  return val.toLocaleString();
}

export default function DashboardPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    apiRequest<Analytics>("/api/v1/analytics/dashboard")
      .then((result) => setData(result.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-gradient-to-br from-[var(--color-primary)] to-indigo-700 p-8 text-white shadow-[var(--shadow-lg)]">
        <div className="relative z-10">
          <h1 className="text-2xl font-bold">Welcome to SmartLab Pro</h1>
          <p className="mt-2 max-w-xl text-sm text-white/70">
            Your laboratory operations overview. Monitor quality metrics, track samples, and manage workflows from one place.
          </p>
          {/* <div className="mt-5 flex gap-3">
            <Link href="/patients/create">
              <Button className="bg-white text-[var(--color-primary)] hover:bg-white/90 shadow-[var(--shadow-md)]" size="sm">
                New Patient
              </Button>
            </Link>
            <Link href="/orders/create">
              <Button className="bg-white/15 text-white hover:bg-white/25 border border-white/20" size="sm">
                Create Order
              </Button>
            </Link>
          </div> */}
        </div>
        <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/5" />
        <div className="absolute -bottom-8 -right-8 h-40 w-40 rounded-full bg-white/5" />
        <div className="absolute top-1/2 right-1/4 h-20 w-20 rounded-full bg-white/5" />
      </div>

      {/* Metrics */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-[var(--color-error)]">
            <span className="text-lg">⚠</span>
            <p className="text-sm">{error}</p>
          </div>
        </Card>
      ) : data ? (
        <>
          <div>
            <h2 className="mb-4 text-lg font-semibold text-[var(--foreground)]">Key Metrics</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {METRICS.map((metric, i) => {
                const catData = data[metric.category] as Record<string, number> | undefined;
                const val = catData?.[metric.key] ?? 0;
                return (
                  <Card key={metric.key} className={`p-5 animate-fade-in stagger-${i + 1}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">{metric.label}</p>
                        <p className="mt-2 text-3xl font-bold text-[var(--foreground)]">{formatValue(val, metric.format)}</p>
                      </div>
                      <div className={`flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] ${metric.bg}`}>
                        <span className={`text-lg ${metric.color}`}>{metric.icon}</span>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="mb-4 text-lg font-semibold text-[var(--foreground)]">Quick Actions</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {QUICK_ACTIONS.map((action, i) => (
                <Link key={action.href} href={action.href}>
                  <Card hover className={`flex items-center gap-4 p-4 animate-fade-in stagger-${(i % 5) + 1}`}>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)] text-lg">
                      {action.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--foreground)]">{action.label}</p>
                      <p className="text-xs text-[var(--color-muted)] truncate">{action.desc}</p>
                    </div>
                    <svg className="ml-auto h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* System Status */}
          {/* <div>
            <h2 className="mb-4 text-lg font-semibold text-[var(--foreground)]">System Status</h2>
            <Card className="divide-y divide-[var(--color-border-subtle)]">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" />
                  <span className="text-sm font-medium">API Services</span>
                </div>
                <span className="text-xs text-[var(--color-success)] font-medium">Operational</span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" />
                  <span className="text-sm font-medium">Database</span>
                </div>
                <span className="text-xs text-[var(--color-success)] font-medium">Connected</span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" />
                  <span className="text-sm font-medium">FHIR Integration</span>
                </div>
                <span className="text-xs text-[var(--color-success)] font-medium">Synced</span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
                  Last updated: {data.generatedAt ? new Date(data.generatedAt).toLocaleString() : "just now"}
                </div>
              </div>
            </Card>
          </div> */}
        </>
      ) : null}
    </div>
  );
}
