import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteOrder, findOrderById, OrderPriority, OrderStatus, updateOrder } from "@/lib/modules/orders/service";

function getId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Order id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  { permission: "orders:read", auditAction: "orders.read", auditEntityType: "order" },
  async ({ request }) => {
    const order = findOrderById(getId(request.nextUrl.pathname));
    if (!order) {
      throw new ApiError(404, "NOT_FOUND", "Order not found");
    }

    return ok(order);
  },
);

export const PATCH = withProtectedRoute(
  { permission: "orders:write", requireMfa: true, auditAction: "orders.update", auditEntityType: "order" },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      patientId: string;
      orderingPhysician: string;
      priority: OrderPriority;
      panelCode: string;
      notes: string;
      status: OrderStatus;
    }>;

    return ok(updateOrder(getId(request.nextUrl.pathname), body));
  },
);

export const DELETE = withProtectedRoute(
  { permission: "orders:write", requireMfa: true, auditAction: "orders.delete", auditEntityType: "order" },
  async ({ request }) => ok(deleteOrder(getId(request.nextUrl.pathname))),
);
