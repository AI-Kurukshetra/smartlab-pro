import { Role } from "@/lib/core/auth/types";

export type AuditEvent = {
  eventId: string;
  occurredAt: string;
  actorUserId: string;
  actorRole: Role;
  actionType: string;
  entityType: string;
  entityId: string;
  correlationId: string;
  beforeSnapshot?: unknown;
  afterSnapshot?: unknown;
};

export type AppendAuditInput = Omit<AuditEvent, "eventId">;
