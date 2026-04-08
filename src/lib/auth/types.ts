export interface AuthUser {
	userId: number;
	email: string;
	role: "USER" | "MODERATOR" | "ADMIN";
	name?: string;
	avatarUrl?: string;
}

export interface SessionPayload {
	userId: number;
	email: string;
	role: "USER" | "MODERATOR" | "ADMIN";
	iat?: number;
	exp?: number;
}

export type Permission =
	| "admin"
	| "moderator"
	| "user"
	| "manage:movies"
	| "manage:series"
	| "manage:genres"
	| "moderate:reviews"
	| "moderate:reports"
	| "view:analytics"
	| "manage:users";
