import { NextResponse } from "next/server";
import { applyClearAuthCookies } from "@/lib/auth/cookies";

export const runtime = "nodejs";

// Kept as a navigable session recovery endpoint for invalid/stale SSR auth state.
export async function GET(request: Request) {
  const secure = process.env.NODE_ENV === "production";
  const response = NextResponse.redirect(new URL("/", request.url));
  return applyClearAuthCookies(response, secure);
}
