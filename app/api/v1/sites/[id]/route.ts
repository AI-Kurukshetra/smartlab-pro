import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { findSiteById, updateSite } from "@/lib/modules/sites/service";

function extractId(request: Request & { nextUrl: URL }): string {
  const segments = request.nextUrl.pathname.split("/");
  const id = segments[segments.length - 1];
  if (!id) throw new ApiError(400, "VALIDATION_ERROR", "Site id is required");
  return id;
}

export const GET = withProtectedRoute(
  {
    permission: "sites:read",
    auditAction: "sites.read",
    auditEntityType: "site",
  },
  async ({ request }) => {
    const id = extractId(request);
    const site = findSiteById(id);
    if (!site) throw new ApiError(404, "NOT_FOUND", "Site not found");
    return ok(site);
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "sites:write",
    requireMfa: true,
    auditAction: "sites.update",
    auditEntityType: "site",
  },
  async ({ request }) => {
    const id = extractId(request);
    const body = (await request.json()) as Partial<{
      name: string;
      timezone: string;
      active: boolean;
    }>;

    return ok(updateSite(id, body));
  },
);
