import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { generateNlpCodingSuggestion, listNlpCodingSuggestions } from "@/lib/modules/ai/service";

export const GET = withProtectedRoute(
  {
    permission: "ai:read",
    auditAction: "ai.nlp.coding.list",
    auditEntityType: "ai_nlp_suggestion",
  },
  async ({ request }) => {
    const reportId = request.nextUrl.searchParams.get("reportId") ?? undefined;
    return ok(listNlpCodingSuggestions(reportId));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "ai:write",
    requireMfa: true,
    auditAction: "ai.nlp.coding.generate",
    auditEntityType: "ai_nlp_suggestion",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ reportId: string }>;
    if (!body.reportId) {
      throw new ApiError(400, "VALIDATION_ERROR", "reportId is required");
    }

    return ok(generateNlpCodingSuggestion(body.reportId), { status: 201 });
  },
);
