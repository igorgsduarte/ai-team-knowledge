import { beforeEach, describe, expect, it, vi } from "vitest";

const firestore = vi.hoisted(() => {
  const set = vi.fn();
  const get = vi.fn();
  const collection = vi.fn();
  const collectionGroup = vi.fn();

  return {
    collection,
    collectionGroup,
    get,
    set,
  };
});

vi.mock("server-only", () => ({}));

vi.mock("@/lib/firebase/firestore", () => ({
  firestoreCollections: {
    agents: "agents",
    comments: "comments",
    knowledge: "knowledge",
    skills: "skills",
  },
  getFirestoreDb: () => ({
    collection: firestore.collection,
    collectionGroup: firestore.collectionGroup,
  }),
}));

describe("commentsRepository", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("creates skill comments in the skill comments subcollection", async () => {
    const commentDoc = { set: firestore.set };
    const commentsCollection = { doc: vi.fn(() => commentDoc) };
    const entityDoc = { collection: vi.fn(() => commentsCollection) };
    const entityCollection = { doc: vi.fn(() => entityDoc) };
    firestore.collection.mockReturnValue(entityCollection);

    const { commentsRepository } = await import("@/lib/repositories/comments-repository");

    await commentsRepository.create("ws-1", {
      body: "Useful installation note.",
      createdBy: "user-1",
      entityId: "skill-1",
      entityType: "skill",
    });

    expect(firestore.collection).toHaveBeenCalledWith("skills");
    expect(entityCollection.doc).toHaveBeenCalledWith("skill-1");
    expect(entityDoc.collection).toHaveBeenCalledWith("comments");
    expect(firestore.set).toHaveBeenCalledWith(
      expect.objectContaining({
        body: "Useful installation note.",
        entityId: "skill-1",
        entityType: "skill",
        workspaceId: "ws-1",
      })
    );
  });

  it("finds comments by id through the comments collection group", async () => {
    const limit = vi.fn(() => ({ get: firestore.get }));
    const secondWhere = vi.fn(() => ({ limit }));
    const firstWhere = vi.fn(() => ({ where: secondWhere }));
    firestore.collectionGroup.mockReturnValue({ where: firstWhere });
    firestore.get.mockResolvedValue({
      docs: [
        {
          data: () => ({
            body: "Comment",
            createdAt: "2026-05-31T00:00:00.000Z",
            createdBy: "user-1",
            entityId: "agent-1",
            entityType: "agent",
            id: "comment-1",
            workspaceId: "ws-1",
          }),
        },
      ],
    });

    const { commentsRepository } = await import("@/lib/repositories/comments-repository");

    await expect(commentsRepository.getById("ws-1", "comment-1")).resolves.toEqual(
      expect.objectContaining({
        id: "comment-1",
        workspaceId: "ws-1",
      })
    );
    expect(firestore.collectionGroup).toHaveBeenCalledWith("comments");
    expect(firstWhere).toHaveBeenCalledWith("workspaceId", "==", "ws-1");
    expect(secondWhere).toHaveBeenCalledWith("id", "==", "comment-1");
  });
});
