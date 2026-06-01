import { LogOut } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { signOutAction } from "@/app/actions/auth";

export async function SignOutButton() {
  const t = await getTranslations("Shell");

  return (
    <form action={signOutAction}>
      <button className="sidebar-action" type="submit">
        <span aria-hidden="true"><LogOut size={16} strokeWidth={2.4} /></span>
        <strong>{t("nav.logout")}</strong>
      </button>
    </form>
  );
}
