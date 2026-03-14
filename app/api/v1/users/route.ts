import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { Role } from "@/lib/core/auth/types";
import { createUser, listUsers } from "@/lib/modules/users/service";

const ROLES: Role[] = [
  "lab_admin",
  "pathologist",
  "lab_technician",
  "phlebotomist",
  "compliance_officer",
  "read_only",
];

export const GET = withProtectedRoute(
  {
    permission: "users:read",
    auditAction: "users.list",
    auditEntityType: "user",
  },
  async () => {
    return ok(listUsers());
  },
);

export const POST = withProtectedRoute(
  {
    permission: "users:write",
    auditAction: "users.create",
    auditEntityType: "user",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      email: string;
      role: Role;
      fullName: string;
      password: string;
    }>;

    if (!body.email || !body.role) {
      throw new ApiError(400, "VALIDATION_ERROR", "email and role are required");
    }

    if (!ROLES.includes(body.role)) {
      throw new ApiError(400, "VALIDATION_ERROR", "Invalid role");
    }

    const user = createUser({
      email: body.email,
      role: body.role,
      fullName: body.fullName,
      password: body.password,
    });
    return ok(user, { status: 201 });
  },
);
