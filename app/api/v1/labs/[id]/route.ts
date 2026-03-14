import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { findSiteById, updateSite } from "@/lib/modules/sites/service";

function getSiteId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Lab id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  {
    permission: "sites:read",
    auditAction: "labs.read",
    auditEntityType: "site",
  },
  async ({ request }) => {
    const site = findSiteById(getSiteId(request.nextUrl.pathname));
    if (!site) {
      throw new ApiError(404, "NOT_FOUND", "Lab not found");
    }

    return ok(site);
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "sites:write",
    requireMfa: true,
    auditAction: "labs.update",
    auditEntityType: "site",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ name: string; timezone: string; active: boolean }>;
    return ok(updateSite(getSiteId(request.nextUrl.pathname), body));
  },
);