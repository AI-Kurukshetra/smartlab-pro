import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listChainOfCustody, updateSpecimenStatus } from "@/lib/modules/specimens/service";

export const PATCH = withProtectedRoute(
  {
    permission: "specimens:write",
    requireMfa: true,
    auditAction: "specimens.status.update",
    auditEntityType: "specimen",
  },
  async ({ request, session }) => {
    const specimenId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];

    if (!specimenId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Specimen id is required");
    }

    const body = (await request.json()) as Partial<{
      status: "registered" | "received" | "in_process" | "completed";
      note: string;
    }>;

    if (!body.status) {
      throw new ApiError(400, "VALIDATION_ERROR", "status is required");
    }

    const updated = updateSpecimenStatus({
      specimenId,
      status: body.status,
      actorUserId: session.userId,
      ...(body.note ? { note: body.note } : {}),
    });

    return ok(updated);
  },
);

export const GET = withProtectedRoute(
  {
    permission: "specimens:read",
    auditAction: "specimens.custody.list",
    auditEntityType: "specimen",
  },
  async ({ request }) => {
    const specimenId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];

    if (!specimenId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Specimen id is required");
    }

    return ok(listChainOfCustody(specimenId));
  },
);
