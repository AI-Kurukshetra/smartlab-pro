import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { distributeReport } from "@/lib/modules/reports/service";

export const POST = withProtectedRoute(
  {
    permission: "reports:write",
    requireMfa: true,
    auditAction: "reports.distribute",
    auditEntityType: "report",
  },
  async ({ request }) => {
    const reportId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!reportId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Report id is required");
    }

    const body = (await request.json()) as Partial<{ channel: "email" | "sms" | "in_app"; target: string }>;
    if (!body.channel || !body.target) {
      throw new ApiError(400, "VALIDATION_ERROR", "channel and target are required");
    }

    return ok(distributeReport({ reportId, channel: body.channel, target: body.target }));
  },
);
