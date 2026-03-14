import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { releaseReport } from "@/lib/modules/reports/service";

export const PATCH = withProtectedRoute(
  {
    permission: "reports:write",
    requireMfa: true,
    auditAction: "reports.release",
    auditEntityType: "report",
  },
  async ({ request }) => {
    const reportId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!reportId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Report id is required");
    }

    return ok(releaseReport(reportId));
  },
);
