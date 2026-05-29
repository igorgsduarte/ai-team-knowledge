"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createWorkspaceInvite, revokeWorkspaceInvite } from "@/app/actions/workspace-invites";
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

export function WorkspaceMembersPanel({
  invites,
  members,
}: {
  members: WorkspaceMember[];
  invites: WorkspaceInvite[];
}) {
  const t = useTranslations("WorkspaceSettings");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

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
      <form
        action={(formData) => {
          startTransition(async () => {
            await createWorkspaceInvite(formData);
            router.refresh();
          });
        }}
        className="space-y-3"
      >
        <div className="grid gap-2">
          <Label htmlFor="invite-email">{t("inviteEmailLabel")}</Label>
          <Input
            id="invite-email"
            name="email"
            required
            type="email"
          />
        </div>
        <Button disabled={isPending} type="submit">
          {t("sendInvite")}
        </Button>
      </form>
      {invites.length > 0 ? (
        <ul className="divide-y divide-border">
          {invites.map((invite) => (
            <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0" key={invite.id}>
              <div className="grid gap-1">
                <span className="font-medium">{invite.email}</span>
                <span className="text-sm text-muted-foreground">{invite.role ?? "member"}</span>
              </div>
              <Button
                disabled={isPending}
                onClick={() => {
                  startTransition(async () => {
                    await revokeWorkspaceInvite(invite.id);
                    router.refresh();
                  });
                }}
                type="button"
                variant="outline"
              >
                {t("revokeInvite")}
              </Button>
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
