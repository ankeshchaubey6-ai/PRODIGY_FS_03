import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { USER_ROLES, type UserRole } from "@/lib/constants";

/**
 * Returns the mirrored database User for the currently signed-in Clerk
 * session, or null if signed out. Use in Server Components / Server Actions.
 */
export async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  return user;
}

/**
 * Throws/redirects if there is no signed-in user. Returns the DB user
 * otherwise. Use at the top of Server Components/Actions that require auth.
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }
  return user;
}

/**
 * Throws/redirects if the signed-in user is not an ADMIN. Use at the top
 * of admin Server Components and inside admin Server Actions as a
 * defense-in-depth check (middleware already blocks the route).
 */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== USER_ROLES.ADMIN) {
    redirect("/unauthorized");
  }
  return user;
}

/**
 * Convenience boolean check, e.g. for conditionally rendering admin-only UI.
 */
export async function hasRole(role: UserRole): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === role;
}

/**
 * Fetches the raw Clerk user object (for email, name, image) when the
 * mirrored DB row alone isn't enough.
 */
export async function getClerkUser() {
  return currentUser();
}
