import { getEnvConfig } from "@/lib/core/config/env";

type HealthStatus = "ok" | "degraded";

export type HealthReport = {
  service: string;
  status: HealthStatus;
  timestamp: string;
  checks: Array<{ name: string; status: HealthStatus; details?: string }>;
};

export function getHealthReport(): HealthReport {
  const env = getEnvConfig();

  return {
    service: env.appName,
    status: "ok",
    timestamp: new Date().toISOString(),
    checks: [
      {
        name: "runtime",
        status: "ok",
        details: `node_env=${env.nodeEnv}`,
      },
    ],
  };
}
