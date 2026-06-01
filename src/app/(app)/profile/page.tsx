import { getLocale, getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { ProfileInfoCard } from "@/components/profile/profile-info-card";
import { ProfileSkillsCard } from "@/components/profile/profile-skills-card";
import { ProfileLanguageForm } from "@/components/profile-language-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { normalizeLocale, type AppLocale } from "@/i18n/locales";
import { UnauthenticatedError } from "@/lib/dal/session";
import { loadProfilePageData } from "@/lib/dal/workspace-data";

export default async function ProfilePage() {
  const t = await getTranslations("Profile");
  const common = await getTranslations("Common");
  const locale = normalizeLocale(await getLocale()) as AppLocale;
  let data: Awaited<ReturnType<typeof loadProfilePageData>>;

  try {
    data = await loadProfilePageData();
  } catch (error) {
    if (!(error instanceof UnauthenticatedError)) {
      throw error;
    }

    return (
      <AppShell section="profile">
        <p>{common("unauthenticated")}</p>
      </AppShell>
    );
  }

  const profile = data.profile ?? {
    id: data.currentUserId,
    email: data.currentUserEmail,
    name: t("defaultName"),
    area: t("defaultArea"),
    bio: t("defaultBio"),
  };

  const currentLocale = normalizeLocale(profile.locale) ?? locale;

  return (
    <AppShell section="profile">
      <div className="content-stack space-y-6">
        <PageHeader subtitle={t("subtitle")} title={t("pageTitle")} />
        <div className="profile-layout">
          <ProfileInfoCard profile={profile} />
          <div className="profile-side">
            <ProfileSkillsCard skills={data.skills} userSkills={data.userSkills} />
            <Card>
              <CardHeader>
                <CardTitle>{t("languageTitle")}</CardTitle>
                <CardDescription>{t("languageDescription")}</CardDescription>
              </CardHeader>
              <CardContent>
              <ProfileLanguageForm currentLocale={currentLocale} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
