import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/**
 * Routes that require ANY authenticated user (customer or admin).
 */
const isProtectedCustomerRoute = createRouteMatcher([
  "/checkout(.*)",
  "/orders(.*)",
  "/profile(.*)",
  "/wishlist(.*)",
]);

/**
 * Routes that require the ADMIN role specifically.
 */
const isAdminRoute = createRouteMatcher(["/admin(.*)"]);

/**
 * Public routes that should never trigger an auth redirect, even though
 * they're not explicitly matched above (kept here for clarity/documentation).
 */
const isPublicRoute = createRouteMatcher([
  "/",
  "/products(.*)",
  "/categories(.*)",
  "/search(.*)",
  "/cart",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhooks(.*)",
  "/unauthorized",
]);

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims, redirectToSignIn } = await auth();

  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  if (isAdminRoute(req)) {
    if (!userId) {
      return redirectToSignIn({ returnBackUrl: req.url });
    }

    const role = (sessionClaims?.metadata as { role?: string } | undefined)?.role;

    if (role !== "ADMIN") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    return NextResponse.next();
  }

  if (isProtectedCustomerRoute(req) && !userId) {
    return redirectToSignIn({ returnBackUrl: req.url });
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
