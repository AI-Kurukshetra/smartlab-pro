import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { listReferenceRanges } from "@/lib/modules/results/reference-ranges";

export const GET = withProtectedRoute(
  {
    permission: "results:read",
    auditAction: "results.reference_ranges.list",
    auditEntityType: "reference_range",
  },
  async ({ request }) => {
    const analyteCode = request.nextUrl.searchParams.get("analyteCode") ?? undefined;
    return ok(listReferenceRanges(analyteCode));
  },
);