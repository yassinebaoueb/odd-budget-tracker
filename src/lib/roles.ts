export type AppRole = "admin" | "analyst" | "decision_maker" | "reader";

export const roleLabels: Record<AppRole, string> = {
  admin: "Administrateur",
  analyst: "Analyste",
  decision_maker: "Decideur local",
  reader: "Citoyen",
};

export const roleHomePaths: Record<AppRole, string> = {
  admin: "/admin",
  analyst: "/analyste",
  decision_maker: "/decideur",
  reader: "/citoyen",
};

export function normalizeRole(role?: string | null): AppRole {
  if (role === "admin" || role === "analyst" || role === "decision_maker") {
    return role;
  }

  return "reader";
}

export function getRoleHomePath(role?: string | null) {
  return roleHomePaths[normalizeRole(role)];
}

export function canAccessPath(role: AppRole, pathname: string) {
  if (pathname.startsWith("/admin")) {
    return role === "admin";
  }

  if (
    pathname.startsWith("/municipalities") ||
    pathname.startsWith("/budget-codes")
  ) {
    return role === "admin";
  }

  if (pathname.startsWith("/sdg-mapping")) {
    return role === "admin" || role === "analyst";
  }

  if (pathname.startsWith("/imports") || pathname.startsWith("/results")) {
    return role === "admin" || role === "analyst";
  }

  if (pathname.startsWith("/analyste")) {
    return role === "admin" || role === "analyst";
  }

  if (pathname.startsWith("/overview") || pathname.startsWith("/reports")) {
    return true;
  }

  if (pathname.startsWith("/decideur")) {
    return role === "admin" || role === "analyst" || role === "decision_maker";
  }

  if (pathname.startsWith("/citoyen")) {
    return true;
  }

  return true;
}
