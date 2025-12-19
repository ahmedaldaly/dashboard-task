import type { UserRole } from "../auth/auth.store";

export const permissions: Record<UserRole, string[]> = {
  viewer: ["read"],
  manager: ["read", "create", "edit"],
  admin: ["read", "create", "edit", "delete", "toggle"],
};

export const can = (role: UserRole | undefined, action: string): boolean => {
  if (!role) return false;
  return permissions[role]?.includes(action);
};
