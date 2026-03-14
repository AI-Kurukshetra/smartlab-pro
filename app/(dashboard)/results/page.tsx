"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { ErrorText } from "@/components/domain/error-text";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/table";
import { Spinner } from "@/components/ui/spinner";

type ResultRow = {
  id: string;
  orderId: string;
  analyteCode: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: "entered" | "pending_approval" | "approved";
  critical: boolean;
};

type Patient = { id: string; fullName: string };
type Order = { id: string; patientId: string; orderingPhysician: string };

const ANALYTE_NAMES: Record<string, string> = {
  GLU: "Glucose", HGB: "Hemoglobin", WBC: "White Blood Cells", PLT: "Platelets",
  ALT: "ALT (SGPT)", AST: "AST (SGOT)", TSH: "TSH", CRP: "C-Reactive Protein",
  BUN: "Blood Urea Nitrogen", CREAT: "Creatinine", NA: "Sodium", K: "Potassium",
  CL: "Chloride", CO2: "Carbon Dioxide", CA: "Calcium", TP: "Total Protein",
  ALB: "Albumin", TBIL: "Total Bilirubin", ALP: "Alkaline Phosphatase",
  CHOL: "Total Cholesterol", TRIG: "Triglycerides", HDL: "HDL Cholesterol",
  LDL: "LDL Cholesterol", FE: "Iron", FERR: "Ferritin", UA: "Uric Acid",
};

const statusTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  entered: "default",
  pending_approval: "warning",
  approved: "success",
};

function isOutOfRange(value: string, referenceRange: string): boolean {
  if (!referenceRange || !value) return false;
  const num = parseFloat(value);
  if (isNaN(num)) return false;
  const match = referenceRange.match(/^([\d.]+)\s*[-–]\s*([\d.]+)/);
  if (!match) return false;
  const lo = parseFloat(match[1]);
  const hi = parseFloat(match[2]);
  return num < lo || num > hi;
}

export default function ResultsPage() {
  const [items, setItems] = useState<ResultRow[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<ResultRow[]>("/api/v1/results", { query: { page: 1, pageSize: 100 } }),
      apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } }),
      apiRequest<Order[]>("/api/v1/orders", { query: { page: 1, pageSize: 100 } }),
    ])
      .then(([resultsRes, patientsRes, ordersRes]) => {
        setItems(resultsRes.data);
        setPatients(patientsRes.data);
        setOrders(ordersRes.data);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const patientMap = useMemo(
    () => new Map(patients.map((p) => [p.id, p.fullName])),
    [patients],
  );

  const orderMap = useMemo(
    () => new Map(orders.map((o) => [o.id, o])),
    [orders],
  );

  function resolvePatient(orderId: string): string {
    const order = orderMap.get(orderId);
    if (!order) return "—";
    return patientMap.get(order.patientId) ?? order.patientId.slice(0, 8) + "…";
  }

  return (
    <PageSection
      title="Test Results"
      subtitle="Submit, review, and approve laboratory results"
      actions={
        <Link href="/results/create"><Button size="sm">+ Enter Result</Button></Link>
      }
    >
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Test Results</p>
        <p className="mt-1 text-xs text-blue-700">
          Enter, review, and approve laboratory test results. Results are validated against reference ranges, with out-of-range values flagged for clinical review before approval.
        </p>
      </div>

      <ErrorText message={error} />

      {loading ? (
        <div className="flex items-center justify-center py-12"><Spinner /></div>
      ) : (
        <DataTable
          columns={["Analyte", "Patient", "Value", "Unit", "Reference Range", "Status", "Actions"]}
          rows={items.map((item) => {
            const outOfRange = isOutOfRange(item.value, item.referenceRange);
            return [
              <span key={`${item.id}-a`} className="font-medium">
                {ANALYTE_NAMES[item.analyteCode] ?? item.analyteCode}
                {item.critical && <span className="ml-1.5 text-xs font-bold text-red-600">CRIT</span>}
              </span>,
              <span key={`${item.id}-pt`} className="font-medium">{resolvePatient(item.orderId)}</span>,
              <span key={`${item.id}-v`} className="font-mono text-sm">
                {outOfRange ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-red-600">
                    <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
                    {item.value}
                  </span>
                ) : (
                  item.value
                )}
              </span>,
              <span key={`${item.id}-u`} className="text-xs text-[var(--color-muted)]">{item.unit || "—"}</span>,
              <span key={`${item.id}-rr`} className="text-xs text-[var(--color-muted)]">{item.referenceRange || "—"}</span>,
              <Badge key={`${item.id}-s`} tone={statusTone[item.status] ?? "default"}>{item.status.replace(/_/g, " ")}</Badge>,
              <div key={`${item.id}-act`} className="flex gap-2">
                <Link href={`/results/${item.id}`}><Button variant="secondary" size="sm">View</Button></Link>
                <Link href={`/results/${item.id}/edit`}><Button variant="ghost" size="sm">Edit</Button></Link>
              </div>,
            ];
          })}
          emptyMessage="No results entered yet. Submit your first result to get started."
        />
      )}
    </PageSection>
  );
}
