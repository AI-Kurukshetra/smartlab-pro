import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { findOrderById } from "@/lib/modules/orders/service";
import { findPatientById } from "@/lib/modules/patients/service";
import {
  createResult,
  findResultById,
  listResultApprovals,
  listResults,
  submitResultForApproval,
} from "@/lib/modules/results/service";
import { findReferenceRange } from "@/lib/modules/results/reference-ranges";
import { findSpecimenById } from "@/lib/modules/specimens/service";
import { createCriticalAlert } from "@/lib/modules/alerts/service";

export const GET = withProtectedRoute(
  {
    permission: "results:read",
    auditAction: "results.list",
    auditEntityType: "result",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const orderId = request.nextUrl.searchParams.get("orderId") ?? undefined;
    const specimenId = request.nextUrl.searchParams.get("specimenId") ?? undefined;
    const status =
      (request.nextUrl.searchParams.get("status") as "entered" | "pending_approval" | "approved" | null) ??
      undefined;

    const all = listResults({ orderId, specimenId, status });
    const data = all.slice((page - 1) * pageSize, page * pageSize).map((result) => ({
      ...result,
      approvals: listResultApprovals(result.id),
    }));

    return ok(data, { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "results:write",
    requireMfa: true,
    auditAction: "results.create",
    auditEntityType: "result",
  },
  async ({ request, session }) => {
    const body = (await request.json()) as Partial<{
      orderId: string;
      specimenId: string;
      analyteCode: string;
      value: string;
      unit: string;
      referenceRange: string;
    }>;

    if (!body.orderId || !body.specimenId || !body.analyteCode || !body.value) {
      throw new ApiError(400, "VALIDATION_ERROR", "orderId, specimenId, analyteCode, and value are required");
    }

    const order = findOrderById(body.orderId);
    if (!order) {
      throw new ApiError(404, "NOT_FOUND", "Order not found");
    }

    const specimen = findSpecimenById(body.specimenId);
    if (!specimen) {
      throw new ApiError(404, "NOT_FOUND", "Specimen not found");
    }

    if (specimen.orderId !== order.id) {
      throw new ApiError(400, "VALIDATION_ERROR", "Specimen does not belong to provided order");
    }

    const defaultRange = findReferenceRange(body.analyteCode);

    const created = createResult({
      orderId: body.orderId,
      specimenId: body.specimenId,
      analyteCode: body.analyteCode,
      value: body.value,
      unit: body.unit ?? defaultRange?.unit,
      referenceRange: body.referenceRange ?? defaultRange?.referenceRange,
      enteredByUserId: session.userId,
    });

    let alert = null;

    if (created.critical) {
      const patient = findPatientById(order.patientId);
      alert = createCriticalAlert({
        resultId: created.id,
        patientId: patient?.id ?? order.patientId,
        message: `Critical value detected for analyte ${created.analyteCode} on order ${order.id}`,
      });
    }

    return ok({ result: created, ...(alert ? { alert } : {}) }, { status: 201 });
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "results:write",
    requireMfa: true,
    auditAction: "results.submit",
    auditEntityType: "result",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ resultId: string; action: "submit" }>;

    if (!body.resultId || body.action !== "submit") {
      throw new ApiError(400, "VALIDATION_ERROR", "resultId and action='submit' are required");
    }

    const result = findResultById(body.resultId);
    if (!result) {
      throw new ApiError(404, "NOT_FOUND", "Result not found");
    }

    return ok(submitResultForApproval(result.id));
  },
);