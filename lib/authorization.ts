import type { Session } from "next-auth";

export function canUploadCareerPaths(session: Session | null): boolean {
  if (!session?.user?.id) return false;
  if (session.user.role === "admin") return true;

  // Default follows the brief: authenticated users may upload validated career paths.
  // Set REQUIRE_ADMIN_UPLOAD=true to restrict uploads to admins only.
  return process.env.REQUIRE_ADMIN_UPLOAD !== "true";
}
