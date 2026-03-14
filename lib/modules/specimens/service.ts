import { ApiError } from "@/lib/core/api/errors";

export type SpecimenStatus = "registered" | "received" | "in_process" | "completed";

export type ChainOfCustodyEvent = {
  id: string;
  specimenId: string;
  status: SpecimenStatus;
  notedByUserId: string;
  notedAt: string;
  note?: string;
};

export type SpecimenRecord = {
  id: string;
  patientId: string;
  orderId: string;
  barcode: string;
  specimenType: string;
  collectedAt: string;
  status: SpecimenStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateSpecimenInput = {
  patientId: string;
  orderId: string;
  barcode: string;
  specimenType: string;
  collectedAt: string;
  actorUserId: string;
};

export type UpdateSpecimenInput = Partial<
  Omit<CreateSpecimenInput, "actorUserId"> & {
    status: SpecimenStatus;
    note: string;
  }
>;

const now = new Date().toISOString();
const specimens: SpecimenRecord[] = [
  {
    id: "30000000-0000-0000-0000-000000000001",
    patientId: "10000000-0000-0000-0000-000000000001",
    orderId: "20000000-0000-0000-0000-000000000001",
    barcode: "SP-2026-0001",
    specimenType: "Blood",
    collectedAt: now,
    status: "received",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "30000000-0000-0000-0000-000000000002",
    patientId: "10000000-0000-0000-0000-000000000002",
    orderId: "20000000-0000-0000-0000-000000000002",
    barcode: "SP-2026-0002",
    specimenType: "Serum",
    collectedAt: now,
    status: "in_process",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "30000000-0000-0000-0000-000000000003",
    patientId: "10000000-0000-0000-0000-000000000003",
    orderId: "20000000-0000-0000-0000-000000000003",
    barcode: "SP-2026-0003",
    specimenType: "Serum",
    collectedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    status: "received",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "30000000-0000-0000-0000-000000000004",
    patientId: "10000000-0000-0000-0000-000000000004",
    orderId: "20000000-0000-0000-0000-000000000004",
    barcode: "SP-2026-0004",
    specimenType: "Blood",
    collectedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    status: "in_process",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "30000000-0000-0000-0000-000000000005",
    patientId: "10000000-0000-0000-0000-000000000005",
    orderId: "20000000-0000-0000-0000-000000000005",
    barcode: "SP-2026-0005",
    specimenType: "Plasma",
    collectedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    status: "completed",
    createdAt: now,
    updatedAt: now,
  },
];

const custodyEvents: ChainOfCustodyEvent[] = [
  {
    id: crypto.randomUUID(),
    specimenId: "30000000-0000-0000-0000-000000000001",
    status: "received",
    notedByUserId: "11111111-1111-1111-1111-111111111111",
    notedAt: now,
    note: "Seeded event",
  },
];

export function listSpecimens(filters?: { patientId?: string; orderId?: string }): SpecimenRecord[] {
  return specimens.filter((specimen) => {
    if (filters?.patientId && specimen.patientId !== filters.patientId) {
      return false;
    }

    if (filters?.orderId && specimen.orderId !== filters.orderId) {
      return false;
    }

    return true;
  });
}

export function findSpecimenById(id: string): SpecimenRecord | null {
  return specimens.find((specimen) => specimen.id === id) ?? null;
}

function ensureUniqueBarcode(barcode: string, excludeId?: string) {
  const duplicateBarcode = specimens.find(
    (specimen) => specimen.barcode.toLowerCase() === barcode.toLowerCase() && specimen.id !== excludeId,
  );

  if (duplicateBarcode) {
    throw new ApiError(409, "CONFLICT", "Specimen barcode already exists");
  }
}

export function createSpecimen(input: CreateSpecimenInput): SpecimenRecord {
  ensureUniqueBarcode(input.barcode);

  const current = new Date().toISOString();
  const specimen: SpecimenRecord = {
    id: crypto.randomUUID(),
    patientId: input.patientId,
    orderId: input.orderId,
    barcode: input.barcode,
    specimenType: input.specimenType,
    collectedAt: input.collectedAt,
    status: "registered",
    createdAt: current,
    updatedAt: current,
  };

  specimens.push(specimen);

  custodyEvents.push({
    id: crypto.randomUUID(),
    specimenId: specimen.id,
    status: "registered",
    notedByUserId: input.actorUserId,
    notedAt: current,
    note: "Specimen registered",
  });

  return specimen;
}

export function updateSpecimen(input: {
  specimenId: string;
  actorUserId: string;
  patientId?: string;
  orderId?: string;
  barcode?: string;
  specimenType?: string;
  collectedAt?: string;
  status?: SpecimenStatus;
  note?: string;
}): SpecimenRecord {
  const specimen = findSpecimenById(input.specimenId);

  if (!specimen) {
    throw new ApiError(404, "NOT_FOUND", "Specimen not found");
  }

  if (input.barcode) {
    ensureUniqueBarcode(input.barcode, specimen.id);
  }

  specimen.patientId = input.patientId ?? specimen.patientId;
  specimen.orderId = input.orderId ?? specimen.orderId;
  specimen.barcode = input.barcode ?? specimen.barcode;
  specimen.specimenType = input.specimenType ?? specimen.specimenType;
  specimen.collectedAt = input.collectedAt ?? specimen.collectedAt;

  if (input.status) {
    specimen.status = input.status;
  }

  specimen.updatedAt = new Date().toISOString();

  if (input.status) {
    custodyEvents.push({
      id: crypto.randomUUID(),
      specimenId: specimen.id,
      status: input.status,
      notedByUserId: input.actorUserId,
      notedAt: specimen.updatedAt,
      ...(input.note ? { note: input.note } : {}),
    });
  }

  return specimen;
}

export function updateSpecimenStatus(input: {
  specimenId: string;
  status: SpecimenStatus;
  actorUserId: string;
  note?: string;
}): SpecimenRecord {
  return updateSpecimen(input);
}

export function deleteSpecimen(specimenId: string): { deleted: true; id: string } {
  const index = specimens.findIndex((item) => item.id === specimenId);

  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Specimen not found");
  }

  specimens.splice(index, 1);

  for (let i = custodyEvents.length - 1; i >= 0; i -= 1) {
    if (custodyEvents[i].specimenId === specimenId) {
      custodyEvents.splice(i, 1);
    }
  }

  return { deleted: true, id: specimenId };
}

export function listChainOfCustody(specimenId: string): ChainOfCustodyEvent[] {
  return custodyEvents.filter((event) => event.specimenId === specimenId);
}
