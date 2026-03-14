import { ApiError } from "@/lib/core/api/errors";
import { listResults } from "@/lib/modules/results/service";
import { listReports } from "@/lib/modules/reports/service";
import { getSiteConfig } from "@/lib/modules/sites/service";

export type PortalReleaseStatus = "scheduled" | "released" | "blocked";

export type PortalReleaseRecord = {
  id: string;
  reportId: string;
  patientId: string;
  siteId: string;
  status: PortalReleaseStatus;
  releaseAt: string;
  blockedReason?: string;
  clinicalReviewCompleted: boolean;
  createdAt: string;
  updatedAt: string;
};

const portalReleases: PortalReleaseRecord[] = [];

export function listPortalReleases(filters?: {
  patientId?: string;
  siteId?: string;
  status?: PortalReleaseStatus;
}): PortalReleaseRecord[] {
  return portalReleases.filter((release) => {
    if (filters?.patientId && release.patientId !== filters.patientId) {
      return false;
    }

    if (filters?.siteId && release.siteId !== filters.siteId) {
      return false;
    }

    if (filters?.status && release.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function schedulePortalRelease(input: {
  reportId: string;
  siteId: string;
  releaseAt?: string;
  clinicalReviewCompleted?: boolean;
}): PortalReleaseRecord {
  const report = listReports().find((item) => item.id === input.reportId);
  if (!report) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }

  if (report.status !== "released") {
    throw new ApiError(400, "VALIDATION_ERROR", "Report must be released before portal scheduling");
  }

  const config = getSiteConfig(input.siteId);
  const delayMs = config.portalReleaseDelayHours * 60 * 60 * 1000;
  const defaultReleaseAt = new Date(Date.now() + delayMs).toISOString();
  const releaseAt = input.releaseAt ?? defaultReleaseAt;

  const reportResults = listResults({ orderId: report.orderId });
  const hasCritical = reportResults.some((result) => result.critical);
  const clinicalReviewCompleted = input.clinicalReviewCompleted ?? false;

  let status: PortalReleaseStatus = "scheduled";
  let blockedReason: string | undefined;

  if (hasCritical && config.criticalResultRequiresManualRelease && !clinicalReviewCompleted) {
    status = "blocked";
    blockedReason = "Critical results require manual clinical review before portal release";
  }

  const existing = portalReleases.find((item) => item.reportId === input.reportId && item.siteId === input.siteId);
  if (existing) {
    existing.releaseAt = releaseAt;
    existing.status = status;
    existing.clinicalReviewCompleted = clinicalReviewCompleted;
    existing.blockedReason = blockedReason;
    existing.updatedAt = new Date().toISOString();
    return existing;
  }

  const record: PortalReleaseRecord = {
    id: crypto.randomUUID(),
    reportId: report.id,
    patientId: report.patientId,
    siteId: input.siteId,
    status,
    releaseAt,
    ...(blockedReason ? { blockedReason } : {}),
    clinicalReviewCompleted,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  portalReleases.push(record);
  return record;
}

export function publishPortalRelease(releaseId: string): PortalReleaseRecord {
  const release = portalReleases.find((item) => item.id === releaseId);
  if (!release) {
    throw new ApiError(404, "NOT_FOUND", "Portal release not found");
  }

  if (release.status === "blocked") {
    throw new ApiError(400, "VALIDATION_ERROR", release.blockedReason ?? "Portal release is blocked");
  }

  const now = Date.now();
  const scheduled = new Date(release.releaseAt).getTime();
  if (Number.isFinite(scheduled) && scheduled > now) {
    throw new ApiError(400, "VALIDATION_ERROR", "Release is scheduled for a future time");
  }

  release.status = "released";
  release.updatedAt = new Date().toISOString();
  return release;
}
