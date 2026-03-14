"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";
import { Badge } from "@/components/ui/badge";

type Site = { id: string; code: string; name: string; timezone: string; active: boolean };

export default function SitesPage() {
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [error, setError] = useState<string>();

  useEffect(() => {
    apiRequest<Site[]>("/api/v1/sites")
      .then((res) => setSites(res.data))
      .catch((e) => setError((e as Error).message));
  }, []);

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Multi-Site Management</p>
        <p className="mt-1 text-xs text-blue-700">Configure laboratory locations with individual timezone and operational settings. Manage portal release policies and reporting channels for each site independently.</p>
      </div>

      <PageSection
        title="Sites (Labs)"
        subtitle="Manage multi-location lab entities."
        actions={
          <Button size="sm" onClick={() => router.push("/sites/create")}>
            + Add Site
          </Button>
        }
      >
        <ErrorText message={error} />
        <DataTable
          columns={["Code", "Name", "Timezone", "Status", "Actions"]}
          rows={sites.map((site) => [
            site.code,
            site.name,
            site.timezone,
            <Badge key={`s-${site.id}`} tone={site.active ? "success" : "warning"}>
              {site.active ? "Active" : "Inactive"}
            </Badge>,
            <span key={`a-${site.id}`} className="flex gap-2">
              <Link href={`/sites/${site.id}`}>
                <Button size="sm" variant="secondary">View</Button>
              </Link>
              <Link href={`/sites/${site.id}/edit`}>
                <Button size="sm" variant="secondary">Edit</Button>
              </Link>
            </span>,
          ])}
          emptyMessage="No sites available."
        />
      </PageSection>
    </div>
  );
}