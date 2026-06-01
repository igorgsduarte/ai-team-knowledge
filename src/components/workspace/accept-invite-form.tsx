"use client";

import { useTranslations } from "next-intl";
import { acceptWorkspaceInviteFromForm } from "@/app/actions/workspace-invites";

function AcceptInviteButton() {
  const t = useTranslations("WorkspaceSettings");

  return (
    <button className="primary-button" type="submit">
      {t("acceptInvite")}
    </button>
  );
}

export function AcceptInviteForm({ token }: { token: string }) {
  return (
    <form action={acceptWorkspaceInviteFromForm}>
      <input name="token" type="hidden" value={token} />
      <AcceptInviteButton />
    </form>
  );
}
