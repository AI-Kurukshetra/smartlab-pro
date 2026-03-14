import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createReportTemplate, listReportTemplates } from "@/lib/modules/reports/templates";

export const GET = withProtectedRoute(
  {
    permission: "reports:read",
    auditAction: "reports.templates.list",
    auditEntityType: "report_template",
  },
  async ({ request }) => {
    const activeOnly = request.nextUrl.searchParams.get("activeOnly") === "true";
    return ok(listReportTemplates(activeOnly));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "reports:write",
    requireMfa: true,
    auditAction: "reports.templates.create",
    auditEntityType: "report_template",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ name: string; content: string; active: boolean }>;

    if (!body.name || !body.content) {
      throw new ApiError(400, "VALIDATION_ERROR", "name and content are required");
    }

    return ok(
      createReportTemplate({
        name: body.name,
        content: body.content,
        ...(body.active !== undefined ? { active: body.active } : {}),
      }),
      { status: 201 },
    );
  },
);