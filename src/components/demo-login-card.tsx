"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { signInAction } from "@/app/actions/auth";

type DemoLoginCardProps = {
  label: string;
  name: string;
  email: string;
  password: string;
};

export function DemoLoginCard({ label, name, email, password }: DemoLoginCardProps) {
  const t = useTranslations("Landing");
  const [state, formAction, pending] = useActionState(signInAction, { error: null });

  return (
    <article className="rounded border border-border bg-card p-4 text-card-foreground">
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <h2 className="text-sm font-semibold">{name}</h2>
      <p className="mt-3 rounded border px-3 py-1 text-sm">{email}</p>
      <p className="mt-1 rounded border px-3 py-1 text-sm">{password}</p>
      {state.error ? <p className="mt-1 text-sm text-destructive">{state.error || t("demoError")}</p> : null}
      <form action={formAction}>
        <input name="email" type="hidden" value={email} />
        <input name="password" type="hidden" value={password} />
        <button className="mt-3 demo-login-button" type="submit" disabled={pending}>
          {pending ? t("demoLoggingIn") : t("demoLogin")}
        </button>
      </form>
    </article>
  );
}
