"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { ErrorText } from "@/components/domain/error-text";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/table";
import { Spinner } from "@/components/ui/spinner";

type User = { id: string; email: string; role: string; status: "active" | "disabled" };

const roleTone: Record<string, "default" | "success" | "warning" | "error" | "info" | "purple"> = {
  lab_admin: "purple",
  compliance_officer: "info",
  pathologist: "success",
  technologist: "default",
  phlebotomist: "warning",
};

export default function UsersPage() {
  const [items, setItems] = useState<User[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<User[]>("/api/v1/users")
      .then((res) => setItems(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageSection
      title="Users"
      subtitle="Manage user accounts and role assignments"
      actions={
        <Link href="/users/create"><Button size="sm">+ Add User</Button></Link>
      }
    >
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">User Management</p>
        <p className="mt-1 text-xs text-blue-700">Administer user accounts with role-based access control. Assign roles like Lab Admin, Pathologist, Technologist, and Compliance Officer to control module access and permissions.</p>
      </div>

      <ErrorText message={error} />
      {loading ? (
        <div className="flex items-center justify-center py-12"><Spinner /></div>
      ) : (
        <DataTable
          columns={["Email", "Role", "Status", "Actions"]}
          rows={items.map((item) => [
            <span key={`${item.id}-e`} className="font-medium">{item.email}</span>,
            <Badge key={`${item.id}-r`} tone={roleTone[item.role] ?? "default"}>{item.role.replace(/_/g, " ")}</Badge>,
            <Badge key={`${item.id}-s`} tone={item.status === "active" ? "success" : "warning"}>{item.status}</Badge>,
            <div key={`${item.id}-a`} className="flex gap-2">
              <Link href={`/users/${item.id}`}><Button variant="secondary" size="sm">View</Button></Link>
              <Link href={`/users/${item.id}/edit`}><Button variant="ghost" size="sm">Edit</Button></Link>
            </div>,
          ])}
          emptyMessage="No users found."
        />
      )}
    </PageSection>
  );
}
