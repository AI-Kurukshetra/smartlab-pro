import { ApiError } from "@/lib/core/api/errors";

export type NotificationChannel = "sms" | "email" | "in_app";
export type NotificationStatus = "queued" | "delivered" | "failed";

export type NotificationEvent = {
  id: string;
  channel: NotificationChannel;
  provider: string;
  target: string;
  message: string;
  status: NotificationStatus;
  delivered: boolean;
  deliveredAt?: string;
  failureReason?: string;
  relatedEntityType: string;
  relatedEntityId: string;
  createdAt: string;
};

const notifications: NotificationEvent[] = [];

function providerForChannel(channel: NotificationChannel): string {
  if (channel === "sms") {
    return "twilio";
  }

  if (channel === "email") {
    return "sendgrid";
  }

  return "in_app";
}

export function sendNotification(input: {
  channel: NotificationChannel;
  target: string;
  message: string;
  relatedEntityType: string;
  relatedEntityId: string;
}): NotificationEvent {
  const provider = providerForChannel(input.channel);
  const shouldFail = input.target.toLowerCase().includes("fail");

  const event: NotificationEvent = {
    id: crypto.randomUUID(),
    channel: input.channel,
    provider,
    target: input.target,
    message: input.message,
    status: shouldFail ? "failed" : "delivered",
    delivered: !shouldFail,
    ...(shouldFail ? { failureReason: "Simulated provider failure" } : { deliveredAt: new Date().toISOString() }),
    relatedEntityType: input.relatedEntityType,
    relatedEntityId: input.relatedEntityId,
    createdAt: new Date().toISOString(),
  };

  notifications.push(event);
  return event;
}

export function queueNotification(input: {
  channel: NotificationChannel;
  target: string;
  message: string;
  relatedEntityType: string;
  relatedEntityId: string;
}): NotificationEvent {
  const event: NotificationEvent = {
    id: crypto.randomUUID(),
    channel: input.channel,
    provider: providerForChannel(input.channel),
    target: input.target,
    message: input.message,
    status: "queued",
    delivered: false,
    relatedEntityType: input.relatedEntityType,
    relatedEntityId: input.relatedEntityId,
    createdAt: new Date().toISOString(),
  };

  notifications.push(event);
  return event;
}

export function listNotifications(filters?: {
  relatedEntityType?: string;
  relatedEntityId?: string;
  channel?: NotificationChannel;
  status?: NotificationStatus;
}): NotificationEvent[] {
  return notifications.filter((notification) => {
    if (filters?.relatedEntityType && notification.relatedEntityType !== filters.relatedEntityType) {
      return false;
    }

    if (filters?.relatedEntityId && notification.relatedEntityId !== filters.relatedEntityId) {
      return false;
    }

    if (filters?.channel && notification.channel !== filters.channel) {
      return false;
    }

    if (filters?.status && notification.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function retryNotification(notificationId: string): NotificationEvent {
  const notification = notifications.find((item) => item.id === notificationId);
  if (!notification) {
    throw new ApiError(404, "NOT_FOUND", "Notification not found");
  }

  if (notification.status === "delivered") {
    return notification;
  }

  const shouldFail = notification.target.toLowerCase().includes("fail");
  notification.status = shouldFail ? "failed" : "delivered";
  notification.delivered = !shouldFail;
  notification.failureReason = shouldFail ? "Simulated provider failure" : undefined;
  notification.deliveredAt = shouldFail ? undefined : new Date().toISOString();
  return notification;
}
