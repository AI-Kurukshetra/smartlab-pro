import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { createCriticalAlert, escalateOpenAlerts, listAlerts } from "@/lib/modules/alerts/service";
import { ApiError } from "@/lib/core/api/errors";

export const GET = withProtectedRoute(
  {
    permission: "alerts:read",
    auditAction: "alerts.list",
    auditEntityType: "alert",
  },
  async ({ request }) => {
    const status = (request.nextUrl.searchParams.get("status") as "open" | "acknowledged" | null) ?? undefined;
    const severity =
      (request.nextUrl.searchParams.get("severity") as "critical" | "high" | "medium" | null) ?? undefined;

    const escalated = escalateOpenAlerts();

    return ok({ alerts: listAlerts({ status, severity }), escalatedOpenAlerts: escalated.length });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "alerts:write",
    requireMfa: true,
    auditAction: "alerts.create",
    auditEntityType: "alert",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      resultId: string;
      patientId: string;
      message: string;
      severity: "critical" | "high" | "medium";
    }>;

    if (!body.resultId || !body.patientId || !body.message) {
      throw new ApiError(400, "VALIDATION_ERROR", "resultId, patientId, and message are required");
    }

    return ok(
      createCriticalAlert({
        resultId: body.resultId,
        patientId: body.patientId,
        message: body.message,
        ...(body.severity ? { severity: body.severity } : {}),
      }),
      { status: 201 },
    );
  },
);
