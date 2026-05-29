import { getLocale, getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { ProfileInfoCard } from "@/components/profile/profile-info-card";
import { ProfileSkillsCard } from "@/components/profile/profile-skills-card";
import { ProfileLanguageForm } from "@/components/profile-language-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { normalizeLocale, type AppLocale } from "@/i18n/locales";
import { getAuthContext } from "@/lib/firebase/auth";
import { skillsRepository } from "@/lib/repositories/skills-repository";
import { userSkillsRepository } from "@/lib/repositories/user-skills-repository";
import { usersRepository } from "@/lib/repositories/users-repository";

export default async function ProfilePage() {
  const t = await getTranslations("Profile");
  const common = await getTranslations("Common");
  const locale = normalizeLocale(await getLocale()) as AppLocale;
  const auth = await getAuthContext();

  if (!auth?.workspaceId || !auth.userId) {
    return (
      <AppShell section="profile">
        <p>{common("unauthenticated")}</p>
      </AppShell>
    );
  }

  const profile =
    (await usersRepository.getUserProfile(auth.userId).catch(() => null)) ?? {
      id: auth.userId,
      email: auth.email,
      name: t("defaultName"),
      area: t("defaultArea"),
      bio: t("defaultBio"),
    };

  const currentLocale = normalizeLocale(profile.locale) ?? locale;
  const skills = await skillsRepository.list(auth.workspaceId);
  const userSkills = await userSkillsRepository.listByUser(auth.workspaceId, auth.userId);

  return (
    <AppShell section="profile">
      <div className="content-stack space-y-6">
        <PageHeader subtitle={t("subtitle")} title={t("pageTitle")} />
        <div className="profile-layout">
          <ProfileInfoCard profile={{ ...profile, email: profile.email || auth.email }} />
          <div className="profile-side">
            <ProfileSkillsCard skills={skills} userSkills={userSkills} />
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
