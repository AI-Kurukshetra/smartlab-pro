import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { getSiteConfig, updateSiteConfig } from "@/lib/modules/sites/service";

export const GET = withProtectedRoute(
  {
    permission: "sites:read",
    auditAction: "sites.config.read",
    auditEntityType: "site_config",
  },
  async ({ request }) => {
    const siteId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!siteId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Site id is required");
    }

    return ok(getSiteConfig(siteId));
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "sites:write",
    requireMfa: true,
    auditAction: "sites.config.update",
    auditEntityType: "site_config",
  },
  async ({ request }) => {
    const siteId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!siteId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Site id is required");
    }

    const body = (await request.json()) as Partial<{
      portalReleaseDelayHours: number;
      criticalResultRequiresManualRelease: boolean;
      defaultReportChannel: "email" | "sms" | "in_app";
    }>;

    return ok(
      updateSiteConfig({
        siteId,
        ...(body.portalReleaseDelayHours !== undefined
          ? { portalReleaseDelayHours: body.portalReleaseDelayHours }
          : {}),
        ...(body.criticalResultRequiresManualRelease !== undefined
          ? { criticalResultRequiresManualRelease: body.criticalResultRequiresManualRelease }
          : {}),
        ...(body.defaultReportChannel !== undefined ? { defaultReportChannel: body.defaultReportChannel } : {}),
      }),
    );
  },
);
