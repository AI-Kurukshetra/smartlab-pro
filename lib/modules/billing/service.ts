import { ApiError } from "@/lib/core/api/errors";

export type CptMapping = {
  id: string;
  testCode: string;
  cptCode: string;
  description: string;
  unitPrice: number;
  active: boolean;
  createdAt: string;
};

export type BillingInvoice = {
  id: string;
  orderId: string;
  patientId: string;
  locationId: string;
  lineItems: Array<{
    testCode: string;
    cptCode: string;
    description: string;
    amount: number;
  }>;
  totalAmount: number;
  status: "draft" | "issued" | "paid";
  createdAt: string;
  updatedAt: string;
};

export type BillingClaim = {
  id: string;
  invoiceId: string;
  payer: string;
  status: "queued" | "submitted" | "accepted" | "rejected";
  submittedAt?: string;
  adjudicatedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
};

const seedNow = new Date().toISOString();
const cptMappings: CptMapping[] = [
  { id: "CPT-1", testCode: "CMP", cptCode: "80053", description: "Comprehensive Metabolic Panel", unitPrice: 45.00, active: true, createdAt: seedNow },
  { id: "CPT-2", testCode: "CBC", cptCode: "85025", description: "Complete Blood Count with Differential", unitPrice: 30.00, active: true, createdAt: seedNow },
  { id: "CPT-3", testCode: "LFT", cptCode: "80076", description: "Liver Function Panel", unitPrice: 38.00, active: true, createdAt: seedNow },
  { id: "CPT-4", testCode: "TSH", cptCode: "84443", description: "Thyroid Stimulating Hormone", unitPrice: 55.00, active: true, createdAt: seedNow },
  { id: "CPT-5", testCode: "CRP", cptCode: "86140", description: "C-Reactive Protein", unitPrice: 25.00, active: true, createdAt: seedNow },
];
const invoices: BillingInvoice[] = [
  {
    id: "INV-BILL-001",
    orderId: "20000000-0000-0000-0000-000000000001",
    patientId: "10000000-0000-0000-0000-000000000001",
    locationId: "site-hq",
    lineItems: [{ testCode: "CMP", cptCode: "80053", description: "Comprehensive Metabolic Panel", amount: 45.00 }],
    totalAmount: 45.00,
    status: "paid",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "INV-BILL-002",
    orderId: "20000000-0000-0000-0000-000000000002",
    patientId: "10000000-0000-0000-0000-000000000002",
    locationId: "site-hq",
    lineItems: [{ testCode: "CBC", cptCode: "85025", description: "Complete Blood Count with Differential", amount: 30.00 }],
    totalAmount: 30.00,
    status: "issued",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
];
const claims: BillingClaim[] = [];

export function listCptMappings(activeOnly?: boolean): CptMapping[] {
  return cptMappings.filter((mapping) => (activeOnly ? mapping.active : true));
}

export function upsertCptMapping(input: {
  testCode: string;
  cptCode: string;
  description: string;
  unitPrice: number;
  active?: boolean;
}): CptMapping {
  if (!Number.isFinite(input.unitPrice) || input.unitPrice < 0) {
    throw new ApiError(400, "VALIDATION_ERROR", "unitPrice must be a non-negative number");
  }

  const existing = cptMappings.find((mapping) => mapping.testCode.toLowerCase() === input.testCode.toLowerCase());

  if (existing) {
    existing.cptCode = input.cptCode;
    existing.description = input.description;
    existing.unitPrice = input.unitPrice;
    existing.active = input.active ?? true;
    return existing;
  }

  const mapping: CptMapping = {
    id: crypto.randomUUID(),
    testCode: input.testCode,
    cptCode: input.cptCode,
    description: input.description,
    unitPrice: input.unitPrice,
    active: input.active ?? true,
    createdAt: new Date().toISOString(),
  };

  cptMappings.push(mapping);
  return mapping;
}

export function findInvoiceById(id: string): BillingInvoice | null {
  return invoices.find((i) => i.id === id) ?? null;
}

export function findClaimById(id: string): BillingClaim | null {
  return claims.find((c) => c.id === id) ?? null;
}

export function listInvoices(filters?: {
  patientId?: string;
  orderId?: string;
  locationId?: string;
  status?: BillingInvoice["status"];
}): BillingInvoice[] {
  return invoices.filter((invoice) => {
    if (filters?.patientId && invoice.patientId !== filters.patientId) {
      return false;
    }

    if (filters?.orderId && invoice.orderId !== filters.orderId) {
      return false;
    }

    if (filters?.locationId && invoice.locationId !== filters.locationId) {
      return false;
    }

    if (filters?.status && invoice.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function createInvoice(input: {
  orderId: string;
  patientId: string;
  locationId: string;
  testCodes: string[];
}): BillingInvoice {
  if (input.testCodes.length === 0) {
    throw new ApiError(400, "VALIDATION_ERROR", "At least one testCode is required");
  }

  const lineItems = input.testCodes.map((testCode) => {
    const mapping = cptMappings.find((item) => item.testCode.toLowerCase() === testCode.toLowerCase() && item.active);
    if (!mapping) {
      throw new ApiError(400, "VALIDATION_ERROR", `No active CPT mapping for testCode: ${testCode}`);
    }

    return {
      testCode,
      cptCode: mapping.cptCode,
      description: mapping.description,
      amount: mapping.unitPrice,
    };
  });

  const totalAmount = lineItems.reduce((sum, line) => sum + line.amount, 0);
  const now = new Date().toISOString();

  const invoice: BillingInvoice = {
    id: crypto.randomUUID(),
    orderId: input.orderId,
    patientId: input.patientId,
    locationId: input.locationId,
    lineItems,
    totalAmount,
    status: "issued",
    createdAt: now,
    updatedAt: now,
  };

  invoices.push(invoice);
  return invoice;
}

export function listClaims(filters?: {
  invoiceId?: string;
  payer?: string;
  status?: BillingClaim["status"];
}): BillingClaim[] {
  return claims.filter((claim) => {
    if (filters?.invoiceId && claim.invoiceId !== filters.invoiceId) {
      return false;
    }

    if (filters?.payer && claim.payer.toLowerCase() !== filters.payer.toLowerCase()) {
      return false;
    }

    if (filters?.status && claim.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function createClaim(input: { invoiceId: string; payer: string }): BillingClaim {
  const invoice = invoices.find((item) => item.id === input.invoiceId);
  if (!invoice) {
    throw new ApiError(404, "NOT_FOUND", "Invoice not found");
  }

  const claim: BillingClaim = {
    id: crypto.randomUUID(),
    invoiceId: input.invoiceId,
    payer: input.payer,
    status: "queued",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  claims.push(claim);
  return claim;
}

export function submitClaim(claimId: string): BillingClaim {
  const claim = claims.find((item) => item.id === claimId);
  if (!claim) {
    throw new ApiError(404, "NOT_FOUND", "Claim not found");
  }

  claim.status = "submitted";
  claim.submittedAt = new Date().toISOString();
  claim.updatedAt = claim.submittedAt;
  return claim;
}
