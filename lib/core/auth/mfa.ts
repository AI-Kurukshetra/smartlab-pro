import { Session } from "@/lib/core/auth/types";

const HIGH_PRIVILEGE_ROLES = new Set(["lab_admin", "compliance_officer"]);

export function requiresStepUpMfa(session: Session): boolean {
  return HIGH_PRIVILEGE_ROLES.has(session.role);
}
