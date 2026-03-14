import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { distributeReport, generateReport, listReports } from "@/lib/modules/reports/service";

export const GET = withProtectedRoute(
  {
    permission: "reports:read",
    auditAction: "reports.list",
    auditEntityType: "report",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const orderId = request.nextUrl.searchParams.get("orderId") ?? undefined;
    const patientId = request.nextUrl.searchParams.get("patientId") ?? undefined;
    const status = (request.nextUrl.searchParams.get("status") as "draft" | "released" | null) ?? undefined;
    const all = listReports({ orderId, patientId, status });
    const data = all.slice((page - 1) * pageSize, page * pageSize);

    return ok(data, { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "reports:write",
    requireMfa: true,
    auditAction: "reports.generate",
    auditEntityType: "report",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ orderId: string; template: string }>;
    if (!body.orderId) {
      throw new ApiError(400, "VALIDATION_ERROR", "orderId is required");
    }

    const report = generateReport({ orderId: body.orderId, template: body.template });
    return ok(report, { status: 201 });
  },
);

export const PUT = withProtectedRoute(
  {
    permission: "reports:write",
    requireMfa: true,
    auditAction: "reports.distribute",
    auditEntityType: "report",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      reportId: string;
      channel: "email" | "sms" | "in_app";
      target: string;
    }>;

    if (!body.reportId || !body.channel || !body.target) {
      throw new ApiError(400, "VALIDATION_ERROR", "reportId, channel, and target are required");
    }

    return ok(distributeReport({ reportId: body.reportId, channel: body.channel, target: body.target }));
  },
);