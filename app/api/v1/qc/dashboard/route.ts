import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getQcDashboard } from "@/lib/modules/qc/service";
import { listResults } from "@/lib/modules/results/service";

export const GET = withProtectedRoute(
  {
    permission: "qc:read",
    auditAction: "qc.dashboard.view",
    auditEntityType: "quality_control",
  },
  async () => {
    return ok(getQcDashboard(listResults()));
  },
);
