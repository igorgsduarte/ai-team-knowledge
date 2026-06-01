import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AgentDetailPageClient } from "@/components/agents/agent-detail-page-client";
import { loadAgentDetailData } from "@/lib/dal/entity-data";

export default async function AgentDetailPage({ params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  const data = await loadAgentDetailData(agentId);

  if (!data) {
    notFound();
  }

  return (
    <AppShell section="agents">
      <AgentDetailPageClient data={data} />
    </AppShell>
  );
}
