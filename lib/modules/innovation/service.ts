import { ApiError } from "@/lib/core/api/errors";

type GenericStatus = "draft" | "active" | "completed" | "failed";

export type InnovationRecord = {
  id: string;
  name: string;
  kind: string;
  status: GenericStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

const stores: Record<string, InnovationRecord[]> = {};

function getStore(kind: string): InnovationRecord[] {
  if (!stores[kind]) {
    const now = new Date().toISOString();
    stores[kind] = [
      {
        id: crypto.randomUUID(),
        name: `${kind} seed record`,
        kind,
        status: "active",
        notes: "Seeded baseline",
        createdAt: now,
        updatedAt: now,
      },
    ];
  }

  return stores[kind];
}

export function listInnovation(kind: string): InnovationRecord[] {
  return [...getStore(kind)];
}

export function findInnovationById(kind: string, id: string): InnovationRecord | null {
  return getStore(kind).find((row) => row.id === id) ?? null;
}

export function createInnovation(kind: string, input: { name: string; status?: GenericStatus; notes?: string }): InnovationRecord {
  const now = new Date().toISOString();
  const row: InnovationRecord = {
    id: crypto.randomUUID(),
    name: input.name,
    kind,
    status: input.status ?? "draft",
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  };

  getStore(kind).push(row);
  return row;
}

export function updateInnovation(kind: string, id: string, input: Partial<{ name: string; status: GenericStatus; notes: string }>): InnovationRecord {
  const row = findInnovationById(kind, id);
  if (!row) {
    throw new ApiError(404, "NOT_FOUND", `${kind} record not found`);
  }

  row.name = input.name ?? row.name;
  row.status = input.status ?? row.status;
  row.notes = input.notes ?? row.notes;
  row.updatedAt = new Date().toISOString();
  return row;
}

export function deleteInnovation(kind: string, id: string) {
  const store = getStore(kind);
  const index = store.findIndex((row) => row.id === id);
  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", `${kind} record not found`);
  }

  store.splice(index, 1);
  return { deleted: true, id };
}
