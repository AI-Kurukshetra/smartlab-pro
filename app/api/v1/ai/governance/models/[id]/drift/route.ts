import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { generateDriftReport, listDriftReports } from "@/lib/modules/ai/service";

export const GET = withProtectedRoute(
  {
    permission: "governance:read",
    auditAction: "ai.governance.models.drift",
    auditEntityType: "ai_drift_report",
  },
  async ({ request }) => {
    const modelId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    const refresh = request.nextUrl.searchParams.get("refresh") === "true";

    if (refresh && modelId) {
      return ok(generateDriftReport(modelId));
    }

    return ok(listDriftReports(modelId));
  },
);
