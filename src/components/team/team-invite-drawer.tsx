"use client";

import { FormEvent, KeyboardEvent, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { sendWorkspaceInvites } from "@/app/actions/team-members";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { WorkspaceInviteRole } from "@/lib/types/workspace-lifecycle";

type TeamInviteDrawerProps = {
  actorRole: "admin" | "owner";
};

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function TeamInviteDrawer({ actorRole }: TeamInviteDrawerProps) {
  const t = useTranslations("Team");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [role, setRole] = useState<WorkspaceInviteRole>("member");
  const [pending, startTransition] = useTransition();

  function resetForm() {
    setEmailInput("");
    setEmails([]);
    setRole("member");
  }

  function addEmail(raw: string) {
    const email = raw.trim().toLowerCase();
    if (!email || !isValidEmail(email) || emails.includes(email)) {
      return;
    }
    setEmails((current) => [...current, email]);
    setEmailInput("");
  }

  function onEmailKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      addEmail(emailInput);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const pendingEmail = emailInput.trim();
    const nextEmails = [...emails];
    if (pendingEmail && isValidEmail(pendingEmail) && !nextEmails.includes(pendingEmail.toLowerCase())) {
      nextEmails.push(pendingEmail.toLowerCase());
    }

    if (nextEmails.length === 0) {
      return;
    }

    startTransition(async () => {
      await sendWorkspaceInvites({ emails: nextEmails, role });
      resetForm();
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} type="button">
        <Plus aria-hidden size={16} />
        {t("sendInvite")}
      </Button>
      <Drawer
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            resetForm();
          }
        }}
        open={open}
        title={t("inviteDrawerTitle")}
      >
        <form className="grid gap-5" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="team-invite-email">{t("inviteEmailLabel")}</Label>
            <Input
              id="team-invite-email"
              onBlur={() => addEmail(emailInput)}
              onChange={(event) => setEmailInput(event.target.value)}
              onKeyDown={onEmailKeyDown}
              placeholder={t("inviteEmailPlaceholder")}
              type="email"
              value={emailInput}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="team-invite-role">{t("inviteRoleLabel")}</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
              id="team-invite-role"
              onChange={(event) => setRole(event.target.value as WorkspaceInviteRole)}
              value={role}
            >
              <option value="member">{t("role.member")}</option>
              {actorRole === "owner" ? <option value="admin">{t("role.admin")}</option> : null}
            </select>
          </div>
          {emails.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {emails.map((email) => (
                <li className="inline-flex items-center gap-2 rounded-md border border-border bg-muted px-2 py-1 text-sm" key={email}>
                  <span>{email}</span>
                  <button
                    aria-label={t("removeEmail", { email })}
                    className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30"
                    onClick={() => setEmails((current) => current.filter((entry) => entry !== email))}
                    type="button"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Button disabled={pending} type="submit">
            {pending ? t("sendingInvites") : t("sendInvites", { count: emails.length || 1 })}
          </Button>
        </form>
      </Drawer>
    </>
  );
}
