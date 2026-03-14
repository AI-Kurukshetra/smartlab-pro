import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { findUserById, updateUser } from "@/lib/modules/users/service";

export const GET = withProtectedRoute(
  { auditAction: "profile.view", auditEntityType: "user" },
  async ({ session }) => {
    const user = findUserById(session.userId);
    if (!user) {
      throw new ApiError(404, "NOT_FOUND", "User profile not found");
    }
    return ok(user);
  },
);

export const PATCH = withProtectedRoute(
  { auditAction: "profile.update", auditEntityType: "user" },
  async ({ request, session }) => {
    const body = (await request.json()) as Partial<{
      fullName: string;
      email: string;
      password: string;
    }>;

    const updated = updateUser(session.userId, {
      ...(body.fullName ? { fullName: body.fullName } : {}),
      ...(body.email ? { email: body.email } : {}),
      ...(body.password ? { password: body.password } : {}),
    });

    return ok(updated);
  },
);
