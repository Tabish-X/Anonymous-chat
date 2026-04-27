import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";
import * as rateLimit from "./rateLimit";

vi.mock("./db");
vi.mock("./rateLimit");

describe("Integration Tests", () => {
  const mockUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    role: "user" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const mockAdmin = {
    ...mockUser,
    id: 2,
    role: "admin" as const,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Invite Code Validation", () => {
    it("validates valid invite code", async () => {
      const mockCode = { id: 1, code: "TEST123", createdBy: 1, createdAt: new Date(), revokedAt: null, usageCount: 0 };
      vi.mocked(db.validateInviteCode).mockResolvedValue(mockCode as any);
      vi.mocked(db.incrementInviteCodeUsage).mockResolvedValue(undefined);

      const caller = appRouter.createCaller({ user: null, req: {}, res: {} } as any);
      const result = await caller.invites.validate({ code: "TEST123" });

      expect(result.success).toBe(true);
      expect(db.validateInviteCode).toHaveBeenCalledWith("TEST123");
      expect(db.incrementInviteCodeUsage).toHaveBeenCalledWith(1);
    });

    it("rejects invalid invite code", async () => {
      vi.mocked(db.validateInviteCode).mockResolvedValue(null);

      const caller = appRouter.createCaller({ user: null, req: {}, res: {} } as any);

      try {
        await caller.invites.validate({ code: "INVALID" });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("Post Creation", () => {
    it("creates post with rate limiting check", async () => {
      vi.mocked(rateLimit.checkRateLimit).mockResolvedValue(true);
      vi.mocked(db.createPost).mockResolvedValue({ insertId: 1 } as any);
      vi.mocked(rateLimit.recordAction).mockResolvedValue(undefined);

      const caller = appRouter.createCaller({ user: mockUser, req: {}, res: {} } as any);
      const result = await caller.posts.create({
        title: "Test Post",
        body: "Test body",
      });

      expect(result.success).toBe(true);
      expect(rateLimit.checkRateLimit).toHaveBeenCalledWith(1, "post");
      expect(db.createPost).toHaveBeenCalled();
      expect(rateLimit.recordAction).toHaveBeenCalledWith(1, "post");
    });

    it("blocks post creation when rate limited", async () => {
      vi.mocked(rateLimit.checkRateLimit).mockResolvedValue(false);

      const caller = appRouter.createCaller({ user: mockUser, req: {}, res: {} } as any);

      try {
        await caller.posts.create({
          title: "Test Post",
          body: "Test body",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("TOO_MANY_REQUESTS");
      }
    });
  });

  describe("Voting System", () => {
    it("allows vote on post", async () => {
      vi.mocked(rateLimit.checkRateLimit).mockResolvedValue(true);
      vi.mocked(db.getPostVote).mockResolvedValue(null);
      vi.mocked(db.upsertPostVote).mockResolvedValue(undefined);
      vi.mocked(rateLimit.recordAction).mockResolvedValue(undefined);

      const caller = appRouter.createCaller({ user: mockUser, req: {}, res: {} } as any);
      const result = await caller.votes.votePost({
        postId: 1,
        value: "1",
      });

      expect(result.success).toBe(true);
      expect(db.upsertPostVote).toHaveBeenCalledWith(1, 1, 1);
    });

    it("prevents duplicate votes", async () => {
      const existingVote = { id: 1, postId: 1, userId: 1, value: 1, createdAt: new Date(), updatedAt: new Date() };
      vi.mocked(rateLimit.checkRateLimit).mockResolvedValue(true);
      vi.mocked(db.getPostVote).mockResolvedValue(existingVote as any);

      const caller = appRouter.createCaller({ user: mockUser, req: {}, res: {} } as any);

      try {
        await caller.votes.votePost({
          postId: 1,
          value: "1",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("Admin Operations", () => {
    it("generates invite code as admin", async () => {
      vi.mocked(db.createInviteCode).mockResolvedValue(undefined);

      const caller = appRouter.createCaller({ user: mockAdmin, req: {}, res: {} } as any);
      const result = await caller.admin.generateInviteCode();

      expect(result.code).toBeDefined();
      expect(result.code.length).toBe(12);
      expect(db.createInviteCode).toHaveBeenCalled();
    });

    it("prevents non-admin from generating invite code", async () => {
      const caller = appRouter.createCaller({ user: mockUser, req: {}, res: {} } as any);

      try {
        await caller.admin.generateInviteCode();
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("lists users as admin", async () => {
      const users = [mockUser, mockAdmin];
      vi.mocked(db.getAllUsers).mockResolvedValue(users as any);

      const caller = appRouter.createCaller({ user: mockAdmin, req: {}, res: {} } as any);
      const result = await caller.admin.listUsers();

      expect(result).toHaveLength(2);
      expect(db.getAllUsers).toHaveBeenCalled();
    });
  });
});
