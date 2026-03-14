import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listNotifications, queueNotification, retryNotification, sendNotification } from "@/lib/modules/notifications/service";

export const GET = withProtectedRoute(
  {
    permission: "notifications:read",
    auditAction: "notifications.deliveries.list",
    auditEntityType: "notification",
  },
  async ({ request }) => {
    const channel = (request.nextUrl.searchParams.get("channel") as "sms" | "email" | "in_app" | null) ?? undefined;
    const status =
      (request.nextUrl.searchParams.get("status") as "queued" | "delivered" | "failed" | null) ?? undefined;
    const relatedEntityType = request.nextUrl.searchParams.get("relatedEntityType") ?? undefined;
    const relatedEntityId = request.nextUrl.searchParams.get("relatedEntityId") ?? undefined;

    return ok(listNotifications({ channel, status, relatedEntityType, relatedEntityId }));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "notifications:write",
    requireMfa: true,
    auditAction: "notifications.delivery.send",
    auditEntityType: "notification",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      channel: "sms" | "email" | "in_app";
      target: string;
      message: string;
      relatedEntityType: string;
      relatedEntityId: string;
      queuedOnly: boolean;
      retryNotificationId: string;
    }>;

    if (body.retryNotificationId) {
      return ok(retryNotification(body.retryNotificationId));
    }

    if (!body.channel || !body.target || !body.message || !body.relatedEntityType || !body.relatedEntityId) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "channel, target, message, relatedEntityType and relatedEntityId are required",
      );
    }

    if (body.queuedOnly) {
      return ok(
        queueNotification({
          channel: body.channel,
          target: body.target,
          message: body.message,
          relatedEntityType: body.relatedEntityType,
          relatedEntityId: body.relatedEntityId,
        }),
        { status: 201 },
      );
    }

    return ok(
      sendNotification({
        channel: body.channel,
        target: body.target,
        message: body.message,
        relatedEntityType: body.relatedEntityType,
        relatedEntityId: body.relatedEntityId,
      }),
      { status: 201 },
    );
  },
);
