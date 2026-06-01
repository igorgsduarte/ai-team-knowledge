"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { updateProfileLocale } from "@/app/actions/profile";
import { locales, type AppLocale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

const shortLocaleLabel: Record<AppLocale, string> = {
  en: "EN",
  es: "ES",
  "pt-BR": "PT",
};

export function SidebarLanguageSelector({ className }: { className?: string }) {
  const t = useTranslations("Profile");
  const currentLocale = useLocale() as AppLocale;
  const [isPending, startTransition] = useTransition();

  return (
    <label className={cn("relative flex w-full items-center justify-center", className)}>
      <span className="sr-only">{t("languageLabel")}</span>
      <Languages aria-hidden className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground" />
      <select
        aria-label={t("languageLabel")}
        className="h-8 w-full rounded-md border border-border bg-card pl-7 pr-2 text-[11px] font-semibold text-foreground shadow-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
        defaultValue={currentLocale}
        disabled={isPending}
        onChange={(event) => {
          const nextLocale = event.target.value;
          startTransition(async () => {
            await updateProfileLocale(nextLocale);
          });
        }}
      >
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {shortLocaleLabel[locale]}
          </option>
        ))}
      </select>
    </label>
  );
}
