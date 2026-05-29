"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { updateWorkspaceMemberProfile } from "@/app/actions/team-members";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { WorkspaceUserProfile } from "@/lib/repositories/users-repository";

type TeamMemberEditDrawerProps = {
  member: WorkspaceUserProfile | null;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

export function TeamMemberEditDrawer({ member, onOpenChange, open }: TeamMemberEditDrawerProps) {
  const t = useTranslations("Team");
  const profileT = useTranslations("Profile");
  const [pending, startTransition] = useTransition();

  if (!member) {
    return null;
  }

  function onSubmit(formData: FormData) {
    if (!member) {
      return;
    }

    const targetId = member.id;
    startTransition(async () => {
      await updateWorkspaceMemberProfile(targetId, {
        area: String(formData.get("area") || ""),
        bio: String(formData.get("bio") || ""),
        name: String(formData.get("name") || ""),
      });
      onOpenChange(false);
    });
  }

  return (
    <Drawer onOpenChange={onOpenChange} open={open} title={t("editDrawerTitle")}>
      <form action={onSubmit} className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="team-member-name">{profileT("fieldName")}</Label>
          <Input defaultValue={member.name} id="team-member-name" name="name" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="team-member-area">{profileT("fieldArea")}</Label>
          <Input defaultValue={member.area} id="team-member-area" name="area" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="team-member-bio">{profileT("fieldBio")}</Label>
          <Textarea defaultValue={member.bio} id="team-member-bio" name="bio" rows={5} />
        </div>
        <Button disabled={pending} type="submit">
          {pending ? profileT("saving") : profileT("saveProfile")}
        </Button>
      </form>
    </Drawer>
  );
}
