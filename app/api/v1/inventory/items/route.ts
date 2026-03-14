import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { createInventoryItem, listInventoryItems } from "@/lib/modules/inventory/service";

export const GET = withProtectedRoute(
  {
    permission: "inventory:read",
    auditAction: "inventory.items.list",
    auditEntityType: "inventory_item",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const locationId = request.nextUrl.searchParams.get("locationId") ?? undefined;
    const category =
      (request.nextUrl.searchParams.get("category") as "reagent" | "consumable" | "supply" | null) ?? undefined;
    const lowStockOnly = request.nextUrl.searchParams.get("lowStockOnly") === "true";
    const expiringWithinDaysRaw = request.nextUrl.searchParams.get("expiringWithinDays");
    const expiringWithinDays = expiringWithinDaysRaw ? Number.parseInt(expiringWithinDaysRaw, 10) : undefined;

    const all = listInventoryItems({
      locationId,
      category,
      lowStockOnly,
      ...(expiringWithinDays !== undefined ? { expiringWithinDays } : {}),
    });

    const start = (page - 1) * pageSize;
    const data = all.slice(start, start + pageSize);
    return ok(data, { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "inventory:write",
    requireMfa: true,
    auditAction: "inventory.items.create",
    auditEntityType: "inventory_item",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      sku: string;
      name: string;
      category: "reagent" | "consumable" | "supply";
      locationId: string;
      quantityOnHand: number;
      reorderLevel: number;
      lotNumber: string;
      expiresOn: string;
      vendor: string;
    }>;

    if (
      !body.sku ||
      !body.name ||
      !body.category ||
      !body.locationId ||
      body.quantityOnHand === undefined ||
      body.reorderLevel === undefined
    ) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "sku, name, category, locationId, quantityOnHand, and reorderLevel are required",
      );
    }

    return ok(
      createInventoryItem({
        sku: body.sku,
        name: body.name,
        category: body.category,
        locationId: body.locationId,
        quantityOnHand: body.quantityOnHand,
        reorderLevel: body.reorderLevel,
        ...(body.lotNumber ? { lotNumber: body.lotNumber } : {}),
        ...(body.expiresOn ? { expiresOn: body.expiresOn } : {}),
        ...(body.vendor ? { vendor: body.vendor } : {}),
      }),
      { status: 201 },
    );
  },
);
