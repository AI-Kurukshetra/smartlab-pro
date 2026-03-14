import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getConformanceChecklist } from "@/lib/modules/integration/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "integration.conformance.checklist",
    auditEntityType: "integration_checklist",
  },
  async () => {
    return ok(getConformanceChecklist());
  },
);
