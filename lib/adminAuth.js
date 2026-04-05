import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { authOptions } from "./auth";

/**
 * Admin check for Route Handlers. Uses getServerSession (reads cookies via
 * next/headers) — reliable in App Router. Do not use getToken(req) here;
 * it often fails to read the session cookie from the Web Request object.
 */
export async function requireAdminResponse() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json(
      { error: "Unauthorized — sign in at /login" },
      { status: 401 }
    );
  }
  return { session };
}
