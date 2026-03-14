import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteInnovation, findInnovationById, updateInnovation } from "@/lib/modules/innovation/service";

const KIND = "visualizations";

function idFrom(pathname: string) {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "id is required");
  }

  return id;
}

export const GET = withProtectedRoute({ auditAction: KIND + ".read", auditEntityType: KIND }, async ({ request }) => {
  const row = findInnovationById(KIND, idFrom(request.nextUrl.pathname));
  if (!row) {
    throw new ApiError(404, "NOT_FOUND", "Record not found");
  }

  return ok(row);
});

export const PATCH = withProtectedRoute({ requireMfa: true, auditAction: KIND + ".update", auditEntityType: KIND }, async ({ request }) => {
  const body = (await request.json()) as Partial<{ name: string; status: "draft" | "active" | "completed" | "failed"; notes: string }>;
  return ok(updateInnovation(KIND, idFrom(request.nextUrl.pathname), body));
});

export const DELETE = withProtectedRoute({ requireMfa: true, auditAction: KIND + ".delete", auditEntityType: KIND }, async ({ request }) => ok(deleteInnovation(KIND, idFrom(request.nextUrl.pathname))));
