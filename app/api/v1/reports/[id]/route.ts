import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteReport, findReportById, ReportStatus, updateReport } from "@/lib/modules/reports/service";

function getId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Report id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  { permission: "reports:read", auditAction: "reports.read", auditEntityType: "report" },
  async ({ request }) => {
    const report = findReportById(getId(request.nextUrl.pathname));
    if (!report) {
      throw new ApiError(404, "NOT_FOUND", "Report not found");
    }

    return ok(report);
  },
);

export const PATCH = withProtectedRoute(
  { permission: "reports:write", requireMfa: true, auditAction: "reports.update", auditEntityType: "report" },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ template: string; summary: string; status: ReportStatus }>;
    return ok(updateReport(getId(request.nextUrl.pathname), body));
  },
);

export const DELETE = withProtectedRoute(
  { permission: "reports:write", requireMfa: true, auditAction: "reports.delete", auditEntityType: "report" },
  async ({ request }) => ok(deleteReport(getId(request.nextUrl.pathname))),
);