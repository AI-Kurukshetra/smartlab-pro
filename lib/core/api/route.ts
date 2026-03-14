import { NextRequest } from "next/server";
import { ApiError, isApiError } from "@/lib/core/api/errors";
import { fail } from "@/lib/core/api/http";
import { appendAuditEvent } from "@/lib/core/audit/store";
import { getSession } from "@/lib/core/auth/session";
import { hasPermission, Permission } from "@/lib/core/auth/rbac";
import { requiresStepUpMfa } from "@/lib/core/auth/mfa";
import { isSessionStale } from "@/lib/core/auth/policies";
import { incrementCounter } from "@/lib/core/observability/metrics";
import { logInfo, logError } from "@/lib/core/observability/logger";

type RouteContext = {
  request: NextRequest;
  correlationId: string;
};

type AuthContext = RouteContext & {
  session: NonNullable<ReturnType<typeof getSession>>;
};

type RouteOptions = {
  permission?: Permission;
  requireMfa?: boolean;
  auditAction?: string;
  auditEntityType?: string;
};

const CORRELATION_ID_HEADER = "x-correlation-id";

function getCorrelationId(request: NextRequest): string {
  return request.headers.get(CORRELATION_ID_HEADER) ?? crypto.randomUUID();
}

function ensureAuthorized(
  request: NextRequest,
  permission?: Permission,
  requireMfa?: boolean,
): NonNullable<ReturnType<typeof getSession>> {
  const session = getSession(request);

  if (!session) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required");
  }

  if (isSessionStale(session.lastAuthenticatedAt)) {
    throw new ApiError(401, "UNAUTHORIZED", "Session expired");
  }

  if (permission && !hasPermission(session.role, permission)) {
    throw new ApiError(403, "FORBIDDEN", "Insufficient role permissions");
  }

  if (requireMfa && requiresStepUpMfa(session) && !session.mfaVerified) {
    throw new ApiError(403, "FORBIDDEN", "MFA verification required");
  }

  return session;
}

export function withPublicRoute(handler: (context: RouteContext) => Promise<Response>) {
  return async function route(request: NextRequest): Promise<Response> {
    const correlationId = getCorrelationId(request);
    incrementCounter("api.request.total");

    try {
      logInfo("api.request", {
        correlationId,
        method: request.method,
        pathname: request.nextUrl.pathname,
      });

      const response = await handler({ request, correlationId });
      response.headers.set(CORRELATION_ID_HEADER, correlationId);
      incrementCounter("api.request.success");
      return response;
    } catch (error) {
      incrementCounter("api.request.error");
      logError("api.error", {
        correlationId,
        pathname: request.nextUrl.pathname,
        method: request.method,
        error: error instanceof Error ? error.message : "Unknown error",
      });

      const apiError = isApiError(error)
        ? error
        : new ApiError(500, "INTERNAL_ERROR", "Unexpected server error");
      const response = fail(apiError, correlationId);
      response.headers.set(CORRELATION_ID_HEADER, correlationId);
      return response;
    }
  };
}

export function withProtectedRoute(
  options: RouteOptions,
  handler: (context: AuthContext) => Promise<Response>,
) {
  return withPublicRoute(async ({ request, correlationId }) => {
    const session = ensureAuthorized(request, options.permission, options.requireMfa);

    const response = await handler({ request, correlationId, session });

    if (options.auditAction && options.auditEntityType) {
      appendAuditEvent({
        occurredAt: new Date().toISOString(),
        actorUserId: session.userId,
        actorRole: session.role,
        actionType: options.auditAction,
        entityType: options.auditEntityType,
        entityId: request.nextUrl.pathname,
        correlationId,
      });
    }

    return response;
  });
}
