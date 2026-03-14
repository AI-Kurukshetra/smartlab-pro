import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { listInterfaceMessages } from "@/lib/modules/integration/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "integration.interfaces.dead_letter.list",
    auditEntityType: "interface_message",
  },
  async () => {
    return ok(listInterfaceMessages({ status: "dead_letter" }));
  },
);
