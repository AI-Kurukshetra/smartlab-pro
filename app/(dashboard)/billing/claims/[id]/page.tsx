"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Claim = {
  id: string;
  invoiceId: string;
  payer: string;
  status: "queued" | "submitted" | "accepted" | "rejected";
  submittedAt?: string;
  adjudicatedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
};

type Invoice = {
  id: string;
  patientId: string;
  totalAmount: number;
  status: string;
};

type Patient = { id: string; fullName: string };

const statusTone: Record<string, "default" | "info" | "success" | "warning" | "error"> = {
  queued: "default",
  submitted: "info",
  accepted: "success",
  rejected: "error",
};

export default function ClaimDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [claim, setClaim] = useState<Claim | null>(null);
  const [invoiceLabel, setInvoiceLabel] = useState<string>("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<Claim>(`/api/v1/billing/claims/${params.id}`)
      .then(async (res) => {
        setClaim(res.data);

        try {
          const [invoicesRes, patientsRes] = await Promise.all([
            apiRequest<Invoice[]>("/api/v1/billing/invoices", { query: { page: 1, pageSize: 200 } }),
            apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 200 } }).catch(
              () => ({ data: [] as Patient[] }),
            ),
          ]);
          const inv = invoicesRes.data.find((i) => i.id === res.data.invoiceId);
          if (inv) {
            const patient = patientsRes.data.find((p) => p.id === inv.patientId);
            setInvoiceLabel(
              patient
                ? `${patient.fullName} — $${inv.totalAmount.toFixed(2)}`
                : `$${inv.totalAmount.toFixed(2)}`,
            );
          } else {
            setInvoiceLabel(res.data.invoiceId.slice(0, 8) + "…");
          }
        } catch {
          setInvoiceLabel(res.data.invoiceId.slice(0, 8) + "…");
        }
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const submitClaim = async () => {
    setSubmitting(true);
    try {
      const res = await apiRequest<Claim>(`/api/v1/billing/claims/${params.id}/submit`, {
        method: "PATCH",
      });
      setClaim(res.data);
      push("Claim submitted", "Claim has been submitted to the payer.", "success");
    } catch (e) {
      push("Submit failed", (e as Error).message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Claim Details" subtitle="Loading claim…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Claim Details"
      subtitle="View claim information and submit queued claims to the payer."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/billing")}>
          ← Back
        </Button>
      }
    >
      <ErrorText message={error} />

      {claim && (
        <>
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-[var(--color-muted)]">Invoice</p>
                <p className="font-medium">{invoiceLabel}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Payer</p>
                <p className="font-medium">{claim.payer}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Status</p>
                <Badge tone={statusTone[claim.status] ?? "default"}>
                  {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                </Badge>
              </div>
              {claim.submittedAt && (
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Submitted At</p>
                  <p className="font-medium">{new Date(claim.submittedAt).toLocaleString()}</p>
                </div>
              )}
            </div>
          </Card>

          {claim.rejectionReason && (
            <Card className="mt-4 border-rose-200 bg-rose-50 p-5">
              <p className="text-sm font-medium text-rose-900">Rejection Reason</p>
              <p className="mt-1 text-sm text-rose-700">{claim.rejectionReason}</p>
            </Card>
          )}

          <Card className="mt-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--color-muted)]">Created At</p>
                <p className="font-medium">{new Date(claim.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Last Updated</p>
                <p className="font-medium">{new Date(claim.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </Card>

          {claim.status === "queued" && (
            <div className="mt-4">
              <Button onClick={submitClaim} disabled={submitting}>
                {submitting ? "Submitting…" : "Submit Claim"}
              </Button>
            </div>
          )}
        </>
      )}
    </PageSection>
  );
}
