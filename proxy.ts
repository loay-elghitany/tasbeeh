import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

function sessionSecret() {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (!configured && process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET is required in production");
  }
  if (process.env.NODE_ENV === "production" && configured && (configured.includes("replace-with") || configured.length < 32)) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters and not a placeholder in production");
  }
  return new TextEncoder().encode(configured || "wiqar-local-development-session-secret-change-me");
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) return NextResponse.next();
  if (pathname === "/admin/login" || pathname === "/api/admin/auth/login") return NextResponse.next();

  const token = request.cookies.get("wiqar_admin_session")?.value;
  if (!token) {
    if (pathname.startsWith("/api/admin")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  try {
    const { payload } = await jwtVerify(token, sessionSecret());
    if (payload.role !== "ADMIN") throw new Error("Not admin");
    return NextResponse.next();
  } catch {
    if (pathname.startsWith("/api/admin")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

