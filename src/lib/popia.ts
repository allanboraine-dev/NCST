import type { UserRole } from "@/types/domain";

const UNMASKED_PII_ROLES: ReadonlySet<UserRole> = new Set([
  "ceo",
  "programme_manager",
  "finance",
]);

const ROBODT_OVERRIDE_ROLES: ReadonlySet<UserRole> = new Set([
  "ceo",
  "programme_manager",
]);

export function canViewUnmaskedPii(role: UserRole): boolean {
  return UNMASKED_PII_ROLES.has(role);
}

export function canOverrideRobodtGate(role: UserRole): boolean {
  return ROBODT_OVERRIDE_ROLES.has(role);
}

export function maskSensitiveId(value: string, role: UserRole): string {
  if (!value) return "—";
  if (canViewUnmaskedPii(role)) return value;
  if (value.length <= 4) return "****";
  return `${"*".repeat(Math.max(4, value.length - 4))}${value.slice(-4)}`;
}

export function maskBankAccount(value: string, role: UserRole): string {
  if (!value) return "—";
  if (canViewUnmaskedPii(role)) return value;
  const digits = value.replace(/\s+/g, "");
  if (digits.length <= 4) return "****";
  return `•••• •••• ${digits.slice(-4)}`;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  ceo: "CEO (Executive)",
  programme_manager: "Programme Manager",
  edo: "Enterprise Dev. Officer (EDO)",
  finance: "Finance & Compliance",
  kiosk_operator: "Reception / Kiosk Operator",
  smme_owner: "SMME Owner",
  smme_staff: "SMME Staff",
};
