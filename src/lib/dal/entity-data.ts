import "server-only";

import { unstable_cache } from "next/cache";
import { authorizeWorkspaceForCachedRead } from "@/lib/dal/session";
import { agentsRepository } from "@/lib/repositories/agents-repository";
import { commentsRepository } from "@/lib/repositories/comments-repository";
import { knowledgeRepository } from "@/lib/repositories/knowledge-repository";
import { skillsRepository } from "@/lib/repositories/skills-repository";
import { usersRepository, type UserProfile } from "@/lib/repositories/users-repository";
import type { Agent, Comment, KnowledgeItem, Skill, WorkspaceMemberRole } from "@/lib/types/domain";

const CACHE_REVALIDATE_SECONDS = 60;

export type EntityDataType = Comment["entityType"];

type EntityRecordMap = {
  agent: Agent;
  knowledge: KnowledgeItem;
  skill: Skill;
};

type EntityDetailData<TType extends EntityDataType> = {
  author: UserProfile | null;
  authorNames: Record<string, string>;
  comments: Comment[];
  content: string;
  currentUserId: string;
  entity: EntityRecordMap[TType];
  entityType: TType;
  permissions: {
    canManageWorkspace: boolean;
    role: WorkspaceMemberRole;
  };
  workspaceId: string;
};

export type AgentDetailData = EntityDetailData<"agent">;
export type KnowledgeDetailData = EntityDetailData<"knowledge">;
export type SkillDetailData = EntityDetailData<"skill">;
export type EntityCommentsData = {
  comments: Comment[];
  currentUserId: string;
  entityId: string;
  entityType: EntityDataType;
  workspaceId: string;
};
export type EntityMarkdownContentData = {
  content: string;
  currentUserId: string;
  entityId: string;
  entityType: EntityDataType;
  workspaceId: string;
};

async function getEntity<TType extends EntityDataType>(
  workspaceId: string,
  entityType: TType,
  entityId: string
): Promise<EntityRecordMap[TType] | null> {
  if (entityType === "knowledge") {
    return knowledgeRepository.get(workspaceId, entityId) as Promise<EntityRecordMap[TType] | null>;
  }

  if (entityType === "skill") {
    return skillsRepository.get(workspaceId, entityId) as Promise<EntityRecordMap[TType] | null>;
  }

  return agentsRepository.get(workspaceId, entityId) as Promise<EntityRecordMap[TType] | null>;
}

async function getEntityContent(
  workspaceId: string,
  entityType: EntityDataType,
  entityId: string
): Promise<string | null> {
  if (entityType === "knowledge") {
    return knowledgeRepository.getContent(workspaceId, entityId);
  }

  if (entityType === "skill") {
    return skillsRepository.getContent(workspaceId, entityId);
  }

  return agentsRepository.getContent(workspaceId, entityId);
}

function fallbackContent(entityType: EntityDataType, entity: EntityRecordMap[EntityDataType]): string {
  if (entityType === "knowledge") {
    const item = entity as KnowledgeItem;
    return item.body ?? "";
  }

  if (entityType === "skill") {
    const skill = entity as Skill;
    return skill.body ?? "";
  }

  return (entity as Agent).body ?? "";
}

const getEntityDetailDataCached = unstable_cache(
  async <TType extends EntityDataType>(
    workspaceId: string,
    entityType: TType,
    entityId: string
  ): Promise<Omit<EntityDetailData<TType>, "currentUserId" | "permissions"> | null> => {
    const entity = await getEntity(workspaceId, entityType, entityId);
    if (!entity) {
      return null;
    }

    const [content, comments, author] = await Promise.all([
      getEntityContent(workspaceId, entityType, entityId),
      commentsRepository.listByEntity(workspaceId, entityType, entityId),
      usersRepository.getUserProfileByWorkspace(workspaceId, entity.createdBy),
    ]);
    const authorIds = Array.from(new Set([entity.createdBy, ...comments.map((comment) => comment.createdBy)]));
    const authorProfiles = await Promise.all(
      authorIds.map((authorId) => usersRepository.getUserProfileByWorkspace(workspaceId, authorId))
    );
    const authorNames = Object.fromEntries(
      authorIds.map((authorId, index) => [authorId, authorProfiles[index]?.name ?? authorProfiles[index]?.email ?? "Membro"])
    );

    return {
      author,
      authorNames,
      comments,
      content: content ?? fallbackContent(entityType, entity),
      entity,
      entityType,
      workspaceId,
    };
  },
  ["entity-data", "detail"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getEntityCommentsCached = unstable_cache(
  async (
    workspaceId: string,
    entityType: EntityDataType,
    entityId: string
  ): Promise<Comment[]> => commentsRepository.listByEntity(workspaceId, entityType, entityId),
  ["entity-data", "comments"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

const getEntityMarkdownContentCached = unstable_cache(
  async (workspaceId: string, entityType: EntityDataType, entityId: string): Promise<string> => {
    const entity = await getEntity(workspaceId, entityType, entityId);
    if (!entity) {
      return "";
    }

    return (await getEntityContent(workspaceId, entityType, entityId)) ?? fallbackContent(entityType, entity);
  },
  ["entity-data", "markdown-content"],
  { revalidate: CACHE_REVALIDATE_SECONDS }
);

async function loadEntityDetailData<TType extends EntityDataType>(
  entityType: TType,
  entityId: string,
  workspaceId?: string
): Promise<EntityDetailData<TType> | null> {
  const { auth, member } = await authorizeWorkspaceForCachedRead(workspaceId);
  const data = await getEntityDetailDataCached(auth.workspaceId, entityType, entityId);
  if (!data) {
    return null;
  }

  return {
    ...data,
    currentUserId: auth.userId,
    permissions: {
      canManageWorkspace: member.role === "owner",
      role: member.role,
    },
  };
}

export async function loadKnowledgeDetailData(
  knowledgeId: string,
  workspaceId?: string
): Promise<KnowledgeDetailData | null> {
  return loadEntityDetailData("knowledge", knowledgeId, workspaceId);
}

export async function loadSkillDetailData(
  skillId: string,
  workspaceId?: string
): Promise<SkillDetailData | null> {
  return loadEntityDetailData("skill", skillId, workspaceId);
}

export async function loadAgentDetailData(
  agentId: string,
  workspaceId?: string
): Promise<AgentDetailData | null> {
  return loadEntityDetailData("agent", agentId, workspaceId);
}

export async function loadEntityCommentsData(
  entityType: EntityDataType,
  entityId: string,
  workspaceId?: string
): Promise<EntityCommentsData> {
  const { auth } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    comments: await getEntityCommentsCached(auth.workspaceId, entityType, entityId),
    currentUserId: auth.userId,
    entityId,
    entityType,
    workspaceId: auth.workspaceId,
  };
}

export async function loadEntityMarkdownContentData(
  entityType: EntityDataType,
  entityId: string,
  workspaceId?: string
): Promise<EntityMarkdownContentData> {
  const { auth } = await authorizeWorkspaceForCachedRead(workspaceId);
  return {
    content: await getEntityMarkdownContentCached(auth.workspaceId, entityType, entityId),
    currentUserId: auth.userId,
    entityId,
    entityType,
    workspaceId: auth.workspaceId,
  };
}
