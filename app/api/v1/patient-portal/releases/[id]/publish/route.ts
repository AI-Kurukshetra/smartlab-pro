import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { publishPortalRelease } from "@/lib/modules/patient-portal/service";

export const PATCH = withProtectedRoute(
  {
    permission: "portal:write",
    requireMfa: true,
    auditAction: "patient_portal.releases.publish",
    auditEntityType: "patient_portal_release",
  },
  async ({ request }) => {
    const releaseId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!releaseId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Release id is required");
    }

    return ok(publishPortalRelease(releaseId));
  },
);
