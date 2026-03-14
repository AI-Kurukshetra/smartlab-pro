import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import {
  deleteReportTemplate,
  findReportTemplateById,
  updateReportTemplate,
} from "@/lib/modules/reports/templates";

function getTemplateId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Template id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  {
    permission: "reports:read",
    auditAction: "reports.templates.read",
    auditEntityType: "report_template",
  },
  async ({ request }) => {
    const id = getTemplateId(request.nextUrl.pathname);
    const template = findReportTemplateById(id);
    if (!template) {
      throw new ApiError(404, "NOT_FOUND", "Report template not found");
    }

    return ok(template);
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "reports:write",
    requireMfa: true,
    auditAction: "reports.templates.update",
    auditEntityType: "report_template",
  },
  async ({ request }) => {
    const id = getTemplateId(request.nextUrl.pathname);
    const body = (await request.json()) as Partial<{ name: string; content: string; active: boolean }>;
    return ok(updateReportTemplate(id, body));
  },
);

export const DELETE = withProtectedRoute(
  {
    permission: "reports:write",
    requireMfa: true,
    auditAction: "reports.templates.delete",
    auditEntityType: "report_template",
  },
  async ({ request }) => {
    const id = getTemplateId(request.nextUrl.pathname);
    return ok(deleteReportTemplate(id));
  },
);