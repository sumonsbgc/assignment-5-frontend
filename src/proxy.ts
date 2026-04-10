import { NextRequest, NextResponse } from "next/server";
import { decodeJwt } from "jose";

const AUTH_ROUTES = ["/login", "/register", "/admin/login"];
const PROTECTED_PREFIX = ["/watchlist", "/history", "/profile", "/purchases", "/checkout"];
const ADMIN_PREFIX = ["/admin"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
	return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

interface ProxyClaims {
	userId?: number;
	role?: string;
	exp?: number;
}

/**
 * Decode-only (no signature verification). The backend signs these tokens
 * and verifies them on every API call — the proxy is a routing gate, not
 * a security boundary. We only need claims + expiry here.
 */
function readClaims(token: string | undefined): ProxyClaims | null {
	if (!token) return null;
	try {
		const claims = decodeJwt(token) as ProxyClaims;
		if (claims.exp && claims.exp * 1000 < Date.now()) return null;
		return claims;
	} catch {
		return null;
	}
}

export async function proxy(req: NextRequest) {
	const { pathname } = req.nextUrl;

	if (
		pathname.startsWith("/api/") ||
		pathname.startsWith("/_next/") ||
		pathname.includes(".")
	) {
		return NextResponse.next();
	}

	const token = req.cookies.get("access_token")?.value;
	const user = readClaims(token);

	if (!user && token) {
		// Cookie present but expired/malformed — clear it so the user lands
		// on a clean session instead of looping through "logged in but rejected".
		const response =
			matchesPrefix(pathname, PROTECTED_PREFIX) || matchesPrefix(pathname, ADMIN_PREFIX)
				? NextResponse.redirect(new URL(`/login?redirect=${pathname}`, req.url))
				: NextResponse.next();
		response.cookies.delete("access_token");
		return response;
	}

	// `/admin/login` sits inside the /admin URL space but is itself an
	// auth route. Handle it before the generic /admin guard below so
	// anonymous visitors don't get bounced to a redirect of themselves.
	if (pathname === "/admin/login") {
		if (user) {
			const target =
				user.role === "ADMIN" || user.role === "MODERATOR" ? "/admin" : "/";
			return NextResponse.redirect(new URL(target, req.url));
		}
		return NextResponse.next();
	}

	if (user && matchesPrefix(pathname, AUTH_ROUTES)) {
		return NextResponse.redirect(new URL("/", req.url));
	}

	if (!user && matchesPrefix(pathname, PROTECTED_PREFIX)) {
		// Preserve the full target (path + query) so the user lands back on
		// the exact page they were trying to reach — important for
		// /checkout?type=…&plan=… style URLs.
		const target = pathname + (req.nextUrl.search || "");
		const url = new URL("/login", req.url);
		url.searchParams.set("redirect", target);
		return NextResponse.redirect(url);
	}

	if (matchesPrefix(pathname, ADMIN_PREFIX)) {
		if (!user) {
			const target = pathname + (req.nextUrl.search || "");
			const url = new URL("/admin/login", req.url);
			url.searchParams.set("redirect", target);
			return NextResponse.redirect(url);
		}
		if (user.role !== "ADMIN" && user.role !== "MODERATOR") {
			return NextResponse.redirect(new URL("/", req.url));
		}
	}

	return NextResponse.next();
}

export const config = {
	matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
