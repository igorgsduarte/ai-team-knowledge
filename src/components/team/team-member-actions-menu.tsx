"use client";

import { useTranslations } from "next-intl";
import {
  MoreVertical,
  Pencil,
  Trash2,
  UserCog,
  UserMinus,
  UserPlus,
} from "lucide-react";
import {
  removeWorkspaceMemberFromForm,
  setWorkspaceMemberStatusFromForm,
  updateWorkspaceMemberRoleFromForm,
} from "@/app/actions/team-members";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { WorkspaceMemberRole } from "@/lib/types/domain";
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

  if (!canManage || !canManageTarget(actorRole, actorUserId, member)) {
    return null;
  }

  const canPromoteAdmin = actorRole === "owner";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={t("actionsMenu")}
          size="icon"
          type="button"
          variant="ghost"
        >
          <MoreVertical size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => {
            onEdit();
          }}
        >
          <Pencil size={16} />
          {t("editMember")}
        </DropdownMenuItem>
        {canPromoteAdmin ? (
          <form action={updateWorkspaceMemberRoleFromForm}>
            <input name="userId" type="hidden" value={member.id} />
            <input name="role" type="hidden" value="admin" />
            <DropdownMenuItem asChild disabled={member.role === "admin"}>
              <button type="submit">
                <UserCog size={16} />
                {t("makeAdmin")}
              </button>
            </DropdownMenuItem>
          </form>
        ) : null}
        <form action={updateWorkspaceMemberRoleFromForm}>
          <input name="userId" type="hidden" value={member.id} />
          <input name="role" type="hidden" value="member" />
          <DropdownMenuItem asChild disabled={member.role === "member"}>
            <button type="submit">
              <UserCog size={16} />
              {t("makeMember")}
            </button>
          </DropdownMenuItem>
        </form>
        {member.status === "inactive" ? (
          <form action={setWorkspaceMemberStatusFromForm}>
            <input name="userId" type="hidden" value={member.id} />
            <input name="status" type="hidden" value="active" />
            <DropdownMenuItem asChild>
              <button type="submit">
                <UserPlus size={16} />
                {t("activateMember")}
              </button>
            </DropdownMenuItem>
          </form>
        ) : (
          <form action={setWorkspaceMemberStatusFromForm}>
            <input name="userId" type="hidden" value={member.id} />
            <input name="status" type="hidden" value="inactive" />
            <DropdownMenuItem asChild>
              <button type="submit">
                <UserMinus size={16} />
                {t("deactivateMember")}
              </button>
            </DropdownMenuItem>
          </form>
        )}
        <DropdownMenuSeparator />
        <form action={removeWorkspaceMemberFromForm}>
          <input name="userId" type="hidden" value={member.id} />
          <DropdownMenuItem asChild variant="destructive">
            <button
              onClick={(event) => {
                if (!window.confirm(t("deleteConfirm", { name: member.name || member.email || member.id }))) {
                  event.preventDefault();
                }
              }}
              type="submit"
            >
              <Trash2 size={16} />
              {t("deleteMember")}
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
