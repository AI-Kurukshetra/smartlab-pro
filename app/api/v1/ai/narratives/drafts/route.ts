import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { generateNarrativeDraft, listNarrativeDrafts } from "@/lib/modules/ai/service";

export const GET = withProtectedRoute(
  {
    permission: "ai:read",
    auditAction: "ai.narratives.list",
    auditEntityType: "ai_narrative",
  },
  async ({ request }) => {
    const reportId = request.nextUrl.searchParams.get("reportId") ?? undefined;
    return ok(listNarrativeDrafts(reportId));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "ai:write",
    requireMfa: true,
    auditAction: "ai.narratives.generate",
    auditEntityType: "ai_narrative",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ reportId: string; tone: "clinical" | "patient_friendly" }>;
    if (!body.reportId) {
      throw new ApiError(400, "VALIDATION_ERROR", "reportId is required");
    }

    return ok(
      generateNarrativeDraft({
        reportId: body.reportId,
        ...(body.tone ? { tone: body.tone } : {}),
      }),
      { status: 201 },
    );
  },
);
