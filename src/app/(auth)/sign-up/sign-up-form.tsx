"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { signUpAction } from "@/app/actions/auth";

export function SignUpForm() {
  const t = useTranslations("Auth");
  const [state, formAction, pending] = useActionState(signUpAction, { error: null });

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-md">
      <h1 className="text-xl font-semibold">{t("signUpTitle")}</h1>
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="email">{t("email")}</label>
        <input id="email" name="email" type="email" className="w-full rounded border px-3 py-2" required />
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="password">{t("password")}</label>
        <input id="password" name="password" type="password" className="w-full rounded border px-3 py-2" required minLength={8} />
      </div>
      {state.error ? <p className="text-sm text-destructive">{state.error || t("signUpError")}</p> : null}
      <button type="submit" disabled={pending} className="w-full rounded px-4 py-2 disabled:opacity-70">
        {pending ? t("signUpLoading") : t("signUpButton")}
      </button>
    </form>
  );
}
