import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getInterfaceDashboard } from "@/lib/modules/integration/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "integration.interfaces.monitor",
    auditEntityType: "interface_message",
  },
  async () => {
    return ok(getInterfaceDashboard());
  },
);
