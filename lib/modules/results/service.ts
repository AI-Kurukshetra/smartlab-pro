import { ApiError } from "@/lib/core/api/errors";

export type ApprovalLevel = 1 | 2;
export type TestResultStatus = "entered" | "pending_approval" | "approved";

export type ResultApproval = {
  id: string;
  resultId: string;
  level: ApprovalLevel;
  approvedByUserId: string;
  approvedAt: string;
};

export type TestResult = {
  id: string;
  orderId: string;
  specimenId: string;
  analyteCode: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  enteredByUserId: string;
  enteredAt: string;
  status: TestResultStatus;
  critical: boolean;
};

export type CreateResultInput = {
  orderId: string;
  specimenId: string;
  analyteCode: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  enteredByUserId: string;
};

export type UpdateResultInput = Partial<Omit<CreateResultInput, "enteredByUserId">>;

const seedAt = new Date().toISOString();
const results: TestResult[] = [
  {
    id: "40000000-0000-0000-0000-000000000001",
    orderId: "20000000-0000-0000-0000-000000000001",
    specimenId: "30000000-0000-0000-0000-000000000001",
    analyteCode: "GLU",
    value: "96",
    unit: "mg/dL",
    referenceRange: "70-110",
    enteredByUserId: "11111111-1111-1111-1111-111111111111",
    enteredAt: seedAt,
    status: "approved",
    critical: false,
  },
  {
    id: "40000000-0000-0000-0000-000000000002",
    orderId: "20000000-0000-0000-0000-000000000002",
    specimenId: "30000000-0000-0000-0000-000000000002",
    analyteCode: "WBC",
    value: "13.2",
    unit: "10^9/L",
    referenceRange: "4.5-11.0",
    enteredByUserId: "11111111-1111-1111-1111-111111111111",
    enteredAt: seedAt,
    status: "pending_approval",
    critical: false,
  },
  {
    id: "40000000-0000-0000-0000-000000000003",
    orderId: "20000000-0000-0000-0000-000000000003",
    specimenId: "30000000-0000-0000-0000-000000000003",
    analyteCode: "ALT",
    value: "45",
    unit: "U/L",
    referenceRange: "7-56",
    enteredByUserId: "11111111-1111-1111-1111-111111111113",
    enteredAt: seedAt,
    status: "approved",
    critical: false,
  },
  {
    id: "40000000-0000-0000-0000-000000000004",
    orderId: "20000000-0000-0000-0000-000000000003",
    specimenId: "30000000-0000-0000-0000-000000000003",
    analyteCode: "AST",
    value: "38",
    unit: "U/L",
    referenceRange: "10-40",
    enteredByUserId: "11111111-1111-1111-1111-111111111113",
    enteredAt: seedAt,
    status: "approved",
    critical: false,
  },
  {
    id: "40000000-0000-0000-0000-000000000005",
    orderId: "20000000-0000-0000-0000-000000000004",
    specimenId: "30000000-0000-0000-0000-000000000004",
    analyteCode: "TSH",
    value: "4.8",
    unit: "mIU/L",
    referenceRange: "0.4-4.0",
    enteredByUserId: "11111111-1111-1111-1111-111111111113",
    enteredAt: seedAt,
    status: "pending_approval",
    critical: false,
  },
  {
    id: "40000000-0000-0000-0000-000000000006",
    orderId: "20000000-0000-0000-0000-000000000005",
    specimenId: "30000000-0000-0000-0000-000000000005",
    analyteCode: "CRP",
    value: "12.5",
    unit: "mg/L",
    referenceRange: "0-5",
    enteredByUserId: "11111111-1111-1111-1111-111111111113",
    enteredAt: seedAt,
    status: "approved",
    critical: true,
  },
  {
    id: "40000000-0000-0000-0000-000000000007",
    orderId: "20000000-0000-0000-0000-000000000001",
    specimenId: "30000000-0000-0000-0000-000000000001",
    analyteCode: "BUN",
    value: "18",
    unit: "mg/dL",
    referenceRange: "7-20",
    enteredByUserId: "11111111-1111-1111-1111-111111111113",
    enteredAt: seedAt,
    status: "approved",
    critical: false,
  },
  {
    id: "40000000-0000-0000-0000-000000000008",
    orderId: "20000000-0000-0000-0000-000000000001",
    specimenId: "30000000-0000-0000-0000-000000000001",
    analyteCode: "CREAT",
    value: "1.1",
    unit: "mg/dL",
    referenceRange: "0.7-1.3",
    enteredByUserId: "11111111-1111-1111-1111-111111111113",
    enteredAt: seedAt,
    status: "approved",
    critical: false,
  },
];

const approvals: ResultApproval[] = [
  {
    id: crypto.randomUUID(),
    resultId: "40000000-0000-0000-0000-000000000001",
    level: 1,
    approvedByUserId: "11111111-1111-1111-1111-111111111111",
    approvedAt: seedAt,
  },
  {
    id: crypto.randomUUID(),
    resultId: "40000000-0000-0000-0000-000000000001",
    level: 2,
    approvedByUserId: "11111111-1111-1111-1111-111111111111",
    approvedAt: seedAt,
  },
];

function parseRange(referenceRange?: string): { low: number; high: number } | null {
  if (!referenceRange) {
    return null;
  }

  const match = referenceRange.trim().match(/^(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) {
    return null;
  }

  return {
    low: Number.parseFloat(match[1]),
    high: Number.parseFloat(match[2]),
  };
}

export function evaluateCriticalValue(value: string, referenceRange?: string): boolean {
  const numeric = Number.parseFloat(value);
  if (!Number.isFinite(numeric)) {
    return false;
  }

  const range = parseRange(referenceRange);
  if (!range) {
    return false;
  }

  const spread = Math.abs(range.high - range.low);
  if (spread === 0) {
    return false;
  }

  const lowerCritical = range.low - spread * 0.5;
  const upperCritical = range.high + spread * 0.5;

  return numeric < lowerCritical || numeric > upperCritical;
}

export function listResults(filters?: { orderId?: string; specimenId?: string; status?: TestResultStatus }): TestResult[] {
  return results.filter((result) => {
    if (filters?.orderId && result.orderId !== filters.orderId) {
      return false;
    }

    if (filters?.specimenId && result.specimenId !== filters.specimenId) {
      return false;
    }

    if (filters?.status && result.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function findResultById(id: string): TestResult | null {
  return results.find((result) => result.id === id) ?? null;
}

export function createResult(input: CreateResultInput): TestResult {
  const duplicate = results.find(
    (result) =>
      result.orderId === input.orderId &&
      result.specimenId === input.specimenId &&
      result.analyteCode.toLowerCase() === input.analyteCode.toLowerCase(),
  );

  if (duplicate) {
    throw new ApiError(409, "CONFLICT", "Result for analyte already entered for this order/specimen");
  }

  const result: TestResult = {
    id: crypto.randomUUID(),
    orderId: input.orderId,
    specimenId: input.specimenId,
    analyteCode: input.analyteCode,
    value: input.value,
    ...(input.unit ? { unit: input.unit } : {}),
    ...(input.referenceRange ? { referenceRange: input.referenceRange } : {}),
    enteredByUserId: input.enteredByUserId,
    enteredAt: new Date().toISOString(),
    status: "entered",
    critical: evaluateCriticalValue(input.value, input.referenceRange),
  };

  results.push(result);
  return result;
}

export function updateResult(resultId: string, input: UpdateResultInput): TestResult {
  const result = findResultById(resultId);
  if (!result) {
    throw new ApiError(404, "NOT_FOUND", "Result not found");
  }

  result.orderId = input.orderId ?? result.orderId;
  result.specimenId = input.specimenId ?? result.specimenId;
  result.analyteCode = input.analyteCode ?? result.analyteCode;
  result.value = input.value ?? result.value;
  result.unit = input.unit ?? result.unit;
  result.referenceRange = input.referenceRange ?? result.referenceRange;
  result.critical = evaluateCriticalValue(result.value, result.referenceRange);
  return result;
}

export function deleteResult(resultId: string): { deleted: true; id: string } {
  const index = results.findIndex((result) => result.id === resultId);
  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Result not found");
  }

  results.splice(index, 1);

  for (let i = approvals.length - 1; i >= 0; i -= 1) {
    if (approvals[i].resultId === resultId) {
      approvals.splice(i, 1);
    }
  }

  return { deleted: true, id: resultId };
}

export function submitResultForApproval(resultId: string): TestResult {
  const result = findResultById(resultId);
  if (!result) {
    throw new ApiError(404, "NOT_FOUND", "Result not found");
  }

  if (result.status !== "entered") {
    throw new ApiError(400, "VALIDATION_ERROR", "Only entered results can be submitted for approval");
  }

  result.status = "pending_approval";
  return result;
}

export function approveResult(input: {
  resultId: string;
  approverUserId: string;
  approverRole: string;
}): { result: TestResult; approvals: ResultApproval[] } {
  const result = findResultById(input.resultId);
  if (!result) {
    throw new ApiError(404, "NOT_FOUND", "Result not found");
  }

  if (result.status !== "pending_approval") {
    throw new ApiError(400, "VALIDATION_ERROR", "Result must be in pending_approval state");
  }

  const existing = approvals.filter((item) => item.resultId === input.resultId);

  if (existing.some((item) => item.approvedByUserId === input.approverUserId)) {
    throw new ApiError(409, "CONFLICT", "Approver has already approved this result");
  }

  const nextLevel: ApprovalLevel = existing.length === 0 ? 1 : 2;

  if (nextLevel === 2 && input.approverRole !== "pathologist" && input.approverRole !== "lab_admin") {
    throw new ApiError(403, "FORBIDDEN", "Second-level approval requires pathologist or lab_admin role");
  }

  approvals.push({
    id: crypto.randomUUID(),
    resultId: input.resultId,
    level: nextLevel,
    approvedByUserId: input.approverUserId,
    approvedAt: new Date().toISOString(),
  });

  const updatedApprovals = approvals.filter((item) => item.resultId === input.resultId);

  if (updatedApprovals.length >= 2) {
    result.status = "approved";
  }

  return {
    result,
    approvals: updatedApprovals,
  };
}

export function listResultApprovals(resultId: string): ResultApproval[] {
  return approvals.filter((item) => item.resultId === resultId);
}
