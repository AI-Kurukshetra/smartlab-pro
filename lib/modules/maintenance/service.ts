import { ApiError } from "@/lib/core/api/errors";

export type MaintenanceRecord = {
  id: string;
  equipmentId: string;
  equipmentName: string;
  frequencyDays: number;
  lastServiceAt?: string;
  nextDueAt: string;
  status: "scheduled" | "completed" | "overdue";
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

type UpsertMaintenanceInput = {
  equipmentId: string;
  equipmentName: string;
  frequencyDays: number;
  lastServiceAt?: string;
  nextDueAt: string;
  status?: "scheduled" | "completed" | "overdue";
  notes?: string;
};

const now = new Date().toISOString();
const maintenanceRecords: MaintenanceRecord[] = [
  {
    id: "82000000-0000-0000-0000-000000000001",
    equipmentId: "EQ-001",
    equipmentName: "Chemistry Analyzer A",
    frequencyDays: 30,
    lastServiceAt: now,
    nextDueAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
    status: "scheduled",
    notes: "Monthly preventive maintenance",
    createdAt: now,
    updatedAt: now,
  },
];

export function listMaintenance() {
  return [...maintenanceRecords];
}

export function findMaintenanceById(id: string) {
  return maintenanceRecords.find((row) => row.id === id) ?? null;
}

export function createMaintenance(input: UpsertMaintenanceInput): MaintenanceRecord {
  const row: MaintenanceRecord = {
    id: crypto.randomUUID(),
    equipmentId: input.equipmentId,
    equipmentName: input.equipmentName,
    frequencyDays: input.frequencyDays,
    lastServiceAt: input.lastServiceAt,
    nextDueAt: input.nextDueAt,
    status: input.status ?? "scheduled",
    notes: input.notes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  maintenanceRecords.push(row);
  return row;
}

export function updateMaintenance(id: string, input: Partial<UpsertMaintenanceInput>): MaintenanceRecord {
  const row = findMaintenanceById(id);
  if (!row) {
    throw new ApiError(404, "NOT_FOUND", "Maintenance record not found");
  }

  row.equipmentId = input.equipmentId ?? row.equipmentId;
  row.equipmentName = input.equipmentName ?? row.equipmentName;
  row.frequencyDays = input.frequencyDays ?? row.frequencyDays;
  row.lastServiceAt = input.lastServiceAt ?? row.lastServiceAt;
  row.nextDueAt = input.nextDueAt ?? row.nextDueAt;
  row.status = input.status ?? row.status;
  row.notes = input.notes ?? row.notes;
  row.updatedAt = new Date().toISOString();
  return row;
}

export function deleteMaintenance(id: string) {
  const index = maintenanceRecords.findIndex((row) => row.id === id);
  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Maintenance record not found");
  }

  maintenanceRecords.splice(index, 1);
  return { deleted: true, id };
}
