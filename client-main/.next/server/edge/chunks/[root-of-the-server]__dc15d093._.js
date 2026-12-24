(globalThis.TURBOPACK = globalThis.TURBOPACK || []).push(["chunks/[root-of-the-server]__dc15d093._.js", {

"[externals]/node:buffer [external] (node:buffer, cjs)": ((__turbopack_context__) => {

var { m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)": ((__turbopack_context__) => {

var { m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}}),
"[project]/src/middleware.ts [middleware-edge] (ecmascript)": ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s({
    "config": ()=>config,
    "middleware": ()=>middleware
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/server/web/spec-extension/response.js [middleware-edge] (ecmascript)");
;
// Single source of truth: which "home" dashboard each role belongs to.
const roleHome = {
    student: "/dashboard/student",
    org_student: "/dashboard/student",
    organization: "/dashboard/organization",
    supervisor: "/supervisor/dashboard",
    admin: "/admin"
};
// Routes that only a specific role may enter. Order matters (most specific first).
const protectedPrefixes = [
    {
        prefix: "/admin",
        role: "admin"
    },
    {
        prefix: "/supervisor/dashboard",
        role: "supervisor"
    },
    {
        prefix: "/dashboard/organization",
        role: "organization"
    },
    {
        prefix: "/dashboard/student",
        role: "student"
    }
];
function middleware(request) {
    const { pathname } = request.nextUrl;
    const effectiveRole = request.cookies.get("effectiveRole")?.value;
    const token = request.cookies.get("token")?.value;
    const isAuthenticated = Boolean(effectiveRole || token);
    const home = effectiveRole ? roleHome[effectiveRole] : undefined;
    // ── Auth pages: bounce already-authenticated users to their home ──────────
    const authPaths = [
        "/login",
        "/supervisor/login"
    ];
    if (authPaths.some((p)=>pathname.startsWith(p))) {
        if (isAuthenticated && home) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(new URL(home, request.url));
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    // ── Other public routes — never gate these ────────────────────────────────
    const publicPaths = [
        "/google-role",
        "/supervisor/accept-invite",
        "/student/accept-invite"
    ];
    if (publicPaths.some((p)=>pathname.startsWith(p))) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    // ── Require authentication for everything below ───────────────────────────
    if (!isAuthenticated) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(new URL("/login", request.url));
    }
    // ── Students cannot access /organizations ─────────────────────────────────
    if (pathname.startsWith("/organizations") && effectiveRole === "student") {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(new URL("/dashboard/student", request.url));
    }
    // ── Role-based access control ─────────────────────────────────────────────
    for (const { prefix, role } of protectedPrefixes){
        if (!pathname.startsWith(prefix)) continue;
        // /dashboard/student is shared by student and org_student.
        const allowed = prefix === "/dashboard/student" ? effectiveRole === "student" || effectiveRole === "org_student" : effectiveRole === role;
        if (!allowed) {
            // Send the user to their own home (or login if role is unknown).
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(new URL(home ?? "/login", request.url));
        }
        break;
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
}
const config = {
    matcher: [
        "/admin/:path*",
        "/dashboard/:path*",
        "/organizations/:path*",
        "/subscription/:path*",
        "/billing/:path*",
        "/supervisor/:path*",
        "/student/:path*",
        "/login"
    ]
};
}),
}]);

//# sourceMappingURL=%5Broot-of-the-server%5D__dc15d093._.js.map