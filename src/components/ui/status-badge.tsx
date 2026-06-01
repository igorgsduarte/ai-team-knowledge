import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { KnowledgeType, UserSkillLevel, WorkspaceMemberStatus } from "@/lib/types/domain";

type StatusBadgeProps =
  | { kind: "knowledge"; label: string; value: KnowledgeType }
  | { kind: "member"; label: string; value: WorkspaceMemberStatus }
  | { kind: "skill"; label: string; value: UserSkillLevel };

function badgeClass(props: StatusBadgeProps): string {
  if (props.kind === "knowledge") {
    return props.value === "link"
      ? "status-badge--link"
      : "status-badge--article";
  }
  if (props.kind === "member") {
    return props.value === "active"
      ? "status-badge--done"
      : "status-badge--learning";
  }
  const levels: Record<UserSkillLevel, string> = {
    advanced: "status-badge--skill-advanced",
    beginner: "status-badge--skill-beginner",
    intermediate: "status-badge--skill-intermediate",
  };
  return levels[props.value];
}

export function StatusBadge(props: StatusBadgeProps) {
  return (
    <Badge className={cn("border", badgeClass(props))} variant="outline">
      {props.label}
    </Badge>
  );
}
