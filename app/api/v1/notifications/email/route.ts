import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listEmails, sendReportEmail } from "@/lib/modules/notifications/email-service";
import { findReportById } from "@/lib/modules/reports/service";
import { findPatientById } from "@/lib/modules/patients/service";
import { findOrderById } from "@/lib/modules/orders/service";

export const GET = withProtectedRoute(
  {
    permission: "notifications:read",
    auditAction: "notifications.email.list",
    auditEntityType: "email",
  },
  async ({ request }) => {
    const patientId = request.nextUrl.searchParams.get("patientId") ?? undefined;
    const reportId = request.nextUrl.searchParams.get("reportId") ?? undefined;

    return ok(listEmails({ patientId, reportId }));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "notifications:write",
    requireMfa: true,
    auditAction: "notifications.email.send",
    auditEntityType: "email",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      reportId: string;
      recipientEmail: string;
    }>;

    if (!body.reportId || !body.recipientEmail) {
      throw new ApiError(400, "VALIDATION_ERROR", "reportId and recipientEmail are required");
    }

    const report = findReportById(body.reportId);
    if (!report) {
      throw new ApiError(404, "NOT_FOUND", "Report not found");
    }

    if (report.status !== "released") {
      throw new ApiError(400, "VALIDATION_ERROR", "Report must be released before emailing");
    }

    const patient = findPatientById(report.patientId);
    if (!patient) {
      throw new ApiError(404, "NOT_FOUND", "Patient not found for this report");
    }

    const order = findOrderById(report.orderId);

    const email = sendReportEmail({
      to: body.recipientEmail,
      patientName: patient.fullName,
      reportId: report.id,
      patientId: patient.id,
      labName: order ? "SmartLab Pro Clinical Laboratory" : undefined,
    });

    return ok(email, { status: 201 });
  },
);
