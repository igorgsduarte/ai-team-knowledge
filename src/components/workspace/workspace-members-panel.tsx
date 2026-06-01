"use client";

import { useTranslations } from "next-intl";
import {
  createWorkspaceInviteFromForm,
  revokeWorkspaceInviteFromFormAction,
} from "@/app/actions/workspace-invites";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { WorkspaceMember } from "@/lib/types/domain";
import type { WorkspaceInvite } from "@/lib/types/workspace-lifecycle";

function SubmitInviteButton() {
  const t = useTranslations("WorkspaceSettings");

  return (
    <Button type="submit">
      {t("sendInvite")}
    </Button>
  );
}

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
    <Card>
      <CardHeader>
        <CardTitle>{t("membersTitle")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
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
      <form action={createWorkspaceInviteFromForm} className="space-y-3">
        <div className="grid gap-2">
          <Label htmlFor="invite-email">{t("inviteEmailLabel")}</Label>
          <Input
            id="invite-email"
            name="email"
            required
            type="email"
          />
        </div>
        <SubmitInviteButton />
      </form>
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
      </CardContent>
    </Card>
  );
}
