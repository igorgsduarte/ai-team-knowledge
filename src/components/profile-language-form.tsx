"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { updateProfileLocaleFromForm } from "@/app/actions/profile";
import { locales, type AppLocale } from "@/i18n/locales";

function SaveLanguageButton() {
  const t = useTranslations("Profile");

  return (
    <button type="submit">
      {t("saveLanguage")}
    </button>
  );
}

export function ProfileLanguageForm({ currentLocale }: { currentLocale: AppLocale }) {
  const activeLocale = useLocale() as AppLocale;
  const t = useTranslations("Profile");
  const [locale, setLocale] = useState<AppLocale>(currentLocale || activeLocale);

  return (
    <form action={updateProfileLocaleFromForm} className="inline-form">
      <div>
        <label className="text-sm font-medium" htmlFor="profile-locale">{t("languageLabel")}</label>
        <select id="profile-locale" name="locale" value={locale} onChange={(event) => setLocale(event.target.value as AppLocale)}>
          {locales.map((item) => (
            <option key={item} value={item}>{t(`localeNames.${item}`)}</option>
          ))}
        </select>
      </div>
      <SaveLanguageButton />
    </form>
  );
}
