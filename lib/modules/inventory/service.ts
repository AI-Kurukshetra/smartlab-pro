import { ApiError } from "@/lib/core/api/errors";

export type InventoryCategory = "reagent" | "consumable" | "supply";

export type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  category: InventoryCategory;
  locationId: string;
  quantityOnHand: number;
  reorderLevel: number;
  lotNumber?: string;
  expiresOn?: string;
  vendor?: string;
  createdAt: string;
  updatedAt: string;
};

const seedNow = new Date().toISOString();
const inventoryItems: InventoryItem[] = [
  {
    id: "INV-001",
    sku: "RGT-GLU-100",
    name: "Glucose Reagent Kit",
    category: "reagent",
    locationId: "HQ",
    quantityOnHand: 45,
    reorderLevel: 20,
    expiresOn: "2026-09-15",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "INV-002",
    sku: "RGT-CBC-50",
    name: "CBC Reagent Pack",
    category: "reagent",
    locationId: "HQ",
    quantityOnHand: 8,
    reorderLevel: 15,
    expiresOn: "2026-06-30",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "INV-003",
    sku: "CON-TUBE-LAV",
    name: "EDTA Lavender Tubes (100)",
    category: "consumable",
    locationId: "HQ",
    quantityOnHand: 250,
    reorderLevel: 50,
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "INV-004",
    sku: "CON-TUBE-GOLD",
    name: "SST Gold Tubes (100)",
    category: "consumable",
    locationId: "HQ",
    quantityOnHand: 180,
    reorderLevel: 50,
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "INV-005",
    sku: "SUP-GLOVES-M",
    name: "Nitrile Gloves Medium (box)",
    category: "supply",
    locationId: "HQ",
    quantityOnHand: 12,
    reorderLevel: 10,
    createdAt: seedNow,
    updatedAt: seedNow,
  },
];

function validateQuantity(value: number, field: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new ApiError(400, "VALIDATION_ERROR", `${field} must be a non-negative number`);
  }
}

export function listInventoryItems(filters?: {
  locationId?: string;
  category?: InventoryCategory;
  lowStockOnly?: boolean;
  expiringWithinDays?: number;
}): InventoryItem[] {
  const now = Date.now();
  const expiringCutoff =
    filters?.expiringWithinDays !== undefined
      ? now + filters.expiringWithinDays * 24 * 60 * 60 * 1000
      : undefined;

  return inventoryItems.filter((item) => {
    if (filters?.locationId && item.locationId !== filters.locationId) {
      return false;
    }

    if (filters?.category && item.category !== filters.category) {
      return false;
    }

    if (filters?.lowStockOnly && item.quantityOnHand > item.reorderLevel) {
      return false;
    }

    if (expiringCutoff !== undefined) {
      if (!item.expiresOn) {
        return false;
      }

      const expiry = new Date(item.expiresOn).getTime();
      if (!Number.isFinite(expiry) || expiry > expiringCutoff) {
        return false;
      }
    }

    return true;
  });
}

export function createInventoryItem(input: {
  sku: string;
  name: string;
  category: InventoryCategory;
  locationId: string;
  quantityOnHand: number;
  reorderLevel: number;
  lotNumber?: string;
  expiresOn?: string;
  vendor?: string;
}): InventoryItem {
  const duplicate = inventoryItems.find(
    (item) => item.sku.toLowerCase() === input.sku.toLowerCase() && item.locationId === input.locationId,
  );

  if (duplicate) {
    throw new ApiError(409, "CONFLICT", "Inventory item with this SKU already exists at this location");
  }

  validateQuantity(input.quantityOnHand, "quantityOnHand");
  validateQuantity(input.reorderLevel, "reorderLevel");

  const now = new Date().toISOString();
  const item: InventoryItem = {
    id: crypto.randomUUID(),
    sku: input.sku,
    name: input.name,
    category: input.category,
    locationId: input.locationId,
    quantityOnHand: input.quantityOnHand,
    reorderLevel: input.reorderLevel,
    ...(input.lotNumber ? { lotNumber: input.lotNumber } : {}),
    ...(input.expiresOn ? { expiresOn: input.expiresOn } : {}),
    ...(input.vendor ? { vendor: input.vendor } : {}),
    createdAt: now,
    updatedAt: now,
  };

  inventoryItems.push(item);
  return item;
}

export function findInventoryItemById(id: string): InventoryItem | null {
  return inventoryItems.find((item) => item.id === id) ?? null;
}

export function updateInventoryItem(
  id: string,
  input: Partial<{
    name: string;
    category: InventoryCategory;
    locationId: string;
    reorderLevel: number;
    lotNumber: string;
    expiresOn: string;
    vendor: string;
  }>,
): InventoryItem {
  const item = findInventoryItemById(id);
  if (!item) {
    throw new ApiError(404, "NOT_FOUND", "Inventory item not found");
  }

  item.name = input.name ?? item.name;
  item.category = input.category ?? item.category;
  item.locationId = input.locationId ?? item.locationId;
  item.reorderLevel = input.reorderLevel ?? item.reorderLevel;
  item.lotNumber = input.lotNumber ?? item.lotNumber;
  item.expiresOn = input.expiresOn ?? item.expiresOn;
  item.vendor = input.vendor ?? item.vendor;
  item.updatedAt = new Date().toISOString();

  return item;
}

export function deleteInventoryItem(id: string): void {
  const idx = inventoryItems.findIndex((item) => item.id === id);
  if (idx === -1) {
    throw new ApiError(404, "NOT_FOUND", "Inventory item not found");
  }

  inventoryItems.splice(idx, 1);
}

export function adjustInventoryStock(input: {
  itemId: string;
  delta: number;
  reason: "receipt" | "consumption" | "correction";
}): InventoryItem {
  const item = inventoryItems.find((entry) => entry.id === input.itemId);
  if (!item) {
    throw new ApiError(404, "NOT_FOUND", "Inventory item not found");
  }

  if (!Number.isFinite(input.delta) || input.delta === 0) {
    throw new ApiError(400, "VALIDATION_ERROR", "delta must be a non-zero number");
  }

  const next = item.quantityOnHand + input.delta;
  if (next < 0) {
    throw new ApiError(400, "VALIDATION_ERROR", "Stock adjustment would result in negative quantity");
  }

  item.quantityOnHand = next;
  item.updatedAt = new Date().toISOString();
  return item;
}

export function getInventoryAlerts(): {
  generatedAt: string;
  lowStock: InventoryItem[];
  expiringSoon: InventoryItem[];
} {
  const now = Date.now();
  const sevenDaysFromNow = now + 7 * 24 * 60 * 60 * 1000;

  const lowStock = inventoryItems.filter((item) => item.quantityOnHand <= item.reorderLevel);
  const expiringSoon = inventoryItems.filter((item) => {
    if (!item.expiresOn) {
      return false;
    }

    const expiry = new Date(item.expiresOn).getTime();
    return Number.isFinite(expiry) && expiry <= sevenDaysFromNow;
  });

  return {
    generatedAt: new Date().toISOString(),
    lowStock,
    expiringSoon,
  };
}
