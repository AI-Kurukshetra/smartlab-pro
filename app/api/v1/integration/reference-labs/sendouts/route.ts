import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createReferenceLabSendout, listReferenceLabSendouts } from "@/lib/modules/integration/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "integration.reference_lab.sendouts.list",
    auditEntityType: "reference_lab_sendout",
  },
  async ({ request }) => {
    const status =
      (request.nextUrl.searchParams.get("status") as "sent" | "received" | "reconciled" | null) ?? undefined;

    return ok(listReferenceLabSendouts(status));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "integration.reference_lab.sendout.create",
    auditEntityType: "reference_lab_sendout",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      orderId: string;
      specimenId: string;
      referenceLab: string;
    }>;

    if (!body.orderId || !body.specimenId || !body.referenceLab) {
      throw new ApiError(400, "VALIDATION_ERROR", "orderId, specimenId and referenceLab are required");
    }

    return ok(
      createReferenceLabSendout({
        orderId: body.orderId,
        specimenId: body.specimenId,
        referenceLab: body.referenceLab,
      }),
      { status: 201 },
    );
  },
);
