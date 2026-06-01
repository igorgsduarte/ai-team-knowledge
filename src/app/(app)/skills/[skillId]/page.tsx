import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { SkillDetailPageClient } from "@/components/skills/skill-detail-page-client";
import { loadSkillDetailData } from "@/lib/dal/entity-data";

export default async function SkillDetailPage({ params }: { params: Promise<{ skillId: string }> }) {
  const { skillId } = await params;
  const data = await loadSkillDetailData(skillId);

  if (!data) {
    notFound();
  }

  return (
    <AppShell section="skills">
      <SkillDetailPageClient data={data} />
    </AppShell>
  );
}
