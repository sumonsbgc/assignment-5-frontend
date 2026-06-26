"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:5000";

const COOKIE_BASE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60, // 7 days — matches backend JWT_ACCESS_EXPIRES_IN
};

type Role = "USER" | "MODERATOR" | "ADMIN";

export async function loginAction(data: { email: string; password: string }) {
  let res: Response;
  try {
    res = await fetch(`${BACKEND}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    return { error: "Cannot reach the server. Please try again later." };
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return { error: body?.error?.message ?? "Login failed" };
  }

  const { accessToken, user } = await res.json().catch(() => ({})) as {
    accessToken: string;
    user: { id: number; name: string; email: string; role: Role };
  };

  if (!accessToken) return { error: "Unexpected response from server" };

  const cookieStore = await cookies();
  cookieStore.set("access_token", accessToken, COOKIE_BASE);

  return { success: true, user, accessToken };
}

/**
 * Login flow for the staff portal at /admin/login. Authenticates against
 * the same backend endpoint as `loginAction`, then rejects regular USERs
 * before issuing the session cookie — that way someone who guesses the
 * staff URL but only has a USER account never even briefly carries an
 * admin-style session.
 */
export async function staffLoginAction(data: {
  email: string;
  password: string;
}) {
  let res: Response;
  try {
    res = await fetch(`${BACKEND}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    return { error: "Cannot reach the server. Please try again later." };
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return { error: body?.error?.message ?? "Login failed" };
  }

  const payload = await res.json().catch(() => null) as {
    accessToken: string;
    user: { id: number; name: string; email: string; role: Role };
  } | null;

  if (!payload?.accessToken) return { error: "Unexpected response from server" };

  const { accessToken, user } = payload;

  if (user.role === "USER") {
    return {
      error:
        "This portal is for staff only. Sign in at /login for a regular account.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set("access_token", accessToken, COOKIE_BASE);

  return { success: true, user, accessToken };
}

export async function registerAction(data: {
  name: string;
  email: string;
  password: string;
}) {
  let res: Response;
  try {
    res = await fetch(`${BACKEND}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    return { error: "Cannot reach the server. Please try again later." };
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return { error: body?.error?.message ?? "Registration failed" };
  }

  return { success: true };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (token) {
    await fetch(`${BACKEND}/api/v1/auth/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }).catch(() => {});
  }

  cookieStore.delete("access_token");
  redirect("/login");
}
