import { ApiError } from "@/lib/core/api/errors";

export type OrderPriority = "routine" | "urgent" | "stat";
export type OrderStatus = "created" | "in_process" | "completed";

export type TestOrder = {
  id: string;
  patientId: string;
  orderingPhysician: string;
  priority: OrderPriority;
  panelCode: string;
  notes?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateOrderInput = {
  patientId: string;
  orderingPhysician: string;
  priority: OrderPriority;
  panelCode: string;
  notes?: string;
};

export type UpdateOrderInput = Partial<CreateOrderInput & { status: OrderStatus }>;

const now = new Date().toISOString();
const orders: TestOrder[] = [
  {
    id: "20000000-0000-0000-0000-000000000001",
    patientId: "10000000-0000-0000-0000-000000000001",
    orderingPhysician: "Dr. Sharma",
    priority: "routine",
    panelCode: "CMP",
    status: "created",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "20000000-0000-0000-0000-000000000002",
    patientId: "10000000-0000-0000-0000-000000000002",
    orderingPhysician: "Dr. Iyer",
    priority: "urgent",
    panelCode: "CBC",
    status: "in_process",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "20000000-0000-0000-0000-000000000003",
    patientId: "10000000-0000-0000-0000-000000000003",
    orderingPhysician: "Dr. Reddy",
    priority: "stat",
    panelCode: "LFT",
    notes: "Liver function follow-up",
    status: "created",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "20000000-0000-0000-0000-000000000004",
    patientId: "10000000-0000-0000-0000-000000000004",
    orderingPhysician: "Dr. Kapoor",
    priority: "routine",
    panelCode: "TSH",
    notes: "Thyroid screening",
    status: "in_process",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "20000000-0000-0000-0000-000000000005",
    patientId: "10000000-0000-0000-0000-000000000005",
    orderingPhysician: "Dr. Sharma",
    priority: "urgent",
    panelCode: "CRP",
    notes: "Inflammatory marker",
    status: "completed",
    createdAt: now,
    updatedAt: now,
  },
];

export function listOrders(filters?: { patientId?: string }): TestOrder[] {
  return orders.filter((order) => {
    if (filters?.patientId && order.patientId !== filters.patientId) {
      return false;
    }

    return true;
  });
}

export function findOrderById(id: string): TestOrder | null {
  return orders.find((order) => order.id === id) ?? null;
}

export function createOrder(input: CreateOrderInput): TestOrder {
  const current = new Date().toISOString();
  const order: TestOrder = {
    id: crypto.randomUUID(),
    patientId: input.patientId,
    orderingPhysician: input.orderingPhysician,
    priority: input.priority,
    panelCode: input.panelCode,
    ...(input.notes ? { notes: input.notes } : {}),
    status: "created",
    createdAt: current,
    updatedAt: current,
  };

  orders.push(order);
  return order;
}

export function updateOrder(orderId: string, input: UpdateOrderInput): TestOrder {
  const order = findOrderById(orderId);

  if (!order) {
    throw new ApiError(404, "NOT_FOUND", "Order not found");
  }

  order.patientId = input.patientId ?? order.patientId;
  order.orderingPhysician = input.orderingPhysician ?? order.orderingPhysician;
  order.priority = input.priority ?? order.priority;
  order.panelCode = input.panelCode ?? order.panelCode;
  order.notes = input.notes ?? order.notes;
  order.status = input.status ?? order.status;
  order.updatedAt = new Date().toISOString();
  return order;
}

export function deleteOrder(orderId: string): { deleted: true; id: string } {
  const index = orders.findIndex((order) => order.id === orderId);

  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Order not found");
  }

  orders.splice(index, 1);
  return { deleted: true, id: orderId };
}

export function updateOrderStatus(orderId: string, status: OrderStatus): TestOrder {
  return updateOrder(orderId, { status });
}
