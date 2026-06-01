import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { localeCookieName, negotiateLocale, normalizeLocale } from "@/i18n/locales";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import { getSessionCookieOptions, SESSION_MAX_AGE_SECONDS } from "@/lib/firebase/session-cookies";
import { usersRepository } from "@/lib/repositories/users-repository";
import { workspacesRepository } from "@/lib/repositories/workspaces-repository";

const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;
const LOCALE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export async function createAuthSessionResponse(idToken: string, request?: NextRequest): Promise<NextResponse> {
  const session = await createAuthSessionPayload(idToken, request?.headers.get("accept-language"));
  const response = NextResponse.json({ ok: true });

  response.cookies.set("__session", session.sessionCookie, session.cookieOptions);
  response.cookies.set("tk_user_id", session.userId, session.cookieOptions);
  response.cookies.set("tk_workspace_id", session.workspaceId, session.cookieOptions);
  response.cookies.set("tk_workspace_status", session.workspaceStatus, session.cookieOptions);
  response.cookies.set("tk_email", session.email, session.cookieOptions);
  response.cookies.set(localeCookieName, session.locale, session.localeCookieOptions);

  return response;
}

export async function createAuthSessionCookies(idToken: string, acceptLanguage?: string | null): Promise<void> {
  const session = await createAuthSessionPayload(idToken, acceptLanguage);
  const cookieStore = await cookies();

  cookieStore.set("__session", session.sessionCookie, session.cookieOptions);
  cookieStore.set("tk_user_id", session.userId, session.cookieOptions);
  cookieStore.set("tk_workspace_id", session.workspaceId, session.cookieOptions);
  cookieStore.set("tk_workspace_status", session.workspaceStatus, session.cookieOptions);
  cookieStore.set("tk_email", session.email, session.cookieOptions);
  cookieStore.set(localeCookieName, session.locale, session.localeCookieOptions);
}

async function createAuthSessionPayload(idToken: string, acceptLanguage?: string | null) {
  const adminAuth = getFirebaseAdminAuth();
  const decoded = await adminAuth.verifyIdToken(idToken);
  const sessionCookie = await adminAuth.createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_MS,
  });
  const cookieOptions = getSessionCookieOptions();
  const workspaceId = process.env.NEXT_PUBLIC_DEFAULT_WORKSPACE_ID || "acme";
  const workspace = await workspacesRepository.getById(workspaceId).catch(() => null);
  const profile = await usersRepository.getUserProfile(decoded.uid).catch(() => null);
  const locale = normalizeLocale(profile?.locale) ?? negotiateLocale(acceptLanguage);

  return {
    cookieOptions,
    email: decoded.email ?? "",
    locale,
    localeCookieOptions: {
      ...cookieOptions,
      maxAge: LOCALE_MAX_AGE_SECONDS,
    },
    sessionCookie,
    userId: decoded.uid,
    workspaceId,
    workspaceStatus: workspace?.status ?? "active",
  };
}

export function authErrorResponse(message: string, status = 400): NextResponse {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export function apiTooManyRequests(): NextResponse {
  return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });
}
