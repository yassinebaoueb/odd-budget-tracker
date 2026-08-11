export type AppRole = "admin" | "analyst" | "decision_maker" | "reader";

export const roleLabels: Record<AppRole, string> = {
  admin: "Administrateur",
  analyst: "Analyste",
  decision_maker: "Decideur local",
  reader: "Citoyen",
};

// The global dashboard (/overview) is the landing page for every role.
export const roleHomePaths: Record<AppRole, string> = {
  admin: "/overview",
  analyst: "/overview",
  decision_maker: "/overview",
  reader: "/overview",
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
