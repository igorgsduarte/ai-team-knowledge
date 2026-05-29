"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { UserProfile } from "@/lib/repositories/users-repository";
import { ProfileEditDrawer } from "@/components/profile/profile-edit-drawer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/user-avatar";

type ProfileInfoCardProps = {
  profile: UserProfile;
};

export function ProfileInfoCard({ profile }: ProfileInfoCardProps) {
  const t = useTranslations("Profile");
  const [open, setOpen] = useState(false);
  const name = profile.name || t("defaultName");

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
        <UserAvatar name={name} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold">{name}</h2>
          <p className="text-muted-foreground">{profile.area || t("defaultArea")}</p>
          <p className="text-sm">{profile.email}</p>
          <p className="mt-4 text-sm leading-6 text-foreground">{profile.bio || t("defaultBio")}</p>
          <Button className="mt-5" onClick={() => setOpen(true)} type="button">
            {t("edit")}
          </Button>
        </div>
      </CardContent>
      <ProfileEditDrawer onOpenChange={setOpen} open={open} profile={profile} />
    </Card>
  );
}
