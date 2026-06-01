import Link from "next/link";
import { ArrowRight, Sparkles, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { DemoLoginCard } from "@/components/demo-login-card";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const demoUsers = [
  { labelKey: "aliceLabel", nameKey: "aliceRole", email: "alice@teamknowledge.dev" },
  { labelKey: "bobLabel", nameKey: "bobRole", email: "bob@teamknowledge.dev" },
  { labelKey: "demoLabel", nameKey: "demoRole", email: "demo@teamknowledge.dev" },
] as const;

const features = [
  { titleKey: "featureKnowledgeTitle", descriptionKey: "featureKnowledgeDescription" },
  { titleKey: "featureSkillsTitle", descriptionKey: "featureSkillsDescription" },
] as const;

export default async function HomePage() {
  const t = await getTranslations("Landing");
  const demoPassword = t("demoPassword");

  return (
    <main className="min-h-screen bg-background px-6 py-10 text-foreground sm:py-14">
      <div className="mx-auto mb-6 flex max-w-6xl justify-end">
        <ThemeToggle />
      </div>
      <section className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.95fr)] lg:items-start">
        <div className="space-y-7 pt-2">
          <div className="space-y-4">
            <Badge variant="secondary" className="gap-2">
              <Sparkles aria-hidden className="size-3" />
              {t("demoBadge")}
            </Badge>
            <h1 className="max-w-3xl text-4xl font-bold tracking-normal text-foreground sm:text-5xl">
              {t("heroTitle")}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{t("heroSubtitle")}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/sign-in">
                {t("signIn")}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/sign-up">
                <Users aria-hidden />
                {t("signUp")}
              </Link>
            </Button>
          </div>

          <section className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.titleKey}>
                <CardHeader>
                  <CardTitle>{t(feature.titleKey)}</CardTitle>
                  <CardDescription>{t(feature.descriptionKey)}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </section>
        </div>

        <section className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-md">
          <div className="space-y-1">
            <Badge variant="outline">{t("demoBadge")}</Badge>
            <p className="text-sm leading-6 text-muted-foreground">{t("demoDescription")}</p>
          </div>
          <div className="grid gap-4">
            {demoUsers.map((user) => (
              <DemoLoginCard
                key={user.email}
                label={t(user.labelKey)}
                name={t(user.nameKey)}
                email={user.email}
                password={demoPassword}
              />
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
