import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteResult, findResultById, updateResult } from "@/lib/modules/results/service";

function getId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Result id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  { permission: "results:read", auditAction: "results.read", auditEntityType: "result" },
  async ({ request }) => {
    const result = findResultById(getId(request.nextUrl.pathname));
    if (!result) {
      throw new ApiError(404, "NOT_FOUND", "Result not found");
    }

    return ok(result);
  },
);

export const PATCH = withProtectedRoute(
  { permission: "results:write", requireMfa: true, auditAction: "results.update", auditEntityType: "result" },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      orderId: string;
      specimenId: string;
      analyteCode: string;
      value: string;
      unit: string;
      referenceRange: string;
    }>;

    return ok(updateResult(getId(request.nextUrl.pathname), body));
  },
);

export const DELETE = withProtectedRoute(
  { permission: "results:write", requireMfa: true, auditAction: "results.delete", auditEntityType: "result" },
  async ({ request }) => ok(deleteResult(getId(request.nextUrl.pathname))),
);
