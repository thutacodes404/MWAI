import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== "production" || process.env.CMS_ADMIN_ENABLED === "true") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  const isRestrictedStaffRoute = pathname === "/admin"
    || pathname.startsWith("/admin/")
    || pathname === "/staff/enquiries"
    || pathname.startsWith("/staff/enquiries/");
  const isPayloadApiRoute = pathname.startsWith("/api/") && pathname !== "/api/v1/enquiries";

  if (isRestrictedStaffRoute || isPayloadApiRoute) {
    return new NextResponse(null, { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*", "/staff/enquiries/:path*"]
};
