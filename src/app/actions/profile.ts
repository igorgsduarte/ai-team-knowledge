"use server";

import { cookies } from "next/headers";
import { localeCookieName, normalizeLocale, type AppLocale } from "@/i18n/locales";
import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireAuthContext } from "@/lib/firebase/auth";
import { usersRepository } from "@/lib/repositories/users-repository";

export type ActionState = { ok: true } | { ok: false; error: string };

export async function updateProfileLocale(
  locale: string
): Promise<{ ok: true; locale: AppLocale } | { ok: false }> {
  const nextLocale = normalizeLocale(locale);
  if (!nextLocale) {
    return { ok: false };
  }

  const auth = await requireAuthContext();
  await usersRepository.updateUserLocale(auth.userId, nextLocale);

  const jar = await cookies();
  jar.set(localeCookieName, nextLocale, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  revalidateWorkspaceCache({
    entity: "profile",
    paths: ["/profile", "/knowledge"],
    recordId: auth.userId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true, locale: nextLocale };
}

export async function updateProfileLocaleFromForm(formData: FormData): Promise<void> {
  const result = await updateProfileLocale(String(formData.get("locale") || ""));
  if (!result.ok) {
    return;
  }
}

export async function updateProfile(formData: FormData): Promise<ActionState> {
  const auth = await requireAuthContext();
  await usersRepository.updateProfile(auth.userId, {
    name: String(formData.get("name") || ""),
    area: String(formData.get("area") || ""),
    bio: String(formData.get("bio") || ""),
  });

  revalidateWorkspaceCache({
    entity: "profile",
    paths: ["/profile", "/team"],
    recordId: auth.userId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function updateProfileFromState(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  return updateProfile(formData);
}
