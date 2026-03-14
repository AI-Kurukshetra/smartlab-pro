"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/table";

type LineItem = {
  testCode: string;
  cptCode: string;
  description: string;
  amount: number;
};

type Invoice = {
  id: string;
  orderId: string;
  patientId: string;
  locationId: string;
  lineItems: LineItem[];
  totalAmount: number;
  status: "draft" | "issued" | "paid";
  createdAt: string;
  updatedAt: string;
};

type Patient = { id: string; fullName: string };
type Site = { id: string; code: string; name: string };

const statusTone: Record<string, "default" | "info" | "success" | "warning"> = {
  draft: "default",
  issued: "info",
  paid: "success",
};

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [patientName, setPatientName] = useState<string>("Unknown");
  const [locationName, setLocationName] = useState<string>("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Invoice>(`/api/v1/billing/invoices/${params.id}`)
      .then(async (res) => {
        setInvoice(res.data);

        const [patientsRes, sitesRes] = await Promise.all([
          apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 200 } }).catch(
            () => ({ data: [] as Patient[] }),
          ),
          apiRequest<Site[]>("/api/v1/sites").catch(() => ({ data: [] as Site[] })),
        ]);

        const patient = patientsRes.data.find((p) => p.id === res.data.patientId);
        if (patient) setPatientName(patient.fullName);

        const site = sitesRes.data.find((s) => s.id === res.data.locationId);
        if (site) setLocationName(`${site.name} (${site.code})`);
        else setLocationName(res.data.locationId);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <PageSection title="Invoice Details" subtitle="Loading invoice…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Invoice Details"
      subtitle="View invoice information, line items, and billing status."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/billing")}>
          ← Back
        </Button>
      }
    >
      <ErrorText message={error} />

      {invoice && (
        <>
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-[var(--color-muted)]">Patient</p>
                <p className="font-medium">{patientName}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Location</p>
                <p className="font-medium">{locationName}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Total Amount</p>
                <p className="font-medium text-lg">${invoice.totalAmount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Status</p>
                <Badge tone={statusTone[invoice.status] ?? "default"}>
                  {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="mt-4 p-5">
            <h3 className="text-sm font-semibold mb-3">Line Items</h3>
            <DataTable
              columns={["Test Code", "CPT Code", "Description", "Unit Price"]}
              rows={invoice.lineItems.map((item) => [
                item.testCode,
                item.cptCode,
                item.description,
                `$${item.amount.toFixed(2)}`,
              ])}
              emptyMessage="No line items."
            />
          </Card>

          <Card className="mt-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--color-muted)]">Created At</p>
                <p className="font-medium">{new Date(invoice.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Last Updated</p>
                <p className="font-medium">{new Date(invoice.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </Card>
        </>
      )}
    </PageSection>
  );
}
