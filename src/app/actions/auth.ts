"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE_NAMES } from "@/lib/auth/cookies";
import { authenticateWithPassword } from "@/lib/firebase/identity-toolkit";
import { createAuthSessionCookies } from "@/lib/firebase/server-session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { signInSchema, signUpSchema } from "@/lib/validation/auth";

export type AuthActionState = {
  error: string | null;
};

const AUTH_RATE_LIMIT = 5;
const AUTH_RATE_WINDOW_MS = 10 * 60 * 1000;
const KNOWLEDGE_PATH = "/knowledge";

function getHeaderIp(headerStore: Headers): string {
  return (
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headerStore.get("x-real-ip") ??
    "unknown"
  );
}

function readCredentials(formData: FormData) {
  return {
    email: formData.get("email"),
    password: formData.get("password"),
  };
}

async function enforceAuthActionRateLimit(scope: string): Promise<boolean> {
  const headerStore = await headers();
  return checkRateLimit(`${scope}:${getHeaderIp(headerStore)}`, AUTH_RATE_LIMIT, AUTH_RATE_WINDOW_MS);
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!(await enforceAuthActionRateLimit("auth-sign-in"))) {
    return { error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." };
  }

  const parsed = signInSchema.safeParse(readCredentials(formData));
  if (!parsed.success) {
    return { error: "Email e senha são obrigatórios." };
  }

  try {
    const { idToken } = await authenticateWithPassword(parsed.data);
    const headerStore = await headers();
    await createAuthSessionCookies(idToken, headerStore.get("accept-language"));
  } catch {
    return { error: "Credenciais inválidas." };
  }

  revalidatePath("/", "layout");
  redirect(KNOWLEDGE_PATH);
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!(await enforceAuthActionRateLimit("auth-sign-up"))) {
    return { error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." };
  }

  const parsed = signUpSchema.safeParse(readCredentials(formData));
  if (!parsed.success) {
    return { error: "Email e senha são obrigatórios." };
  }

  try {
    const { idToken } = await authenticateWithPassword({
      ...parsed.data,
      createAccount: true,
    });
    const headerStore = await headers();
    await createAuthSessionCookies(idToken, headerStore.get("accept-language"));
  } catch {
    return { error: "Não foi possível criar a conta." };
  }

  revalidatePath("/", "layout");
  redirect(KNOWLEDGE_PATH);
}

export async function signOutAction(): Promise<void> {
  const secure = process.env.NODE_ENV === "production";
  const cookieStore = await cookies();

  for (const name of AUTH_COOKIE_NAMES) {
    cookieStore.set(name, "", {
      httpOnly: true,
      maxAge: 0,
      path: "/",
      sameSite: "lax",
      secure,
    });
  }

  revalidatePath("/", "layout");
  redirect("/");
}
