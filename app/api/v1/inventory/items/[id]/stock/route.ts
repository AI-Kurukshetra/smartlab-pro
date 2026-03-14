import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { adjustInventoryStock } from "@/lib/modules/inventory/service";

export const PATCH = withProtectedRoute(
  {
    permission: "inventory:write",
    requireMfa: true,
    auditAction: "inventory.items.adjust_stock",
    auditEntityType: "inventory_item",
  },
  async ({ request }) => {
    const itemId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!itemId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Inventory item id is required");
    }

    const body = (await request.json()) as Partial<{
      delta: number;
      reason: "receipt" | "consumption" | "correction";
    }>;

    if (body.delta === undefined || !body.reason) {
      throw new ApiError(400, "VALIDATION_ERROR", "delta and reason are required");
    }

    return ok(adjustInventoryStock({ itemId, delta: body.delta, reason: body.reason }));
  },
);
