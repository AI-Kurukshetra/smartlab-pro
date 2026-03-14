import { listOrders } from "@/lib/modules/orders/service";

export type BatchWorklist = {
  id: string;
  createdAt: string;
  criteria: {
    priority?: "routine" | "urgent" | "stat";
    panelCode?: string;
  };
  orderIds: string[];
};

const worklists: BatchWorklist[] = [];

export function generateWorklist(criteria: { priority?: "routine" | "urgent" | "stat"; panelCode?: string }): BatchWorklist {
  const selected = listOrders().filter((order) => {
    if (criteria.priority && order.priority !== criteria.priority) {
      return false;
    }

    if (criteria.panelCode && order.panelCode !== criteria.panelCode) {
      return false;
    }

    return order.status !== "completed";
  });

  const worklist: BatchWorklist = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    criteria,
    orderIds: selected.map((order) => order.id),
  };

  worklists.push(worklist);
  return worklist;
}

export function listWorklists(): BatchWorklist[] {
  return [...worklists].reverse();
}
