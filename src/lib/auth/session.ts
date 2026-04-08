import { decodeJwt } from "jose";
import type { SessionPayload } from "./types.js";

/**
 * The cookie holds the backend-issued access token. The backend verifies
 * signature on every API call — this module just reads claims for routing
 * and SSR session bootstrap.
 */
export function decodeSessionClaims(
	token: string,
): (SessionPayload & { exp?: number }) | null {
	try {
		const claims = decodeJwt(token) as SessionPayload & { exp?: number };
		if (claims.exp && claims.exp * 1000 < Date.now()) return null;
		return claims;
	} catch {
		return null;
	}
}
