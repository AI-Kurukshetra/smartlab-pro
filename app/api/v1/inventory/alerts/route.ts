import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getInventoryAlerts } from "@/lib/modules/inventory/service";

export const GET = withProtectedRoute(
  {
    permission: "inventory:read",
    auditAction: "inventory.alerts.list",
    auditEntityType: "inventory_alert",
  },
  async () => {
    return ok(getInventoryAlerts());
  },
);
