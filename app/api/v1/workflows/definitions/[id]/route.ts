import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { findWorkflowDefinitionById } from "@/lib/modules/workflows/service";

export const GET = withProtectedRoute(
  {
    permission: "workflows:read",
    auditAction: "workflows.definition.read",
    auditEntityType: "workflow",
  },
  async ({ request }) => {
    const segments = request.nextUrl.pathname.split("/");
    const id = segments[segments.length - 1];
    if (!id) throw new ApiError(400, "VALIDATION_ERROR", "Workflow definition id is required");

    const definition = findWorkflowDefinitionById(id);
    if (!definition) throw new ApiError(404, "NOT_FOUND", "Workflow definition not found");
    return ok(definition);
  },
);
