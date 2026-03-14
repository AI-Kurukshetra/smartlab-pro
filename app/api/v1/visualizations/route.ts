import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createInnovation, listInnovation } from "@/lib/modules/innovation/service";

const KIND = "visualizations";

export const GET = withProtectedRoute({ auditAction: KIND + ".list", auditEntityType: KIND }, async () => ok(listInnovation(KIND)));

export const POST = withProtectedRoute({ requireMfa: true, auditAction: KIND + ".create", auditEntityType: KIND }, async ({ request }) => {
  const body = (await request.json()) as Partial<{ name: string; status: "draft" | "active" | "completed" | "failed"; notes: string }>;
  if (!body.name) {
    throw new ApiError(400, "VALIDATION_ERROR", "name is required");
  }

  return ok(createInnovation(KIND, body as { name: string; status?: "draft" | "active" | "completed" | "failed"; notes?: string }), { status: 201 });
});
