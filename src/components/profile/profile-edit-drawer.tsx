"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { updateProfileFromState, type ActionState } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { UserProfile } from "@/lib/repositories/users-repository";

type ProfileEditDrawerProps = {
  onOpenChange: (open: boolean) => void;
  open: boolean;
  profile: UserProfile;
};

export function ProfileEditDrawer({ onOpenChange, open, profile }: ProfileEditDrawerProps) {
  const t = useTranslations("Profile");
  const [state, formAction, pending] = useActionState<ActionState, FormData>(updateProfileFromState, {
    ok: false,
    error: "",
  });

  useEffect(() => {
    if (state.ok) {
      onOpenChange(false);
    }
  }, [onOpenChange, state]);

  return (
    <Drawer onOpenChange={onOpenChange} open={open} title={t("editDrawerTitle")}>
      <form action={formAction} className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="profile-name">{t("fieldName")}</Label>
          <Input defaultValue={profile.name} id="profile-name" name="name" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="profile-area">{t("fieldArea")}</Label>
          <Input defaultValue={profile.area} id="profile-area" name="area" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="profile-bio">{t("fieldBio")}</Label>
          <Textarea defaultValue={profile.bio} id="profile-bio" name="bio" rows={5} />
        </div>
        <Button disabled={pending} type="submit">
          {pending ? t("saving") : t("saveProfile")}
        </Button>
        {!state.ok && state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      </form>
    </Drawer>
  );
}
