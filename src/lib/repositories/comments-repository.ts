import "server-only";
import { firestoreCollections, getFirestoreDb } from "@/lib/firebase/firestore";
import type { Comment } from "@/lib/types/domain";

const ENTITY_COLLECTION: Record<Comment["entityType"], string> = {
  agent: firestoreCollections.agents,
  knowledge: firestoreCollections.knowledge,
  skill: firestoreCollections.skills,
};

function commentsCollection(entityType: Comment["entityType"], entityId: string) {
  return getFirestoreDb()
    .collection(ENTITY_COLLECTION[entityType])
    .doc(entityId)
    .collection(firestoreCollections.comments);
}

export const commentsRepository = {
  async listByEntity(workspaceId: string, entityType: Comment["entityType"], entityId: string): Promise<Comment[]> {
    const snapshot = await commentsCollection(entityType, entityId).where("workspaceId", "==", workspaceId).get();

    return snapshot.docs
      .map((doc) => doc.data() as Comment)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async countByEntities(
    workspaceId: string,
    entityType: Comment["entityType"],
    entityIds: string[]
  ): Promise<Record<string, number>> {
    const ids = new Set(entityIds);
    const counts = Object.fromEntries(entityIds.map((entityId) => [entityId, 0]));
    if (ids.size === 0) {
      return counts;
    }

    await Promise.all(
      [...ids].map(async (entityId) => {
        const snapshot = await commentsCollection(entityType, entityId)
          .where("workspaceId", "==", workspaceId)
          .get();
        counts[entityId] = snapshot.size;
      })
    );

    return counts;
  },

  async getById(workspaceId: string, commentId: string): Promise<Comment | null> {
    const snapshot = await getFirestoreDb()
      .collectionGroup(firestoreCollections.comments)
      .where("workspaceId", "==", workspaceId)
      .where("id", "==", commentId)
      .limit(1)
      .get();
    const doc = snapshot.docs[0];
    if (!doc) {
      return null;
    }
    const item = doc.data() as Comment;
    if (item.workspaceId !== workspaceId) {
      return null;
    }
    return item;
  },

  async create(workspaceId: string, input: Omit<Comment, "id" | "workspaceId" | "createdAt">): Promise<Comment> {
    const item: Comment = {
      id: crypto.randomUUID(),
      workspaceId,
      createdAt: new Date().toISOString(),
      ...input,
    };

    await commentsCollection(item.entityType, item.entityId).doc(item.id).set(item);
    return item;
  },

  async update(workspaceId: string, commentId: string, body: string): Promise<Comment | null> {
    const item = await this.getById(workspaceId, commentId);
    if (!item) {
      return null;
    }
    const updated: Comment = {
      ...item,
      body,
    };
    await commentsCollection(updated.entityType, updated.entityId).doc(commentId).set(updated);
    return updated;
  },

  async delete(workspaceId: string, commentId: string): Promise<boolean> {
    const item = await this.getById(workspaceId, commentId);
    if (!item) {
      return false;
    }
    await commentsCollection(item.entityType, item.entityId).doc(commentId).delete();
    return true;
  },
};
