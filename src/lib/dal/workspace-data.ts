import "server-only";

import { unstable_cache } from "next/cache";
import { collectAuthors, collectTags, type AuthorOption } from "@/lib/entity-list-filters";
import { authorizeWorkspaceForCachedRead } from "@/lib/dal/session";
import { agentsRepository } from "@/lib/repositories/agents-repository";
import { commentsRepository } from "@/lib/repositories/comments-repository";
import { knowledgeRepository } from "@/lib/repositories/knowledge-repository";
import { mcpRepository } from "@/lib/repositories/mcp-repository";
import { skillsRepository } from "@/lib/repositories/skills-repository";
import { userSkillsRepository } from "@/lib/repositories/user-skills-repository";
import { usersRepository, type UserProfile, type WorkspaceUserProfile } from "@/lib/repositories/users-repository";
import { workspaceInvitesRepository } from "@/lib/repositories/workspace-invites-repository";
import { workspacesRepository } from "@/lib/repositories/workspaces-repository";
import type { Agent, Comment, KnowledgeItem, Skill, UserSkill, Workspace, WorkspaceMemberRole } from "@/lib/types/domain";
import type { McpWorkspaceSettings } from "@/lib/types/mcp";
import type { WorkspaceInvite } from "@/lib/types/workspace-lifecycle";

const CACHE_REVALIDATE_SECONDS = 60;
const UNKNOWN_AUTHOR = "Unknown";

type AuthenticatedPageData = {
  currentUserEmail?: string;
  currentUserId: string;
  permissions: {
    canManageTeam: boolean;
    canManageWorkspace: boolean;
    role: WorkspaceMemberRole;
  };
  workspaceId: string;
};

export type EntityPageCard<TItem> = {
  authorName: string;
  comments: Comment[];
  commentCount: number;
  content: string;
  item: TItem;
  searchText: string;
};

export type KnowledgePageData = AuthenticatedPageData & {
  authorNames: Record<string, string>;
  authors: AuthorOption[];
  cards: EntityPageCard<KnowledgeItem>[];
  items: KnowledgeItem[];
  tags: string[];
};

export type AgentPageData = AuthenticatedPageData & {
  authorNames: Record<string, string>;
  authors: AuthorOption[];
  cards: Array<EntityPageCard<Agent> & { agent: Agent }>;
  agents: Agent[];
  tags: string[];
};

export type SkillPageData = AuthenticatedPageData & {
  authorNames: Record<string, string>;
  authors: AuthorOption[];
  cards: Array<
    EntityPageCard<Skill> & {
      memberCount: number;
      skill: Skill;
      userSkill: UserSkill | null;
    }
  >;
  skills: Skill[];
  tags: string[];
  userSkills: UserSkill[];
};

export type TeamPageData = AuthenticatedPageData & {
  actorRole: WorkspaceMemberRole;
  actorUserId: string;
  canManage: boolean;
  invites: WorkspaceInvite[];
  members: WorkspaceUserProfile[];
};

export type ProfilePageData = AuthenticatedPageData & {
  profile: UserProfile | null;
  skills: Skill[];
  userSkills: UserSkill[];
};

export type WorkspaceSettingsPageData = AuthenticatedPageData & {
  invites: WorkspaceInvite[];
  mcpKeyCount: number;
  mcpSettings: McpWorkspaceSettings | null;
  stats: {
    fileCount: number;
    memberCount: number;
    name: string;
    purgeScheduledAt?: string;
    status: string;
    workspaceId: string;
  };
  workspace: Workspace;
};

export type DashboardPageData = AuthenticatedPageData & {
  counts: {
    agents: number;
    knowledge: number;
    members: number;
    skills: number;
  };
  latest: {
    agents: Agent[];
    knowledge: KnowledgeItem[];
    skills: Skill[];
  };
  workspace: Workspace | null;
};

export type BoardPageData = AuthenticatedPageData & {
  agents: Agent[];
  knowledge: KnowledgeItem[];
  skills: Skill[];
};

function buildAuthorNames(members: WorkspaceUserProfile[]): Record<string, string> {
  return Object.fromEntries(
    members.map((member) => [member.id, member.name ?? member.email ?? UNKNOWN_AUTHOR])
  );
}

function baseAuthenticatedData(
  workspaceId: string,
  userId: string,
  role: WorkspaceMemberRole,
  email?: string
): AuthenticatedPageData {
  return {
    currentUserEmail: email,
    currentUserId: userId,
    permissions: {
      canManageTeam: role === "owner" || role === "admin",
      canManageWorkspace: role === "owner",
      role,
    },
    workspaceId,
  };
}

const getKnowledgePageDataCached = unstable_cache(
  async (workspaceId: string): Promise<Omit<KnowledgePageData, keyof AuthenticatedPageData>> => {
    const [itemsWithContent, members] = await Promise.all([
      knowledgeRepository.listWithContent(workspaceId),
      usersRepository.getUsersByWorkspace(workspaceId),
    ]);
    const authorNames = buildAuthorNames(members);
    const commentCounts = await commentsRepository.countByEntities(
      workspaceId,
      "knowledge",
      itemsWithContent.map((item) => item.id)
    );
    const commentsByEntity = Object.fromEntries(
      await Promise.all(
        itemsWithContent.map(async (item) => [
          item.id,
          await commentsRepository.listByEntity(workspaceId, "knowledge", item.id),
        ])
      )
    );
    const items = itemsWithContent.map(({ content: _content, ...item }) => item);

    return {
      authorNames,
      authors: collectAuthors(items, authorNames, UNKNOWN_AUTHOR),
      cards: itemsWithContent.map(({ content, ...item }) => ({
        authorName: authorNames[item.createdBy] ?? UNKNOWN_AUTHOR,
        comments: commentsByEntity[item.id] ?? [],
        commentCount: commentCounts[item.id] ?? 0,
        content: content ?? item.body ?? item.summary ?? "",
        item,
        searchText: `${item.title} ${item.summary ?? ""} ${content ?? item.body ?? ""} ${item.tags.join(" ")}`,
      })),
      items,
      tags: collectTags(items),
    };
  },
  ["workspace-data", "knowledge"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getAgentsPageDataCached = unstable_cache(
  async (workspaceId: string): Promise<Omit<AgentPageData, keyof AuthenticatedPageData>> => {
    const [agentsWithContent, members] = await Promise.all([
      agentsRepository.listWithContent(workspaceId),
      usersRepository.getUsersByWorkspace(workspaceId),
    ]);
    const authorNames = buildAuthorNames(members);
    const commentCounts = await commentsRepository.countByEntities(
      workspaceId,
      "agent",
      agentsWithContent.map((agent) => agent.id)
    );
    const commentsByEntity = Object.fromEntries(
      await Promise.all(
        agentsWithContent.map(async (agent) => [
          agent.id,
          await commentsRepository.listByEntity(workspaceId, "agent", agent.id),
        ])
      )
    );
    const agents = agentsWithContent.map(({ content: _content, ...agent }) => agent);

    return {
      agents,
      authorNames,
      authors: collectAuthors(agents, authorNames, UNKNOWN_AUTHOR),
      cards: agentsWithContent.map(({ content, ...agent }) => ({
        agent,
        authorName: authorNames[agent.createdBy] ?? UNKNOWN_AUTHOR,
        comments: commentsByEntity[agent.id] ?? [],
        commentCount: commentCounts[agent.id] ?? 0,
        content: content ?? agent.summary ?? "",
        item: agent,
        searchText: `${agent.title ?? agent.name} ${agent.description ?? agent.summary ?? ""} ${agent.installationNotes ?? ""} ${content ?? ""} ${(agent.tags ?? []).join(" ")}`,
      })),
      tags: collectTags(agents),
    };
  },
  ["workspace-data", "agents"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getSkillsPageDataCached = unstable_cache(
  async (
    workspaceId: string,
    userId: string
  ): Promise<Omit<SkillPageData, keyof AuthenticatedPageData>> => {
    const [skillsWithContent, members, userSkills] = await Promise.all([
      skillsRepository.listWithContent(workspaceId),
      usersRepository.getUsersByWorkspace(workspaceId),
      userSkillsRepository.listByUser(workspaceId, userId),
    ]);
    const authorNames = buildAuthorNames(members);
    const skillIds = skillsWithContent.map((skill) => skill.id);
    const [commentCounts, memberCounts] = await Promise.all([
      commentsRepository.countByEntities(workspaceId, "skill", skillIds),
      userSkillsRepository.countBySkills(workspaceId, skillIds),
    ]);
    const commentsByEntity = Object.fromEntries(
      await Promise.all(
        skillsWithContent.map(async (skill) => [
          skill.id,
          await commentsRepository.listByEntity(workspaceId, "skill", skill.id),
        ])
      )
    );
    const userSkillBySkillId = Object.fromEntries(
      userSkills.map((userSkill) => [userSkill.skillId, userSkill])
    );
    const skills = skillsWithContent.map(({ content: _content, ...skill }) => skill);

    return {
      authorNames,
      authors: collectAuthors(skills, authorNames, UNKNOWN_AUTHOR),
      cards: skillsWithContent.map(({ content, ...skill }) => ({
        authorName: authorNames[skill.createdBy] ?? UNKNOWN_AUTHOR,
        comments: commentsByEntity[skill.id] ?? [],
        commentCount: commentCounts[skill.id] ?? 0,
        content: content ?? skill.prompt ?? "",
        item: skill,
        memberCount: memberCounts[skill.id] ?? 0,
        searchText: `${skill.title ?? skill.name} ${skill.description ?? ""} ${skill.installationNotes ?? ""} ${content ?? skill.prompt ?? ""} ${(skill.tags ?? []).join(" ")}`,
        skill,
        userSkill: userSkillBySkillId[skill.id] ?? null,
      })),
      skills,
      tags: collectTags(skills),
      userSkills,
    };
  },
  ["workspace-data", "skills"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getTeamPageDataCached = unstable_cache(
  async (
    workspaceId: string,
    includeInvites: boolean
  ): Promise<Pick<TeamPageData, "invites" | "members">> => {
    const [members, invites] = await Promise.all([
      usersRepository.getUsersByWorkspace(workspaceId),
      includeInvites ? workspaceInvitesRepository.listPendingByWorkspace(workspaceId) : [],
    ]);

    return { invites, members };
  },
  ["workspace-data", "team"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getProfilePageDataCached = unstable_cache(
  async (
    workspaceId: string,
    userId: string
  ): Promise<Omit<ProfilePageData, keyof AuthenticatedPageData>> => {
    const [profile, skills, userSkills] = await Promise.all([
      usersRepository.getUserProfileByWorkspace(workspaceId, userId),
      skillsRepository.list(workspaceId),
      userSkillsRepository.listByUser(workspaceId, userId),
    ]);

    return { profile, skills, userSkills };
  },
  ["workspace-data", "profile"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getWorkspaceSettingsPageDataCached = unstable_cache(
  async (
    workspaceId: string
  ): Promise<Omit<WorkspaceSettingsPageData, keyof AuthenticatedPageData>> => {
    const [workspace, stats, invites, mcpSettings, mcpKeyCount] = await Promise.all([
      workspacesRepository.getById(workspaceId),
      workspacesRepository.getWorkspaceStats(workspaceId),
      workspaceInvitesRepository.listPendingByWorkspace(workspaceId),
      mcpRepository.getWorkspaceMcp(workspaceId),
      mcpRepository.countActiveKeys(workspaceId),
    ]);
    if (!workspace || !stats) {
      throw new Error("WORKSPACE_NOT_FOUND");
    }

    return {
      invites,
      mcpKeyCount,
      mcpSettings,
      stats: {
        ...stats,
        status: stats.status ?? "active",
      },
      workspace,
    };
  },
  ["workspace-data", "workspace-settings"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getDashboardPageDataCached = unstable_cache(
  async (workspaceId: string): Promise<Omit<DashboardPageData, keyof AuthenticatedPageData>> => {
    const [workspace, knowledge, skills, agents, members] = await Promise.all([
      workspacesRepository.getById(workspaceId),
      knowledgeRepository.list(workspaceId),
      skillsRepository.list(workspaceId),
      agentsRepository.list(workspaceId),
      usersRepository.getUsersByWorkspace(workspaceId),
    ]);

    return {
      counts: {
        agents: agents.length,
        knowledge: knowledge.length,
        members: members.length,
        skills: skills.length,
      },
      latest: {
        agents: agents.slice(0, 5),
        knowledge: knowledge.slice(0, 5),
        skills: skills.slice(0, 5),
      },
      workspace,
    };
  },
  ["workspace-data", "dashboard"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getBoardPageDataCached = unstable_cache(
  async (workspaceId: string): Promise<Omit<BoardPageData, keyof AuthenticatedPageData>> => {
    const [knowledge, skills, agents] = await Promise.all([
      knowledgeRepository.list(workspaceId),
      skillsRepository.list(workspaceId),
      agentsRepository.list(workspaceId),
    ]);

    return { agents, knowledge, skills };
  },
  ["workspace-data", "board"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

export async function loadKnowledgePageData(workspaceId?: string): Promise<KnowledgePageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getKnowledgePageDataCached(auth.workspaceId)),
  };
}

export async function loadAgentsPageData(workspaceId?: string): Promise<AgentPageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getAgentsPageDataCached(auth.workspaceId)),
  };
}

export async function loadSkillsPageData(workspaceId?: string): Promise<SkillPageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getSkillsPageDataCached(auth.workspaceId, auth.userId)),
  };
}

export async function loadTeamPageData(workspaceId?: string): Promise<TeamPageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  const canManage = member.role === "owner" || member.role === "admin";
  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getTeamPageDataCached(auth.workspaceId, canManage)),
    actorRole: member.role,
    actorUserId: auth.userId,
    canManage,
  };
}

export async function loadProfilePageData(workspaceId?: string): Promise<ProfilePageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getProfilePageDataCached(auth.workspaceId, auth.userId)),
  };
}

export async function loadWorkspaceSettingsPageData(
  workspaceId?: string
): Promise<WorkspaceSettingsPageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  if (member.role !== "owner") {
    throw new Error("WORKSPACE_OWNER_REQUIRED");
  }

  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getWorkspaceSettingsPageDataCached(auth.workspaceId)),
  };
}

export async function loadDashboardPageData(workspaceId?: string): Promise<DashboardPageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getDashboardPageDataCached(auth.workspaceId)),
  };
}

export async function loadBoardPageData(workspaceId?: string): Promise<BoardPageData> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    ...baseAuthenticatedData(auth.workspaceId, auth.userId, member.role, auth.email),
    ...(await getBoardPageDataCached(auth.workspaceId)),
  };
}
