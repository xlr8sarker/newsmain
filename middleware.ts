import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Protects everything under /admin (except /admin/login).
// Visitors are redirected to the login page; the admin panel is never
// rendered or leaked to unauthenticated requests.
export default auth((req) => {
  const { pathname } = req.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/admin/login";

  if (isAdminRoute && !isLoginRoute && !req.auth) {
    const loginUrl = new URL("/admin/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Already-authenticated users shouldn't see the login screen again
  if (isLoginRoute && req.auth) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
