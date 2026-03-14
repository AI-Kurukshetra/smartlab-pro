"use client";

import { useEffect, useState, useCallback } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { DataTable } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type User = { id: string; email: string; fullName: string; role: string };

type AuditEvent = {
  eventId: string;
  occurredAt: string;
  actorUserId: string;
  actorRole: string;
  actionType: string;
  entityType: string;
  entityId: string;
  correlationId: string;
};

const ACTION_TYPES = ["create", "update", "delete", "read", "approve", "login"] as const;

const actionTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  create: "success",
  update: "info",
  delete: "error",
  read: "default",
  approve: "purple",
  login: "info",
};

function userDisplayName(userId: string, userMap: Map<string, User>): string {
  const user = userMap.get(userId);
  return user ? user.email : userId;
}

export default function AuditPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [userMap, setUserMap] = useState<Map<string, User>>(new Map());
  const [items, setItems] = useState<AuditEvent[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  const [selectedUser, setSelectedUser] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  useEffect(() => {
    apiRequest<User[]>("/api/v1/users")
      .then((result) => {
        setUsers(result.data);
        const map = new Map<string, User>();
        for (const u of result.data) map.set(u.id, u);
        setUserMap(map);
      })
      .catch(() => {});
  }, []);

  const fetchEvents = useCallback(() => {
    setLoading(true);
    setError(undefined);

    const query: Record<string, string | undefined> = {};
    if (selectedUser) query.userId = selectedUser;
    if (dateFrom) query.from = dateFrom;
    if (dateTo) query.to = dateTo;
    if (actionFilter) query.actionType = actionFilter;

    apiRequest<AuditEvent[]>("/api/v1/audit/events", { query })
      .then((result) => setItems(result.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedUser, dateFrom, dateTo, actionFilter]);

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PageSection title="Audit Trail" subtitle="Immutable compliance event log for CLIA, CAP, and ISO 15189">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Audit Trail</p>
        <p className="mt-1 text-xs text-blue-700">
          Comprehensive activity logging for regulatory compliance. Every data access, modification,
          and system event is recorded with timestamps and user attribution for CLIA/CAP audit readiness.
        </p>
      </div>

      <Card className="mb-6 p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="User / Actor">
            <Select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
              <option value="">All Users</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.email} ({u.role})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="From Date">
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </Field>

          <Field label="To Date">
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </Field>

          <Field label="Action Type">
            <Select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
              <option value="">All Actions</option>
              {ACTION_TYPES.map((a) => (
                <option key={a} value={a}>
                  {a.charAt(0).toUpperCase() + a.slice(1)}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="mt-4 flex justify-end">
          <Button onClick={fetchEvents} disabled={loading}>
            {loading ? <Spinner size="sm" /> : null}
            Load
          </Button>
        </div>
      </Card>

      <ErrorText message={error} />

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <DataTable
          columns={["Timestamp", "User", "Role", "Action", "Entity Type", "Details"]}
          rows={items.map((item) => [
            <span key={`${item.eventId}-ts`} className="text-xs text-[var(--color-muted)] whitespace-nowrap">
              {new Date(item.occurredAt).toLocaleString()}
            </span>,
            <span key={`${item.eventId}-user`} className="text-xs font-medium">
              {userDisplayName(item.actorUserId, userMap)}
            </span>,
            <span key={`${item.eventId}-role`} className="text-xs capitalize">
              {item.actorRole.replace(/_/g, " ")}
            </span>,
            <Badge key={`${item.eventId}-act`} tone={actionTone[item.actionType.split(".")[0]] ?? "default"}>
              {item.actionType}
            </Badge>,
            <span key={`${item.eventId}-ent`} className="text-xs font-medium">
              {item.entityType}
            </span>,
            <span key={`${item.eventId}-det`} className="text-xs text-[var(--color-muted)]">
              {item.entityId}
            </span>,
          ])}
          emptyMessage="No audit events recorded yet."
        />
      )}
    </PageSection>
  );
}
