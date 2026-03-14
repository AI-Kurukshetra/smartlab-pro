import { AppendAuditInput, AuditEvent } from "@/lib/core/audit/types";

const auditEvents: AuditEvent[] = [];

export function appendAuditEvent(input: AppendAuditInput): AuditEvent {
  const event: AuditEvent = {
    ...input,
    eventId: crypto.randomUUID(),
  };

  auditEvents.push(event);
  return event;
}

export function listAuditEvents(limit = 100): AuditEvent[] {
  return auditEvents.slice(-limit).reverse();
}
