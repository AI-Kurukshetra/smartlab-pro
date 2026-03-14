import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createSite, listSites } from "@/lib/modules/sites/service";

export const GET = withProtectedRoute(
  {
    permission: "sites:read",
    auditAction: "sites.list",
    auditEntityType: "site",
  },
  async ({ request }) => {
    const activeOnly = request.nextUrl.searchParams.get("activeOnly") === "true";
    return ok(listSites(activeOnly));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "sites:write",
    requireMfa: true,
    auditAction: "sites.create",
    auditEntityType: "site",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      code: string;
      name: string;
      timezone: string;
      active: boolean;
    }>;

    if (!body.code || !body.name || !body.timezone) {
      throw new ApiError(400, "VALIDATION_ERROR", "code, name, and timezone are required");
    }

    return ok(
      createSite({
        code: body.code,
        name: body.name,
        timezone: body.timezone,
        ...(body.active !== undefined ? { active: body.active } : {}),
      }),
      { status: 201 },
    );
  },
);
