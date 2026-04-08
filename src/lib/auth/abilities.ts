import type { Permission } from "./types.js";

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  ADMIN: [
    "admin",
    "moderator",
    "user",
    "manage:movies",
    "manage:series",
    "manage:genres",
    "moderate:reviews",
    "moderate:reports",
    "view:analytics",
    "manage:users",
  ],
  MODERATOR: [
    "moderator",
    "user",
    "moderate:reviews",
    "moderate:reports",
  ],
  USER: ["user"],
};

export function buildAbilitySet(role: string): Set<Permission> {
  return new Set(ROLE_PERMISSIONS[role] ?? []);
}

export function can(abilities: Set<Permission>, permission: Permission): boolean {
  return abilities.has(permission);
}

export function canAny(abilities: Set<Permission>, permissions: Permission[]): boolean {
  return permissions.some((p) => abilities.has(p));
}

export function canAll(abilities: Set<Permission>, permissions: Permission[]): boolean {
  return permissions.every((p) => abilities.has(p));
}
