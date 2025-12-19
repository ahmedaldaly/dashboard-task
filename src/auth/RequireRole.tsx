import React from "react";
import { authStore } from "./auth.store";
import type { UserRole } from "./auth.store";

interface Props {
  allowed: UserRole[];
  children: React.ReactNode;
}

export const RequireRole: React.FC<Props> = ({ allowed, children }) => {
  const user = authStore.user;

  if (!user) return <div className="p-4 text-red-500">Unauthorized</div>;
  if (!allowed.includes(user.role)) return <div className="p-4 text-red-500">Forbidden</div>;

  return <>{children}</>;
};
