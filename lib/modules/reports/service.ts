import { ApiError } from "@/lib/core/api/errors";
import { sendNotification } from "@/lib/modules/notifications/service";
import { findOrderById } from "@/lib/modules/orders/service";
import { findPatientById } from "@/lib/modules/patients/service";
import { listResults } from "@/lib/modules/results/service";
import { findReportTemplateById, renderReportTemplate } from "@/lib/modules/reports/templates";

export type ReportStatus = "draft" | "released";

export type ReportDistribution = {
  id: string;
  reportId: string;
  channel: "email" | "sms" | "in_app";
  target: string;
  deliveredAt: string;
};

export type ReportRecord = {
  id: string;
  orderId: string;
  patientId: string;
  generatedAt: string;
  status: ReportStatus;
  template: string;
  summary: string;
  distributions: ReportDistribution[];
};

const now = new Date().toISOString();
const reports: ReportRecord[] = [
  {
    id: "50000000-0000-0000-0000-000000000001",
    orderId: "20000000-0000-0000-0000-000000000001",
    patientId: "10000000-0000-0000-0000-000000000001",
    generatedAt: now,
    status: "released",
    template: "standard",
    summary: "Seeded report for order 1",
    distributions: [],
  },
  {
    id: "50000000-0000-0000-0000-000000000002",
    orderId: "20000000-0000-0000-0000-000000000002",
    patientId: "10000000-0000-0000-0000-000000000002",
    generatedAt: now,
    status: "draft",
    template: "detailed",
    summary: "Seeded report for order 2",
    distributions: [],
  },
  {
    id: "50000000-0000-0000-0000-000000000003",
    orderId: "20000000-0000-0000-0000-000000000003",
    patientId: "10000000-0000-0000-0000-000000000003",
    generatedAt: now,
    status: "released",
    template: "detailed",
    summary: "Liver Function Test results within normal limits",
    distributions: [],
  },
  {
    id: "50000000-0000-0000-0000-000000000004",
    orderId: "20000000-0000-0000-0000-000000000005",
    patientId: "10000000-0000-0000-0000-000000000005",
    generatedAt: now,
    status: "draft",
    template: "standard",
    summary: "CRP elevated - inflammatory marker above reference",
    distributions: [],
  },
];

export function listReports(filters?: { orderId?: string; patientId?: string; status?: ReportStatus }): ReportRecord[] {
  return reports.filter((report) => {
    if (filters?.orderId && report.orderId !== filters.orderId) {
      return false;
    }

    if (filters?.patientId && report.patientId !== filters.patientId) {
      return false;
    }

    if (filters?.status && report.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function findReportById(id: string): ReportRecord | null {
  return reports.find((report) => report.id === id) ?? null;
}

export function generateReport(input: { orderId: string; template?: string }): ReportRecord {
  const order = findOrderById(input.orderId);

  if (!order) {
    throw new ApiError(404, "NOT_FOUND", "Order not found for report generation");
  }

  const patient = findPatientById(order.patientId);
  if (!patient) {
    throw new ApiError(404, "NOT_FOUND", "Patient not found for report generation");
  }

  const orderResults = listResults({ orderId: input.orderId });
  if (orderResults.length === 0) {
    throw new ApiError(400, "VALIDATION_ERROR", "Cannot generate report without at least one result");
  }

  const templateId = input.template ?? "standard";
  const template = findReportTemplateById(templateId);
  if (!template || !template.active) {
    throw new ApiError(400, "VALIDATION_ERROR", "Unknown or inactive report template");
  }

  const summary = renderReportTemplate(templateId, {
    patientLine: `Patient: ${patient.fullName} (${patient.medicalRecordNumber})`,
    orderLine: `Order: ${order.id} | Panel: ${order.panelCode} | Priority: ${order.priority}`,
    generatedAt: new Date().toISOString(),
    resultLines: orderResults.map((result) => {
      const unitPart = result.unit ? ` ${result.unit}` : "";
      const refPart = result.referenceRange ? ` (Ref: ${result.referenceRange})` : "";
      const criticalPart = result.critical ? " [CRITICAL]" : "";
      return `- ${result.analyteCode}: ${result.value}${unitPart}${refPart}${criticalPart}`;
    }),
  });

  const report: ReportRecord = {
    id: crypto.randomUUID(),
    orderId: order.id,
    patientId: patient.id,
    generatedAt: new Date().toISOString(),
    status: "draft",
    template: templateId,
    summary,
    distributions: [],
  };

  reports.push(report);
  return report;
}

export function updateReport(
  reportId: string,
  input: Partial<{ template: string; summary: string; status: ReportStatus }>,
): ReportRecord {
  const report = findReportById(reportId);

  if (!report) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }

  if (input.template) {
    const template = findReportTemplateById(input.template);
    if (!template || !template.active) {
      throw new ApiError(400, "VALIDATION_ERROR", "Unknown or inactive report template");
    }
  }

  report.template = input.template ?? report.template;
  report.summary = input.summary ?? report.summary;
  report.status = input.status ?? report.status;
  return report;
}

export function deleteReport(reportId: string): { deleted: true; id: string } {
  const index = reports.findIndex((item) => item.id === reportId);

  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }

  reports.splice(index, 1);
  return { deleted: true, id: reportId };
}

export function releaseReport(reportId: string): ReportRecord {
  const report = reports.find((item) => item.id === reportId);

  if (!report) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }

  const resultRows = listResults({ orderId: report.orderId });
  if (resultRows.some((result) => result.status !== "approved")) {
    throw new ApiError(400, "VALIDATION_ERROR", "All results must be approved before report release");
  }

  report.status = "released";
  return report;
}

export function distributeReport(input: {
  reportId: string;
  channel: "email" | "sms" | "in_app";
  target: string;
}): ReportDistribution {
  const report = reports.find((item) => item.id === input.reportId);

  if (!report) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }

  if (report.status !== "released") {
    throw new ApiError(400, "VALIDATION_ERROR", "Report must be released before distribution");
  }

  const notification = sendNotification({
    channel: input.channel,
    target: input.target,
    message: `Report ${report.id} is available`,
    relatedEntityType: "report",
    relatedEntityId: report.id,
  });

  const distribution: ReportDistribution = {
    id: crypto.randomUUID(),
    reportId: report.id,
    channel: input.channel,
    target: input.target,
    deliveredAt: notification.deliveredAt ?? new Date().toISOString(),
  };

  report.distributions.push(distribution);
  return distribution;
}