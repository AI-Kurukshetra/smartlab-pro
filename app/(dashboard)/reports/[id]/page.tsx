"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/domain/field";

type ReportDistribution = {
  id: string;
  channel: "email" | "sms" | "in_app";
  target: string;
  deliveredAt: string;
};

type EmailRecord = {
  id: string;
  to: string;
  subject: string;
  status: "queued" | "sent" | "failed";
  sentAt?: string;
  createdAt: string;
  reportId?: string;
  patientId?: string;
};

type Report = {
  id: string;
  orderId: string;
  patientId: string;
  generatedAt: string;
  status: string;
  template: string;
  summary: string;
  distributions: ReportDistribution[];
};

type Patient = {
  id: string;
  fullName: string;
  dateOfBirth: string;
  medicalRecordNumber: string;
};

type Order = {
  id: string;
  patientId: string;
  orderingPhysician: string;
  priority: "routine" | "urgent" | "stat";
  panelCode: string;
  notes?: string;
  status: string;
  createdAt: string;
};

type TestResult = {
  id: string;
  orderId: string;
  specimenId: string;
  analyteCode: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  status: string;
  critical: boolean;
};

type Specimen = {
  id: string;
  barcode: string;
  specimenType: string;
  collectedAt: string;
  status: string;
  createdAt: string;
};

const PANEL_NAMES: Record<string, string> = {
  CMP: "Comprehensive Metabolic Panel",
  CBC: "Complete Blood Count",
  LFT: "Liver Function Panel",
  TSH: "Thyroid Stimulating Hormone",
  CRP: "C-Reactive Protein",
  BMP: "Basic Metabolic Panel",
  LIP: "Lipid Panel",
  UA: "Urinalysis",
  HBA1C: "Hemoglobin A1c",
  PT: "Prothrombin Time",
  INR: "International Normalized Ratio",
  ESR: "Erythrocyte Sedimentation Rate",
};

const ANALYTE_NAMES: Record<string, string> = {
  GLU: "Glucose",
  WBC: "White Blood Cell Count",
  RBC: "Red Blood Cell Count",
  HGB: "Hemoglobin",
  HCT: "Hematocrit",
  PLT: "Platelet Count",
  NA: "Sodium",
  K: "Potassium",
  CL: "Chloride",
  CO2: "Carbon Dioxide",
  BUN: "Blood Urea Nitrogen",
  CRE: "Creatinine",
  ALT: "Alanine Aminotransferase",
  AST: "Aspartate Aminotransferase",
  ALP: "Alkaline Phosphatase",
  TBIL: "Total Bilirubin",
  ALB: "Albumin",
  TP: "Total Protein",
  CA: "Calcium",
  TSH: "Thyroid Stimulating Hormone",
  CRP: "C-Reactive Protein",
  CHOL: "Total Cholesterol",
  HDL: "HDL Cholesterol",
  LDL: "LDL Cholesterol",
  TG: "Triglycerides",
  HBA1C: "Hemoglobin A1c",
};

function parseRange(ref?: string): { low: number; high: number } | null {
  if (!ref) return null;
  const m = ref.trim().match(/^(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  return { low: parseFloat(m[1]), high: parseFloat(m[2]) };
}

function getFlag(value: string, referenceRange?: string): "H" | "L" | "" {
  const num = parseFloat(value);
  if (!isFinite(num)) return "";
  const range = parseRange(referenceRange);
  if (!range) return "";
  if (num > range.high) return "H";
  if (num < range.low) return "L";
  return "";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const priorityConfig: Record<string, { label: string; tone: "default" | "warning" | "error" }> = {
  routine: { label: "Routine", tone: "default" },
  urgent: { label: "Urgent", tone: "warning" },
  stat: { label: "STAT", tone: "error" },
};

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [report, setReport] = useState<Report | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [results, setResults] = useState<TestResult[]>([]);
  const [specimens, setSpecimens] = useState<Specimen[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dist, setDist] = useState({ channel: "email", target: "" });
  const [acting, setActing] = useState(false);
  const [patientEmail, setPatientEmail] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailHistory, setEmailHistory] = useState<EmailRecord[]>([]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const reportRes = await apiRequest<Report>(`/api/v1/reports/${params.id}`);
      const rpt = reportRes.data;
      setReport(rpt);

      const [patientRes, orderRes, resultsRes, specimensRes] = await Promise.all([
        apiRequest<Patient>(`/api/v1/patients/${rpt.patientId}`),
        apiRequest<Order>(`/api/v1/orders/${rpt.orderId}`),
        apiRequest<TestResult[]>("/api/v1/results", { query: { orderId: rpt.orderId } }),
        apiRequest<Specimen[]>("/api/v1/specimens", { query: { orderId: rpt.orderId } }),
      ]);

      setPatient(patientRes.data);
      setOrder(orderRes.data);
      setResults(resultsRes.data);
      setSpecimens(specimensRes.data);

      apiRequest<EmailRecord[]>("/api/v1/notifications/email", {
        query: { reportId: rpt.id },
      })
        .then((res) => setEmailHistory(res.data))
        .catch(() => setEmailHistory([]));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const release = async () => {
    setActing(true);
    try {
      await apiRequest(`/api/v1/reports/${params.id}/release`, { method: "PATCH" });
      push("Report Released", "Report has been released successfully.", "success");
      load();
    } catch (e) {
      push("Release Failed", (e as Error).message, "error");
    } finally {
      setActing(false);
    }
  };

  const remove = async () => {
    setActing(true);
    try {
      await apiRequest(`/api/v1/reports/${params.id}`, { method: "DELETE" });
      push("Report Deleted", "Report has been removed.", "success");
      router.push("/reports");
    } catch (e) {
      push("Delete Failed", (e as Error).message, "error");
      setActing(false);
    }
  };

  const distribute = async (event: FormEvent) => {
    event.preventDefault();
    setActing(true);
    try {
      await apiRequest(`/api/v1/reports/${params.id}/distribute`, { method: "POST", body: dist });
      push("Distributed", "Report distribution sent.", "success");
      setDist({ channel: "email", target: "" });
      load();
    } catch (e) {
      push("Distribution Failed", (e as Error).message, "error");
    } finally {
      setActing(false);
    }
  };

  const sendEmail = async (event: FormEvent) => {
    event.preventDefault();
    setSendingEmail(true);
    try {
      await apiRequest("/api/v1/notifications/email", {
        method: "POST",
        body: { reportId: params.id, recipientEmail: patientEmail },
      });
      push("Email Sent", `Report emailed to ${patientEmail}`, "success");
      setPatientEmail("");
      const updated = await apiRequest<EmailRecord[]>("/api/v1/notifications/email", {
        query: { reportId: params.id },
      });
      setEmailHistory(updated.data);
    } catch (e) {
      push("Email Failed", (e as Error).message, "error");
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" />
          <p className="text-sm text-[var(--color-muted)]">Loading clinical report...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md p-8 text-center">
          <div className="mb-3 text-4xl">⚠</div>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Report Not Found</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">{error ?? "The requested report could not be loaded."}</p>
          <Button variant="secondary" className="mt-4" onClick={() => router.push("/reports")}>
            Back to Reports
          </Button>
        </Card>
      </div>
    );
  }

  const specimen = specimens[0] ?? null;
  const panelName = PANEL_NAMES[order?.panelCode ?? ""] ?? order?.panelCode ?? "—";
  const pri = priorityConfig[order?.priority ?? "routine"] ?? priorityConfig.routine;

  return (
    <div className="mx-auto max-w-4xl space-y-1 print:max-w-none print:space-y-0">
      {/* ── Clinical Report Document ─────────────────────────── */}
      <Card className="overflow-hidden print:border-none print:shadow-none">

        {/* ── Lab Header ─────────────────────────────────────── */}
        <div className="border-b-2 border-[var(--color-primary)] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-hover)] px-8 py-6 text-white print:bg-transparent print:text-black print:border-b-2 print:border-black">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SmartLab Pro Clinical Laboratory</h1>
              <p className="mt-1 text-sm opacity-90 print:opacity-100">123 Healthcare Avenue, Medical District</p>
              <p className="text-sm opacity-90 print:opacity-100">Phone: (555) 234-5678 &nbsp;|&nbsp; Fax: (555) 234-5679</p>
              <p className="text-sm opacity-90 print:opacity-100">CLIA#: 99D2167890</p>
            </div>
            <div className="text-right">
              <div className="print:hidden">
                <Badge tone={report.status === "released" ? "success" : "warning"}>
                  {report.status === "released" ? "RELEASED" : "DRAFT"}
                </Badge>
              </div>
              <p className="mt-2 hidden text-xs font-semibold uppercase print:block">
                {report.status === "released" ? "FINAL REPORT" : "DRAFT — NOT FOR CLINICAL USE"}
              </p>
              <p className="mt-1 text-xs opacity-75 print:opacity-100">
                Report Date: {formatDateTime(report.generatedAt)}
              </p>
            </div>
          </div>
        </div>

        {/* ── Patient & Specimen Info ────────────────────────── */}
        <div className="grid grid-cols-1 gap-0 border-b border-[var(--color-border)] md:grid-cols-2 md:divide-x md:divide-[var(--color-border)]">

          {/* Patient */}
          <div className="p-6">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--color-muted)]">
              Patient Information
            </h3>
            <div className="space-y-2 text-sm">
              <InfoRow label="Patient Name" value={patient?.fullName ?? "—"} bold />
              <InfoRow label="Date of Birth" value={patient?.dateOfBirth ? formatDate(patient.dateOfBirth) : "—"} />
              <InfoRow label="Medical Record #" value={patient?.medicalRecordNumber ?? "—"} />
              <InfoRow label="Gender" value="N/A" />
            </div>
          </div>

          {/* Specimen */}
          <div className="border-t border-[var(--color-border)] p-6 md:border-t-0">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--color-muted)]">
              Specimen Information
            </h3>
            <div className="space-y-2 text-sm">
              <InfoRow label="Specimen Type" value={specimen?.specimenType ?? "—"} />
              <InfoRow label="Barcode" value={specimen?.barcode ?? "—"} mono />
              <InfoRow label="Collected" value={specimen?.collectedAt ? formatDateTime(specimen.collectedAt) : "—"} />
              <InfoRow label="Received" value={specimen?.createdAt ? formatDateTime(specimen.createdAt) : "—"} />
            </div>
          </div>
        </div>

        {/* ── Order Info ─────────────────────────────────────── */}
        <div className="border-b border-[var(--color-border)] p-6">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--color-muted)]">
            Order Information
          </h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm md:grid-cols-4">
            <InfoRow label="Ordering Physician" value={order?.orderingPhysician ?? "—"} bold />
            <InfoRow label="Order Date" value={order?.createdAt ? formatDateTime(order.createdAt) : "—"} />
            <InfoRow label="Test Panel" value={panelName} />
            <div>
              <span className="text-xs text-[var(--color-muted)]">Priority</span>
              <div className="mt-0.5">
                <Badge tone={pri.tone}>{pri.label}</Badge>
              </div>
            </div>
          </div>
          {order?.notes && (
            <p className="mt-3 rounded bg-[var(--color-surface-subtle)] px-3 py-2 text-xs text-[var(--color-muted)]">
              <span className="font-semibold">Clinical Notes:</span> {order.notes}
            </p>
          )}
        </div>

        {/* ── Test Results Table ──────────────────────────────── */}
        <div className="p-6">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-[var(--color-muted)]">
            Laboratory Results
          </h3>

          {results.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface-subtle)] py-10 text-center">
              <p className="text-sm text-[var(--color-muted)]">No test results available for this report.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                      Test Name
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                      Result
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                      Units
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                      Reference Range
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                      Flag
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-subtle)]">
                  {results.map((r) => {
                    const flag = getFlag(r.value, r.referenceRange);
                    const abnormal = flag !== "";
                    const analyteName = ANALYTE_NAMES[r.analyteCode] ?? r.analyteCode;

                    return (
                      <tr
                        key={r.id}
                        className={`transition-colors ${abnormal ? "bg-rose-50/50 dark:bg-rose-950/20" : "hover:bg-[var(--color-surface-subtle)]"}`}
                      >
                        <td className="px-4 py-3 font-medium text-[var(--foreground)]">
                          {analyteName}
                          {r.critical && (
                            <span className="ml-2 inline-flex items-center rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              CRITICAL
                            </span>
                          )}
                        </td>
                        <td className={`px-4 py-3 text-right tabular-nums ${abnormal ? "font-bold text-rose-600" : "text-[var(--foreground)]"}`}>
                          {r.value}
                        </td>
                        <td className="px-4 py-3 text-[var(--color-muted)]">
                          {r.unit ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-[var(--color-muted)]">
                          {r.referenceRange ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {flag ? (
                            <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${flag === "H" ? "bg-rose-500" : "bg-blue-500"}`}>
                              {flag}
                            </span>
                          ) : (
                            <span className="text-[var(--color-muted)]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {results.some((r) => getFlag(r.value, r.referenceRange) !== "") && (
            <div className="mt-3 flex items-center gap-4 text-xs text-[var(--color-muted)]">
              <span className="flex items-center gap-1.5">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">H</span>
                Above reference range
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[9px] font-bold text-white">L</span>
                Below reference range
              </span>
            </div>
          )}
        </div>

        {/* ── Footer / Approval ───────────────────────────────── */}
        <div className="border-t-2 border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-8 py-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-muted)]">
                Results reviewed and approved by
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                Dr. Rajesh Kumar, MD — Pathologist
              </p>
              <p className="text-xs text-[var(--color-muted)]">License #: PATH-2024-7891</p>
            </div>
            <div className="text-sm md:text-right">
              <p className="text-xs text-[var(--color-muted)]">
                Report generated: {formatDateTime(report.generatedAt)}
              </p>
              <p className="text-xs text-[var(--color-muted)]">
                Template: {report.template}
              </p>
            </div>
          </div>
          <div className="mt-4 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
            <p className="text-[11px] leading-relaxed text-[var(--color-muted)]">
              <strong>Disclaimer:</strong> This report is confidential and intended solely for the use of the individual or
              entity to whom it is addressed. Laboratory results should be interpreted in conjunction with clinical findings.
              Reference ranges may vary by age, sex, and methodology. Results outside the reference range are not necessarily
              indicative of disease. Please contact the laboratory at (555) 234-5678 for any questions regarding this report.
            </p>
          </div>
        </div>
      </Card>

      {/* ── Actions Panel (hidden on print) ──────────────────── */}
      <div className="space-y-4 pt-4 print:hidden">
        <Card className="p-6">
          <h3 className="mb-4 text-sm font-bold text-[var(--foreground)]">Report Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => window.print()}>
              Print Report
            </Button>
            {report.status === "draft" && (
              <Button variant="success" onClick={release} disabled={acting}>
                Release Report
              </Button>
            )}
            <Button variant="danger" onClick={() => setConfirmDelete(true)} disabled={acting}>
              Delete Report
            </Button>
          </div>
        </Card>

        {/* Distribution Form */}
        {report.status === "released" && (
          <Card className="p-6">
            <h3 className="mb-4 text-sm font-bold text-[var(--foreground)]">Email Report to Patient</h3>
            <form className="grid gap-4 md:grid-cols-3" onSubmit={sendEmail}>
              <Field label="Patient Email" className="md:col-span-2">
                <Input
                  type="email"
                  placeholder="patient@example.com"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  required
                />
              </Field>
              <div className="flex items-end">
                <Button type="submit" variant="primary" className="w-full" disabled={sendingEmail}>
                  {sendingEmail ? "Sending…" : "Send Email"}
                </Button>
              </div>
            </form>

            {emailHistory.length > 0 && (
              <div className="mt-5">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  Email Delivery History
                </h4>
                <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted)]">Recipient</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted)]">Subject</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted)]">Status</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted)]">Sent At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border-subtle)]">
                      {emailHistory.map((em) => (
                        <tr key={em.id}>
                          <td className="px-4 py-2 text-[var(--foreground)]">{em.to}</td>
                          <td className="px-4 py-2 text-[var(--color-muted)] truncate max-w-[200px]">{em.subject}</td>
                          <td className="px-4 py-2">
                            <Badge tone={em.status === "sent" ? "success" : em.status === "failed" ? "error" : "warning"}>
                              {em.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-2 text-[var(--color-muted)]">{em.sentAt ? formatDateTime(em.sentAt) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        )}

        {report.status === "released" && (
          <Card className="p-6">
            <h3 className="mb-4 text-sm font-bold text-[var(--foreground)]">Distribute Report</h3>
            <form className="grid gap-4 md:grid-cols-3" onSubmit={distribute}>
              <Field label="Channel">
                <Select
                  value={dist.channel}
                  onChange={(e) => setDist((p) => ({ ...p, channel: e.target.value }))}
                >
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="in_app">In-App</option>
                </Select>
              </Field>
              <Field label="Recipient">
                <Input
                  placeholder="e.g. doctor@clinic.com"
                  value={dist.target}
                  onChange={(e) => setDist((p) => ({ ...p, target: e.target.value }))}
                  required
                />
              </Field>
              <div className="flex items-end">
                <Button type="submit" variant="outline" className="w-full" disabled={acting}>
                  Send Distribution
                </Button>
              </div>
            </form>

            {report.distributions.length > 0 && (
              <div className="mt-5">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  Distribution History
                </h4>
                <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted)]">Channel</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted)]">Recipient</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted)]">Delivered At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border-subtle)]">
                      {report.distributions.map((d) => (
                        <tr key={d.id}>
                          <td className="px-4 py-2">
                            <Badge tone="info">{d.channel}</Badge>
                          </td>
                          <td className="px-4 py-2 text-[var(--foreground)]">{d.target}</td>
                          <td className="px-4 py-2 text-[var(--color-muted)]">{formatDateTime(d.deliveredAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>

      <Modal
        open={confirmDelete}
        title="Delete Report"
        description="This will permanently delete the clinical report. This action cannot be undone."
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
        confirmLabel="Delete Report"
      />
    </div>
  );
}

function InfoRow({
  label,
  value,
  bold,
  mono,
}: {
  label: string;
  value: string;
  bold?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="shrink-0 text-xs text-[var(--color-muted)]">{label}</span>
      <span
        className={`text-right text-[var(--foreground)] ${bold ? "font-semibold" : ""} ${mono ? "font-mono text-xs" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}
