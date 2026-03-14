import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import {
  deleteInventoryItem,
  findInventoryItemById,
  updateInventoryItem,
} from "@/lib/modules/inventory/service";

function getId(pathname: string): string {
  const segments = pathname.split("/");
  const idxItems = segments.indexOf("items");
  const id = idxItems !== -1 ? segments[idxItems + 1] : undefined;
  if (!id || id === "stock") {
    throw new ApiError(400, "VALIDATION_ERROR", "Inventory item id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  {
    permission: "inventory:read",
    auditAction: "inventory.items.read",
    auditEntityType: "inventory_item",
  },
  async ({ request }) => {
    const item = findInventoryItemById(getId(request.nextUrl.pathname));
    if (!item) {
      throw new ApiError(404, "NOT_FOUND", "Inventory item not found");
    }

    return ok(item);
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "inventory:write",
    requireMfa: true,
    auditAction: "inventory.items.update",
    auditEntityType: "inventory_item",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      name: string;
      category: "reagent" | "consumable" | "supply";
      locationId: string;
      reorderLevel: number;
      lotNumber: string;
      expiresOn: string;
      vendor: string;
    }>;

    return ok(updateInventoryItem(getId(request.nextUrl.pathname), body));
  },
);

export const DELETE = withProtectedRoute(
  {
    permission: "inventory:write",
    requireMfa: true,
    auditAction: "inventory.items.delete",
    auditEntityType: "inventory_item",
  },
  async ({ request }) => {
    deleteInventoryItem(getId(request.nextUrl.pathname));
    return ok({ deleted: true });
  },
);
