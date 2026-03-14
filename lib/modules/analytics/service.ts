import { getInterfaceDashboard } from "@/lib/modules/integration/service";
import { listNotifications } from "@/lib/modules/notifications/service";
import { getInventoryAlerts, listInventoryItems } from "@/lib/modules/inventory/service";
import { listClaims, listInvoices } from "@/lib/modules/billing/service";
import { getQcDashboard } from "@/lib/modules/qc/service";
import { listResults } from "@/lib/modules/results/service";
import { listReports } from "@/lib/modules/reports/service";

export function getEnterpriseAnalytics(input?: { locationId?: string }) {
  const inventory = listInventoryItems({ ...(input?.locationId ? { locationId: input.locationId } : {}) });
  const inventoryAlerts = getInventoryAlerts();
  const invoices = listInvoices({ ...(input?.locationId ? { locationId: input.locationId } : {}) });
  const claims = listClaims();
  const reportCount = listReports().length;
  const notificationCount = listNotifications().length;
  const qc = getQcDashboard(listResults());
  const integration = getInterfaceDashboard();

  const totalRevenue = invoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  const acceptedClaims = claims.filter((claim) => claim.status === "accepted").length;

  return {
    generatedAt: new Date().toISOString(),
    operational: {
      inventoryItemCount: inventory.length,
      lowStockCount: inventoryAlerts.lowStock.length,
      expiringSoonCount: inventoryAlerts.expiringSoon.length,
      interfaceProcessed: integration.totals.processed,
      interfaceFailures: integration.totals.failed + integration.totals.deadLetter,
    },
    adoption: {
      reportCount,
      notificationCount,
      qcMeasurements: qc.summary.totalMeasurements,
    },
    quality: {
      qcInControlRate: qc.summary.controlRate,
      qcOutOfControlCount: qc.summary.outOfControl,
    },
    business: {
      invoiceCount: invoices.length,
      totalRevenue,
      claimsCount: claims.length,
      acceptedClaims,
    },
  };
}
