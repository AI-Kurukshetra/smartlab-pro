import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { listPortalReleases, schedulePortalRelease } from "@/lib/modules/patient-portal/service";

export const GET = withProtectedRoute(
  {
    permission: "portal:read",
    auditAction: "patient_portal.releases.list",
    auditEntityType: "patient_portal_release",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const patientId = request.nextUrl.searchParams.get("patientId") ?? undefined;
    const siteId = request.nextUrl.searchParams.get("siteId") ?? undefined;
    const status =
      (request.nextUrl.searchParams.get("status") as "scheduled" | "released" | "blocked" | null) ?? undefined;

    const all = listPortalReleases({ patientId, siteId, status });
    const start = (page - 1) * pageSize;
    return ok(all.slice(start, start + pageSize), { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "portal:write",
    requireMfa: true,
    auditAction: "patient_portal.releases.schedule",
    auditEntityType: "patient_portal_release",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      reportId: string;
      siteId: string;
      releaseAt: string;
      clinicalReviewCompleted: boolean;
    }>;

    if (!body.reportId || !body.siteId) {
      throw new ApiError(400, "VALIDATION_ERROR", "reportId and siteId are required");
    }

    return ok(
      schedulePortalRelease({
        reportId: body.reportId,
        siteId: body.siteId,
        ...(body.releaseAt ? { releaseAt: body.releaseAt } : {}),
        ...(body.clinicalReviewCompleted !== undefined
          ? { clinicalReviewCompleted: body.clinicalReviewCompleted }
          : {}),
      }),
      { status: 201 },
    );
  },
);
