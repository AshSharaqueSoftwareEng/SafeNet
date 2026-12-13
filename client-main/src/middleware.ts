import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Single source of truth: which "home" dashboard each role belongs to.
const roleHome: Record<string, string> = {
  student: "/dashboard/student",
  org_student: "/dashboard/student",
  organization: "/dashboard/organization",
  supervisor: "/supervisor/dashboard",
  admin: "/admin",
};

// Routes that only a specific role may enter. Order matters (most specific first).
const protectedPrefixes: { prefix: string; role: string }[] = [
  { prefix: "/admin", role: "admin" },
  { prefix: "/supervisor/dashboard", role: "supervisor" },
  { prefix: "/dashboard/organization", role: "organization" },
  { prefix: "/dashboard/student", role: "student" }, // org_student handled below
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const effectiveRole = request.cookies.get("effectiveRole")?.value;
  const token = request.cookies.get("token")?.value;
  const isAuthenticated = Boolean(effectiveRole || token);
  const home = effectiveRole ? roleHome[effectiveRole] : undefined;

  // ── Auth pages: bounce already-authenticated users to their home ──────────
  const authPaths = ["/login", "/supervisor/login"];
  if (authPaths.some((p) => pathname.startsWith(p))) {
    if (isAuthenticated && home) {
      return NextResponse.redirect(new URL(home, request.url));
    }
    return NextResponse.next();
  }

  // ── Other public routes — never gate these ────────────────────────────────
  const publicPaths = ["/google-role", "/supervisor/accept-invite", "/student/accept-invite"];
  if (publicPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // ── Require authentication for everything below ───────────────────────────
  if (!isAuthenticated) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // ── Students cannot access /organizations ─────────────────────────────────
  if (pathname.startsWith("/organizations") && effectiveRole === "student") {
    return NextResponse.redirect(new URL("/dashboard/student", request.url));
  }

  // ── Role-based access control ─────────────────────────────────────────────
  for (const { prefix, role } of protectedPrefixes) {
    if (!pathname.startsWith(prefix)) continue;

    // /dashboard/student is shared by student and org_student.
    const allowed =
      prefix === "/dashboard/student"
        ? effectiveRole === "student" || effectiveRole === "org_student"
        : effectiveRole === role;

    if (!allowed) {
      // Send the user to their own home (or login if role is unknown).
      return NextResponse.redirect(new URL(home ?? "/login", request.url));
    }
    break;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/organizations/:path*",
    "/subscription/:path*",
    "/billing/:path*",
    "/supervisor/:path*",
    "/student/:path*",
    "/login",
  ],
};
