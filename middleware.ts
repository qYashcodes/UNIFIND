import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const session = request.cookies.get("session"); // Placeholder for Firebase session cookie
    const { pathname } = request.nextUrl;

    // Modified: Removed /feed and /item (implied by just not listing them here to be restrictive, 
    // or by only matching specific protected routes).
    // Let's list the routes that MUST be protected.
    const protectedRoutes = ["/post", "/profile", "/messages", "/admin", "/claims"];

    // Explicitly check if the path starts with any protected route
    const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

    if (isProtectedRoute && !session) {
        // Redirect to login if accessing a protected route without session
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    // Only run middleware on these paths to save performance, 
    // OR run on everything and filter inside. 
    // Best practice: Matchers are powerful.
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
