import { Briefcase } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { UserSkillLevel } from "@/lib/types/domain";
import type { UserProfile } from "@/lib/repositories/users-repository";

type TeamMemberCardProps = {
  levelLabels: Record<UserSkillLevel, string>;
  member: UserProfile;
  skills: Array<{ level: UserSkillLevel; name: string }>;
};

export function TeamMemberCard({ levelLabels, member, skills }: TeamMemberCardProps) {
  const name = member.name || member.email || "Member";

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-3">
        <UserAvatar name={name} size="lg" />
        <div className="min-w-0">
          <h2 className="font-semibold">{name}</h2>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <Briefcase aria-hidden size={14} />
            {member.area || "—"}
          </p>
        </div>
      </CardHeader>
      <CardContent>
      <ul className="grid gap-2">
        {skills.map((skill) => (
          <li className="flex items-center justify-between gap-3" key={`${member.id}-${skill.name}`}>
            <span>{skill.name}</span>
            <StatusBadge kind="skill" label={levelLabels[skill.level]} value={skill.level} />
          </li>
        ))}
        {skills.length === 0 ? <li className="text-sm text-muted-foreground">—</li> : null}
      </ul>
      </CardContent>
    </Card>
  );
}
