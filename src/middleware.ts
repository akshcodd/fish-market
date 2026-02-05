import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const role = req.auth?.user?.role;

    const isAdminRoute = nextUrl.pathname.startsWith("/admin");
    const isRetailerRoute = nextUrl.pathname.startsWith("/retailer");
    const isAuthRoute = nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/signup");

    if (isAuthRoute) {
        if (isLoggedIn) {
            return NextResponse.redirect(new URL("/", nextUrl));
        }
        return NextResponse.next();
    }

    if (!isLoggedIn && (isAdminRoute || isRetailerRoute)) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    if (isAdminRoute && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", nextUrl));
    }

    if (isRetailerRoute && role !== "RETAILER" && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/admin/:path*", "/retailer/:path*", "/login", "/signup"],
};
