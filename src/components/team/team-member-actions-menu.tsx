"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import {
  MoreVertical,
  Pencil,
  Trash2,
  UserCog,
  UserMinus,
  UserPlus,
} from "lucide-react";
import {
  removeWorkspaceMember,
  setWorkspaceMemberStatus,
  updateWorkspaceMemberRole,
} from "@/app/actions/team-members";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { WorkspaceMemberRole, WorkspaceMemberStatus } from "@/lib/types/domain";
import type { WorkspaceUserProfile } from "@/lib/repositories/users-repository";

type TeamMemberActionsMenuProps = {
  actorRole: WorkspaceMemberRole;
  actorUserId: string;
  canManage: boolean;
  member: WorkspaceUserProfile;
  onEdit: () => void;
};

function canManageTarget(
  actorRole: WorkspaceMemberRole,
  actorUserId: string,
  member: WorkspaceUserProfile
): boolean {
  if (member.role === "owner") {
    return false;
  }

  if (member.id === actorUserId) {
    return false;
  }

  if (actorRole === "admin" && member.role === "admin") {
    return false;
  }

  return true;
}

export function TeamMemberActionsMenu({
  actorRole,
  actorUserId,
  canManage,
  member,
  onEdit,
}: TeamMemberActionsMenuProps) {
  const t = useTranslations("Team");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (!canManage || !canManageTarget(actorRole, actorUserId, member)) {
    return null;
  }

  function run(action: () => Promise<void>) {
    startTransition(async () => {
      await action();
      router.refresh();
    });
  }

  function onRoleChange(role: Extract<WorkspaceMemberRole, "admin" | "member">) {
    run(() => updateWorkspaceMemberRole(member.id, role));
  }

  function onStatusChange(status: WorkspaceMemberStatus) {
    run(() => setWorkspaceMemberStatus(member.id, status));
  }

  function onRemove() {
    if (!window.confirm(t("deleteConfirm", { name: member.name || member.email || member.id }))) {
      return;
    }

    run(() => removeWorkspaceMember(member.id));
  }

  const canPromoteAdmin = actorRole === "owner";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={t("actionsMenu")}
          disabled={pending}
          size="icon"
          type="button"
          variant="ghost"
        >
          <MoreVertical size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          disabled={pending}
          onClick={() => {
            onEdit();
          }}
        >
          <Pencil size={16} />
          {t("editMember")}
        </DropdownMenuItem>
        {canPromoteAdmin ? (
          <DropdownMenuItem
            disabled={pending || member.role === "admin"}
            onClick={() => onRoleChange("admin")}
          >
            <UserCog size={16} />
            {t("makeAdmin")}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          disabled={pending || member.role === "member"}
          onClick={() => onRoleChange("member")}
        >
          <UserCog size={16} />
          {t("makeMember")}
        </DropdownMenuItem>
        {member.status === "inactive" ? (
          <DropdownMenuItem
            disabled={pending}
            onClick={() => onStatusChange("active")}
          >
            <UserPlus size={16} />
            {t("activateMember")}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            disabled={pending}
            onClick={() => onStatusChange("inactive")}
          >
            <UserMinus size={16} />
            {t("deactivateMember")}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={pending} onClick={onRemove} variant="destructive">
          <Trash2 size={16} />
          {t("deleteMember")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
