import { ApiError } from "@/lib/core/api/errors";

export type InstrumentStatus = "active" | "maintenance" | "inactive";

export type InstrumentRecord = {
  id: string;
  code: string;
  name: string;
  department: string;
  model: string;
  vendor: string;
  status: InstrumentStatus;
  bidirectional: boolean;
  lastSeenAt?: string;
  createdAt: string;
  updatedAt: string;
};

const seedNow = new Date().toISOString();
const instruments: InstrumentRecord[] = [
  {
    id: "INST-001",
    code: "CHEM-A1",
    name: "Beckman AU5800",
    department: "Clinical Chemistry",
    model: "AU5800",
    vendor: "Beckman Coulter",
    status: "active",
    bidirectional: true,
    lastSeenAt: seedNow,
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "INST-002",
    code: "HEMA-H1",
    name: "Sysmex XN-1000",
    department: "Hematology",
    model: "XN-1000",
    vendor: "Sysmex",
    status: "active",
    bidirectional: true,
    lastSeenAt: seedNow,
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "INST-003",
    code: "IMMU-I1",
    name: "Abbott Architect i2000SR",
    department: "Immunology",
    model: "i2000SR",
    vendor: "Abbott",
    status: "maintenance",
    bidirectional: true,
    lastSeenAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    createdAt: seedNow,
    updatedAt: seedNow,
  },
];

export function listInstruments(filters?: { status?: InstrumentStatus; department?: string }): InstrumentRecord[] {
  return instruments.filter((instrument) => {
    if (filters?.status && instrument.status !== filters.status) {
      return false;
    }

    if (filters?.department && instrument.department.toLowerCase() !== filters.department.toLowerCase()) {
      return false;
    }

    return true;
  });
}

export function findInstrumentById(id: string): InstrumentRecord | null {
  return instruments.find((instrument) => instrument.id === id) ?? null;
}

export function createInstrument(input: {
  code: string;
  name: string;
  department: string;
  model: string;
  vendor: string;
  status?: InstrumentStatus;
  bidirectional?: boolean;
}): InstrumentRecord {
  const duplicate = instruments.find((instrument) => instrument.code.toLowerCase() === input.code.toLowerCase());
  if (duplicate) {
    throw new ApiError(409, "CONFLICT", "Instrument with this code already exists");
  }

  const now = new Date().toISOString();
  const record: InstrumentRecord = {
    id: crypto.randomUUID(),
    code: input.code,
    name: input.name,
    department: input.department,
    model: input.model,
    vendor: input.vendor,
    status: input.status ?? "active",
    bidirectional: input.bidirectional ?? true,
    createdAt: now,
    updatedAt: now,
  };

  instruments.push(record);
  return record;
}

export function deleteInstrument(id: string): void {
  const idx = instruments.findIndex((instrument) => instrument.id === id);
  if (idx === -1) {
    throw new ApiError(404, "NOT_FOUND", "Instrument not found");
  }

  instruments.splice(idx, 1);
}

export function updateInstrument(
  id: string,
  input: Partial<{
    name: string;
    department: string;
    model: string;
    vendor: string;
    status: InstrumentStatus;
    bidirectional: boolean;
    lastSeenAt: string;
  }>,
): InstrumentRecord {
  const record = findInstrumentById(id);
  if (!record) {
    throw new ApiError(404, "NOT_FOUND", "Instrument not found");
  }

  record.name = input.name ?? record.name;
  record.department = input.department ?? record.department;
  record.model = input.model ?? record.model;
  record.vendor = input.vendor ?? record.vendor;
  record.status = input.status ?? record.status;
  record.bidirectional = input.bidirectional ?? record.bidirectional;
  record.lastSeenAt = input.lastSeenAt ?? record.lastSeenAt;
  record.updatedAt = new Date().toISOString();

  return record;
}
