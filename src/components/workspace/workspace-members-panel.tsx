"use client";

import { useTranslations } from "next-intl";
import { revokeWorkspaceInviteFromFormAction } from "@/app/actions/workspace-invites";
import { TeamInviteDrawer } from "@/components/team/team-invite-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { WorkspaceMember } from "@/lib/types/domain";
import type { WorkspaceInvite } from "@/lib/types/workspace-lifecycle";

function RevokeInviteButton() {
  const t = useTranslations("WorkspaceSettings");

  return (
    <Button type="submit" variant="outline">
      {t("revokeInvite")}
    </Button>
  );
}

export function WorkspaceMembersPanel({
  invites,
  members,
}: {
  members: WorkspaceMember[];
  invites: WorkspaceInvite[];
}) {
  const t = useTranslations("WorkspaceSettings");

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-foreground">{t("membersTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("membersSubtitle")}</p>
        </div>
        <TeamInviteDrawer actorRole="owner" />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("columnUser")}</TableHead>
            <TableHead>{t("columnRole")}</TableHead>
            <TableHead>{t("columnStatus")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.userId}>
              <TableCell className="font-medium">{member.userId}</TableCell>
              <TableCell>
                <Badge variant={member.role === "owner" ? "default" : "secondary"}>{member.role}</Badge>
              </TableCell>
              <TableCell>{member.status ?? "active"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Separator />
      {invites.length > 0 ? (
        <ul className="divide-y divide-border">
          {invites.map((invite) => (
            <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0" key={invite.id}>
              <div className="grid gap-1">
                <span className="font-medium">{invite.email}</span>
                <span className="text-sm text-muted-foreground">{invite.role ?? "member"}</span>
              </div>
              <form action={revokeWorkspaceInviteFromFormAction}>
                <input name="inviteId" type="hidden" value={invite.id} />
                <RevokeInviteButton />
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState className="min-h-28" title={t("noPendingInvites")} />
      )}
    </section>
  );
}
