import { ApiError } from "@/lib/core/api/errors";

export type LabSite = {
  id: string;
  code: string;
  name: string;
  timezone: string;
  active: boolean;
  createdAt: string;
};

export type SiteConfig = {
  siteId: string;
  portalReleaseDelayHours: number;
  criticalResultRequiresManualRelease: boolean;
  defaultReportChannel: "email" | "sms" | "in_app";
  updatedAt: string;
};

const sites: LabSite[] = [
  {
    id: "site-hq",
    code: "HQ",
    name: "SmartLab Central Laboratory",
    timezone: "Asia/Kolkata",
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "site-branch1",
    code: "BR1",
    name: "SmartLab Collection Center - West",
    timezone: "Asia/Kolkata",
    active: true,
    createdAt: new Date().toISOString(),
  },
];

const siteConfigs: SiteConfig[] = [];

function ensureSite(siteId: string): LabSite {
  const site = sites.find((item) => item.id === siteId);
  if (!site) {
    throw new ApiError(404, "NOT_FOUND", "Site not found");
  }

  return site;
}

export function findSiteById(siteId: string): LabSite | null {
  return sites.find((site) => site.id === siteId) ?? null;
}

export function listSites(activeOnly?: boolean): LabSite[] {
  return sites.filter((site) => (activeOnly ? site.active : true));
}

export function createSite(input: {
  code: string;
  name: string;
  timezone: string;
  active?: boolean;
}): LabSite {
  const duplicate = sites.find((site) => site.code.toLowerCase() === input.code.toLowerCase());
  if (duplicate) {
    throw new ApiError(409, "CONFLICT", "Site with this code already exists");
  }

  const site: LabSite = {
    id: crypto.randomUUID(),
    code: input.code,
    name: input.name,
    timezone: input.timezone,
    active: input.active ?? true,
    createdAt: new Date().toISOString(),
  };

  sites.push(site);
  return site;
}

export function updateSite(siteId: string, input: Partial<{ name: string; timezone: string; active: boolean }>): LabSite {
  const site = ensureSite(siteId);
  site.name = input.name ?? site.name;
  site.timezone = input.timezone ?? site.timezone;
  site.active = input.active ?? site.active;
  return site;
}

export function getSiteConfig(siteId: string): SiteConfig {
  ensureSite(siteId);

  const existing = siteConfigs.find((config) => config.siteId === siteId);
  if (existing) {
    return existing;
  }

  const config: SiteConfig = {
    siteId,
    portalReleaseDelayHours: 24,
    criticalResultRequiresManualRelease: true,
    defaultReportChannel: "email",
    updatedAt: new Date().toISOString(),
  };

  siteConfigs.push(config);
  return config;
}

export function updateSiteConfig(input: {
  siteId: string;
  portalReleaseDelayHours?: number;
  criticalResultRequiresManualRelease?: boolean;
  defaultReportChannel?: "email" | "sms" | "in_app";
}): SiteConfig {
  const config = getSiteConfig(input.siteId);

  if (input.portalReleaseDelayHours !== undefined) {
    if (!Number.isInteger(input.portalReleaseDelayHours) || input.portalReleaseDelayHours < 0) {
      throw new ApiError(400, "VALIDATION_ERROR", "portalReleaseDelayHours must be an integer >= 0");
    }

    config.portalReleaseDelayHours = input.portalReleaseDelayHours;
  }

  if (input.criticalResultRequiresManualRelease !== undefined) {
    config.criticalResultRequiresManualRelease = input.criticalResultRequiresManualRelease;
  }

  if (input.defaultReportChannel !== undefined) {
    config.defaultReportChannel = input.defaultReportChannel;
  }

  config.updatedAt = new Date().toISOString();
  return config;
}