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
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Site = {
  id: string;
  code: string;
  name: string;
  timezone: string;
  active: boolean;
  createdAt: string;
};

type SiteConfig = {
  siteId: string;
  portalReleaseDelayHours: number;
  criticalResultRequiresManualRelease: boolean;
  defaultReportChannel: "email" | "sms" | "in_app";
  updatedAt: string;
};

export default function SiteDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [site, setSite] = useState<Site | null>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);

  const [configForm, setConfigForm] = useState({
    portalReleaseDelayHours: "24",
    criticalResultRequiresManualRelease: true,
    defaultReportChannel: "email" as "email" | "sms" | "in_app",
  });

  useEffect(() => {
    Promise.all([
      apiRequest<Site>(`/api/v1/sites/${params.id}`),
      apiRequest<SiteConfig>(`/api/v1/sites/${params.id}/config`),
    ])
      .then(([siteRes, configRes]) => {
        setSite(siteRes.data);
        setConfig(configRes.data);
        setConfigForm({
          portalReleaseDelayHours: String(configRes.data.portalReleaseDelayHours),
          criticalResultRequiresManualRelease: configRes.data.criticalResultRequiresManualRelease,
          defaultReportChannel: configRes.data.defaultReportChannel,
        });
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const saveConfig = async (event: FormEvent) => {
    event.preventDefault();
    setSavingConfig(true);

    try {
      const res = await apiRequest<SiteConfig>(`/api/v1/sites/${params.id}/config`, {
        method: "PATCH",
        body: {
          portalReleaseDelayHours: Number(configForm.portalReleaseDelayHours),
          criticalResultRequiresManualRelease: configForm.criticalResultRequiresManualRelease,
          defaultReportChannel: configForm.defaultReportChannel,
        },
      });
      setConfig(res.data);
      push("Config updated", "Site configuration has been saved.", "success");
    } catch (e) {
      push("Update failed", (e as Error).message, "error");
    } finally {
      setSavingConfig(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Site Details" subtitle="Loading site information…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <PageSection
      title="Site Details"
      subtitle="View site information and manage configuration settings."
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/sites")}>
          ← Back
        </Button>
      }
    >
      <ErrorText message={error} />

      {site && (
        <>
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-[var(--color-muted)]">Code</p>
                <p className="font-medium">{site.code}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Name</p>
                <p className="font-medium">{site.name}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Timezone</p>
                <p className="font-medium">{site.timezone}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-muted)]">Status</p>
                <Badge tone={site.active ? "success" : "warning"}>
                  {site.active ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </Card>

          {config && (
            <Card className="mt-4 p-5">
              <h3 className="text-sm font-semibold mb-3">Site Configuration</h3>
              <form className="grid gap-4 sm:grid-cols-3" onSubmit={saveConfig}>
                <Field label="Portal Release Delay (hours)">
                  <Input
                    type="number"
                    min={0}
                    value={configForm.portalReleaseDelayHours}
                    onChange={(e) => setConfigForm((p) => ({ ...p, portalReleaseDelayHours: e.target.value }))}
                    required
                  />
                </Field>
                <Field label="Critical Requires Manual Release">
                  <Select
                    value={String(configForm.criticalResultRequiresManualRelease)}
                    onChange={(e) =>
                      setConfigForm((p) => ({
                        ...p,
                        criticalResultRequiresManualRelease: e.target.value === "true",
                      }))
                    }
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </Select>
                </Field>
                <Field label="Default Report Channel">
                  <Select
                    value={configForm.defaultReportChannel}
                    onChange={(e) =>
                      setConfigForm((p) => ({
                        ...p,
                        defaultReportChannel: e.target.value as typeof configForm.defaultReportChannel,
                      }))
                    }
                  >
                    <option value="email">Email</option>
                    <option value="sms">SMS</option>
                    <option value="in_app">In-App</option>
                  </Select>
                </Field>
                <div className="sm:col-span-3">
                  <Button type="submit" size="sm" disabled={savingConfig}>
                    {savingConfig ? "Saving…" : "Save Configuration"}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="mt-4 flex gap-2">
            <Link href={`/sites/${params.id}/edit`}>
              <Button>Edit Site</Button>
            </Link>
          </div>
        </>
      )}
    </PageSection>
  );
}
