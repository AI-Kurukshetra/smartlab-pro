"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type InstrumentRecord = {
  id: string;
  code: string;
  name: string;
  department: string;
  model: string;
  vendor: string;
  status: "active" | "maintenance" | "inactive";
  bidirectional: boolean;
  lastSeenAt?: string;
  createdAt: string;
  updatedAt: string;
};

const statusLabel: Record<string, string> = {
  active: "Active",
  maintenance: "Maintenance",
  inactive: "Inactive",
};

const statusColor: Record<string, string> = {
  active: "text-[var(--color-success)]",
  maintenance: "text-[var(--color-warning)]",
  inactive: "text-[var(--color-error)]",
};

export default function InstrumentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [item, setItem] = useState<InstrumentRecord | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [newStatus, setNewStatus] = useState<InstrumentRecord["status"]>("active");
  const [changingStatus, setChangingStatus] = useState(false);

  useEffect(() => {
    apiRequest<InstrumentRecord>(`/api/v1/instruments/${params.id}`)
      .then((res) => {
        setItem(res.data);
        setNewStatus(res.data.status);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const remove = async () => {
    try {
      await apiRequest(`/api/v1/instruments/${params.id}`, { method: "DELETE" });
      push("Instrument deleted", "Instrument has been removed.", "success");
      router.push("/instruments");
    } catch (e) {
      push("Delete failed", (e as Error).message, "error");
    } finally {
      setConfirmDelete(false);
    }
  };

  const changeStatus = async (event: FormEvent) => {
    event.preventDefault();
    if (!item || newStatus === item.status) return;
    setChangingStatus(true);

    try {
      const res = await apiRequest<InstrumentRecord>(`/api/v1/instruments/${params.id}`, {
        method: "PATCH",
        body: { status: newStatus },
      });
      setItem(res.data);
      push("Status updated", `Instrument status changed to ${statusLabel[newStatus]}.`, "success");
    } catch (e) {
      push("Status change failed", (e as Error).message, "error");
    } finally {
      setChangingStatus(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Instrument Detail" subtitle="Loading instrument data…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Instrument Detail"
      subtitle="View instrument information, change status, or manage this record."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/instruments")}>
          ← Back
        </Button>
      }
    >
      <ErrorText message={error} />

      {item && (
        <>
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-xs text-[var(--color-muted)]">Code</p>
                <p className="font-medium">{item.code}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Name</p>
                <p className="font-medium">{item.name}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Department</p>
                <p className="font-medium">{item.department}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Model</p>
                <p className="font-medium">{item.model}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Vendor</p>
                <p className="font-medium">{item.vendor}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Status</p>
                <p className={`font-medium ${statusColor[item.status] ?? ""}`}>
                  {statusLabel[item.status] ?? item.status}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Bidirectional</p>
                <p className="font-medium">{item.bidirectional ? "Yes" : "No"}</p>
              </div>
              {item.lastSeenAt && (
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Last Seen</p>
                  <p className="font-medium">{new Date(item.lastSeenAt).toLocaleString()}</p>
                </div>
              )}
            </div>
          </Card>

          <Card className="mt-4 p-5">
            <h3 className="text-sm font-semibold mb-3">Change Status</h3>
            <form className="flex flex-wrap items-end gap-3" onSubmit={changeStatus}>
              <Field label="New Status">
                <Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as InstrumentRecord["status"])}
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </Field>
              <Button
                type="submit"
                size="sm"
                disabled={changingStatus || newStatus === item.status}
              >
                {changingStatus ? "Updating…" : "Apply"}
              </Button>
            </form>
          </Card>

          <div className="mt-4 flex gap-2">
            <Link href={`/instruments/${params.id}/edit`}>
              <Button>Edit</Button>
            </Link>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Delete
            </Button>
          </div>

          <Modal
            open={confirmDelete}
            title="Delete instrument"
            description="This action cannot be undone. The instrument will be permanently removed."
            onClose={() => setConfirmDelete(false)}
            onConfirm={remove}
            confirmLabel="Delete"
          />
        </>
      )}
    </PageSection>
  );
}
