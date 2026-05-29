"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { revokeWorkspaceInvite } from "@/app/actions/workspace-invites";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RelativeTime } from "@/components/ui/relative-time";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from "@/components/ui/user-avatar";
import { TeamMemberActionsMenu } from "@/components/team/team-member-actions-menu";
import { TeamMemberEditDrawer } from "@/components/team/team-member-edit-drawer";
import type { WorkspaceUserProfile } from "@/lib/repositories/users-repository";
import type { WorkspaceMemberRole } from "@/lib/types/domain";
import type { WorkspaceInvite } from "@/lib/types/workspace-lifecycle";

type TeamMembersTableProps = {
  actorRole: WorkspaceMemberRole;
  actorUserId: string;
  canManage: boolean;
  invites: WorkspaceInvite[];
  members: WorkspaceUserProfile[];
  query: string;
};

function roleLabelKey(role: WorkspaceMemberRole): "role.admin" | "role.member" | "role.owner" {
  if (role === "owner") {
    return "role.owner";
  }
  if (role === "admin") {
    return "role.admin";
  }
  return "role.member";
}

export function TeamMembersTable({
  actorRole,
  actorUserId,
  canManage,
  invites,
  members,
  query,
}: TeamMembersTableProps) {
  const t = useTranslations("Team");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editMember, setEditMember] = useState<WorkspaceUserProfile | null>(null);

  const filteredMembers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return members;
    }

    return members.filter((member) => {
      const name = (member.name || "").toLowerCase();
      const email = (member.email || "").toLowerCase();
      return name.includes(normalized) || email.includes(normalized);
    });
  }, [members, query]);

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("columnUser")}</TableHead>
                <TableHead>{t("columnRole")}</TableHead>
                <TableHead>{t("columnStatus")}</TableHead>
                <TableHead>{t("columnLastActive")}</TableHead>
                {canManage ? <TableHead className="text-right">{t("columnActions")}</TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.map((member) => {
                const name = member.name || member.email || t("unknownMember");
                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <UserAvatar name={name} size="md" />
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">{name}</p>
                          <p className="truncate text-sm text-muted-foreground">{member.email || "—"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{t(roleLabelKey(member.role))}</TableCell>
                    <TableCell>
                      <StatusBadge
                        kind="member"
                        label={member.status === "inactive" ? t("status.inactive") : t("status.active")}
                        value={member.status}
                      />
                    </TableCell>
                    <TableCell>
                      {member.updatedAt ? (
                        <RelativeTime date={member.updatedAt} />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    {canManage ? (
                      <TableCell className="text-right">
                        <TeamMemberActionsMenu
                          actorRole={actorRole}
                          actorUserId={actorUserId}
                          canManage={canManage}
                          member={member}
                          onEdit={() => setEditMember(member)}
                        />
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })}
              {filteredMembers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={canManage ? 5 : 4}>
                    <EmptyState className="border-0 bg-transparent" title={t("emptyMembers")} />
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {canManage && invites.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{t("pendingInvitesTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
          <ul className="divide-y divide-border">
            {invites.map((invite) => (
              <li className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0" key={invite.id}>
                <div className="grid gap-1">
                  <span className="font-medium">{invite.email}</span>
                  <span className="text-sm text-muted-foreground">{t(`role.${invite.role ?? "member"}`)}</span>
                </div>
                <Button
                  disabled={pending}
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
          </CardContent>
        </Card>
      ) : null}

      <TeamMemberEditDrawer
        member={editMember}
        onOpenChange={(open) => {
          if (!open) {
            setEditMember(null);
          }
        }}
        open={Boolean(editMember)}
      />
    </>
  );
}
