import { Role } from "@/lib/core/auth/types";

export type Permission =
  | "patients:read"
  | "patients:write"
  | "specimens:read"
  | "specimens:write"
  | "orders:read"
  | "orders:write"
  | "results:read"
  | "results:write"
  | "reports:read"
  | "reports:write"
  | "users:read"
  | "users:write"
  | "qc:read"
  | "qc:write"
  | "alerts:read"
  | "alerts:write"
  | "workflows:read"
  | "workflows:write"
  | "batches:read"
  | "batches:write"
  | "equipment:read"
  | "equipment:write"
  | "integration:read"
  | "integration:write"
  | "notifications:read"
  | "notifications:write"
  | "inventory:read"
  | "inventory:write"
  | "billing:read"
  | "billing:write"
  | "sites:read"
  | "sites:write"
  | "analytics:read"
  | "portal:read"
  | "portal:write"
  | "ai:read"
  | "ai:write"
  | "iot:read"
  | "iot:write"
  | "governance:read"
  | "governance:write"
  | "audit:read"
  | "admin:read"
  | "admin:write";

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  lab_admin: [
    "patients:read",
    "patients:write",
    "specimens:read",
    "specimens:write",
    "orders:read",
    "orders:write",
    "results:read",
    "results:write",
    "reports:read",
    "reports:write",
    "users:read",
    "users:write",
    "qc:read",
    "qc:write",
    "alerts:read",
    "alerts:write",
    "workflows:read",
    "workflows:write",
    "batches:read",
    "batches:write",
    "equipment:read",
    "equipment:write",
    "integration:read",
    "integration:write",
    "notifications:read",
    "notifications:write",
    "inventory:read",
    "inventory:write",
    "billing:read",
    "billing:write",
    "sites:read",
    "sites:write",
    "analytics:read",
    "portal:read",
    "portal:write",
    "ai:read",
    "ai:write",
    "iot:read",
    "iot:write",
    "governance:read",
    "governance:write",
    "audit:read",
    "admin:read",
    "admin:write",
  ],
  pathologist: [
    "patients:read",
    "specimens:read",
    "orders:read",
    "results:read",
    "results:write",
    "reports:read",
    "reports:write",
    "qc:read",
    "alerts:read",
    "alerts:write",
    "workflows:read",
    "batches:read",
    "equipment:read",
    "integration:read",
    "notifications:read",
    "inventory:read",
    "billing:read",
    "sites:read",
    "analytics:read",
    "portal:read",
    "portal:write",
    "ai:read",
    "ai:write",
    "iot:read",
    "governance:read",
    "audit:read",
  ],
  lab_technician: [
    "patients:read",
    "patients:write",
    "specimens:read",
    "specimens:write",
    "orders:read",
    "orders:write",
    "results:read",
    "results:write",
    "reports:read",
    "qc:read",
    "qc:write",
    "alerts:read",
    "workflows:read",
    "workflows:write",
    "batches:read",
    "batches:write",
    "equipment:read",
    "equipment:write",
    "integration:read",
    "integration:write",
    "notifications:read",
    "notifications:write",
    "inventory:read",
    "inventory:write",
    "billing:read",
    "sites:read",
    "analytics:read",
    "portal:read",
    "ai:read",
    "iot:read",
  ],
  phlebotomist: [
    "patients:read",
    "patients:write",
    "specimens:read",
    "specimens:write",
    "orders:read",
    "batches:read",
    "equipment:read",
    "notifications:read",
    "inventory:read",
    "portal:read",
    "iot:read",
  ],
  compliance_officer: [
    "patients:read",
    "specimens:read",
    "orders:read",
    "results:read",
    "reports:read",
    "users:read",
    "qc:read",
    "alerts:read",
    "workflows:read",
    "batches:read",
    "equipment:read",
    "integration:read",
    "notifications:read",
    "inventory:read",
    "billing:read",
    "sites:read",
    "analytics:read",
    "portal:read",
    "ai:read",
    "iot:read",
    "governance:read",
    "audit:read",
    "admin:read",
  ],
  read_only: [
    "patients:read",
    "specimens:read",
    "orders:read",
    "results:read",
    "reports:read",
    "qc:read",
    "alerts:read",
    "workflows:read",
    "batches:read",
    "equipment:read",
    "integration:read",
    "notifications:read",
    "inventory:read",
    "billing:read",
    "sites:read",
    "analytics:read",
    "portal:read",
    "ai:read",
    "iot:read",
    "governance:read",
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
