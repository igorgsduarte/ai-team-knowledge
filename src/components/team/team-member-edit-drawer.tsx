"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { updateWorkspaceMemberProfileFromState, type ActionState } from "@/app/actions/team-members";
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
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    updateWorkspaceMemberProfileFromState,
    { ok: false, error: "" }
  );

  useEffect(() => {
    if (state.ok) {
      onOpenChange(false);
    }
  }, [onOpenChange, state]);

  if (!member) {
    return null;
  }

  return (
    <Drawer onOpenChange={onOpenChange} open={open} title={t("editDrawerTitle")}>
      <form action={formAction} className="grid gap-5">
        <input name="userId" type="hidden" value={member.id} />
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
        {!state.ok && state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      </form>
    </Drawer>
  );
}
