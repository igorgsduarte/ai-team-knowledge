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
      ? "border-sky-200 bg-sky-50 text-sky-700"
      : "border-violet-200 bg-violet-50 text-violet-700";
  }
  if (props.kind === "member") {
    return props.value === "active"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-slate-200 bg-slate-50 text-slate-600";
  }
  const levels: Record<UserSkillLevel, string> = {
    advanced: "border-blue-200 bg-blue-50 text-blue-700",
    beginner: "border-amber-200 bg-amber-50 text-amber-700",
    intermediate: "border-indigo-200 bg-indigo-50 text-indigo-700",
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
