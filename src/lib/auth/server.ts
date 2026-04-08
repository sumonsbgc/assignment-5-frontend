import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decodeSessionClaims } from "./session";
import { buildAbilitySet, can } from "./abilities";
import type { AuthUser, Permission } from "./types";

export async function getSession(): Promise<AuthUser | null> {
	const cookieStore = await cookies();
	const token = cookieStore.get("access_token")?.value;
	if (!token) return null;
	const claims = decodeSessionClaims(token);
	if (!claims) return null;
	return {
		userId: claims.userId,
		email: claims.email,
		role: claims.role,
	};
}

/**
 * Returns the raw backend access token for forwarding to the API from
 * Server Components / Server Actions. Pair with `Authorization: Bearer`.
 */
export async function getAccessToken(): Promise<string | null> {
	const cookieStore = await cookies();
	return cookieStore.get("access_token")?.value ?? null;
}

export async function requireAuth(): Promise<AuthUser> {
	const user = await getSession();
	if (!user) redirect("/login");
	return user;
}

export async function requireAbility(
	permission: Permission,
): Promise<AuthUser> {
	const user = await requireAuth();
	const abilities = buildAbilitySet(user.role);
	if (!can(abilities, permission)) redirect("/");
	return user;
}
