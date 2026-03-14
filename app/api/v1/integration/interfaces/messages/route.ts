import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { listInterfaceMessages } from "@/lib/modules/integration/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "integration.interfaces.messages.list",
    auditEntityType: "interface_message",
  },
  async ({ request }) => {
    const interfaceType =
      (request.nextUrl.searchParams.get("interfaceType") as
        | "fhir"
        | "instrument"
        | "reference_lab"
        | "notification"
        | null) ?? undefined;

    const status =
      (request.nextUrl.searchParams.get("status") as
        | "processed"
        | "failed"
        | "retrying"
        | "dead_letter"
        | null) ?? undefined;

    return ok(listInterfaceMessages({ interfaceType, status }));
  },
);
