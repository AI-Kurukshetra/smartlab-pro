import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { Role } from "@/lib/core/auth/types";
import { deleteUser, findUserById, ManagedUserStatus, updateUser } from "@/lib/modules/users/service";

const ROLES: Role[] = ["lab_admin", "pathologist", "lab_technician", "phlebotomist", "compliance_officer", "read_only"];

function getId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "User id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  { permission: "users:read", requireMfa: true, auditAction: "users.read", auditEntityType: "user" },
  async ({ request }) => {
    const user = findUserById(getId(request.nextUrl.pathname));
    if (!user) {
      throw new ApiError(404, "NOT_FOUND", "User not found");
    }

    return ok(user);
  },
);

export const PATCH = withProtectedRoute(
  { permission: "users:write", requireMfa: true, auditAction: "users.update", auditEntityType: "user" },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ email: string; role: Role; status: ManagedUserStatus }>;
    if (body.role && !ROLES.includes(body.role)) {
      throw new ApiError(400, "VALIDATION_ERROR", "Invalid role");
    }

    return ok(updateUser(getId(request.nextUrl.pathname), body));
  },
);

export const DELETE = withProtectedRoute(
  { permission: "users:write", requireMfa: true, auditAction: "users.delete", auditEntityType: "user" },
  async ({ request }) => ok(deleteUser(getId(request.nextUrl.pathname))),
);
