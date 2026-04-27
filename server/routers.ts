import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  validateInviteCode,
  incrementInviteCodeUsage,
  createPost,
  getPostsWithScores,
  getPostById,
  deletePost,
  createComment,
  getCommentsByPostId,
  getCommentById,
  deleteComment,
  getPostVote,
  upsertPostVote,
  getCommentVote,
  upsertCommentVote,
  getAllInviteCodes,
  createInviteCode,
  revokeInviteCode,
  getAllUsers,
  updateUserRole,
} from "./db";
import { checkRateLimit, recordAction } from "./rateLimit";
import {
  sanitizeInput,
  validateInputLength,
  validateUrl,
  INPUT_LIMITS,
} from "./sanitize";
import { nanoid } from "nanoid";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Invite code routes
  invites: router({
    validate: publicProcedure
      .input(z.object({ code: z.string().min(1).max(INPUT_LIMITS.inviteCode) }))
      .mutation(async ({ input }) => {
        const invite = await validateInviteCode(input.code);
        if (!invite) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or revoked invite code",
          });
        }
        await incrementInviteCodeUsage(invite.id);
        return { success: true };
      }),
  }),

  // Post routes
  posts: router({
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1).max(INPUT_LIMITS.postTitle),
          body: z.string().min(1).max(INPUT_LIMITS.postBody),
          url: z.string().url().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Rate limiting
        const canPost = await checkRateLimit(ctx.user!.id, "post");
        if (!canPost) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "Too many posts. Please wait before posting again.",
          });
        }

        // Validate URL if provided
        if (input.url && !validateUrl(input.url)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid URL format",
          });
        }

        // Sanitize input
        const sanitizedTitle = sanitizeInput(input.title);
        const sanitizedBody = sanitizeInput(input.body);

        await createPost({
          authorId: ctx.user!.id,
          title: sanitizedTitle,
          body: sanitizedBody,
          url: input.url,
          score: 0,
        });

        await recordAction(ctx.user!.id, "post");
        return { success: true };
      }),

    list: publicProcedure
      .input(
        z.object({
          sortBy: z.enum(["hot", "new", "top"]).default("hot"),
          limit: z.number().int().min(1).max(50).default(20),
          offset: z.number().int().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        const posts = await getPostsWithScores(
          input.sortBy,
          input.limit,
          input.offset
        );
        return posts;
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        const post = await getPostById(input.id);
        if (!post) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return post;
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        await deletePost(input.id);
        return { success: true };
      }),
  }),

  // Comment routes
  comments: router({
    create: protectedProcedure
      .input(
        z.object({
          postId: z.number().int(),
          body: z.string().min(1).max(INPUT_LIMITS.commentBody),
          parentCommentId: z.number().int().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Rate limiting
        const canComment = await checkRateLimit(ctx.user!.id, "comment");
        if (!canComment) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "Too many comments. Please wait before commenting again.",
          });
        }

        // Verify post exists
        const post = await getPostById(input.postId);
        if (!post) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
        }

        // Verify parent comment exists if provided
        if (input.parentCommentId) {
          const parentComment = await getCommentById(input.parentCommentId);
          if (!parentComment) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Parent comment not found",
            });
          }
        }

        // Sanitize input
        const sanitizedBody = sanitizeInput(input.body);

        await createComment({
          postId: input.postId,
          authorId: ctx.user!.id,
          parentCommentId: input.parentCommentId,
          body: sanitizedBody,
          score: 0,
        });

        await recordAction(ctx.user!.id, "comment");
        return { success: true };
      }),

    getByPostId: publicProcedure
      .input(z.object({ postId: z.number().int() }))
      .query(async ({ input }) => {
        const comments = await getCommentsByPostId(input.postId);
        return comments;
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        await deleteComment(input.id);
        return { success: true };
      }),
  }),

  // Vote routes
  votes: router({
    votePost: protectedProcedure
      .input(
        z.object({
          postId: z.number().int(),
          value: z.enum(["1", "-1"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Rate limiting
        const canVote = await checkRateLimit(ctx.user!.id, "vote");
        if (!canVote) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "Too many votes. Please wait before voting again.",
          });
        }

        const voteValue = parseInt(input.value);
        const existingVote = await getPostVote(input.postId, ctx.user!.id);

        if (existingVote && existingVote.value === voteValue) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "You have already cast this vote",
          });
        }

        await upsertPostVote(input.postId, ctx.user!.id, voteValue);
        await recordAction(ctx.user!.id, "vote");
        return { success: true };
      }),

    voteComment: protectedProcedure
      .input(
        z.object({
          commentId: z.number().int(),
          value: z.enum(["1", "-1"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Rate limiting
        const canVote = await checkRateLimit(ctx.user!.id, "vote");
        if (!canVote) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "Too many votes. Please wait before voting again.",
          });
        }

        const voteValue = parseInt(input.value);
        const existingVote = await getCommentVote(input.commentId, ctx.user!.id);

        if (existingVote && existingVote.value === voteValue) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "You have already cast this vote",
          });
        }

        await upsertCommentVote(input.commentId, ctx.user!.id, voteValue);
        await recordAction(ctx.user!.id, "vote");
        return { success: true };
      }),
  }),

  // Admin routes
  admin: router({
    generateInviteCode: adminProcedure.mutation(async ({ ctx }) => {
      const code = nanoid(12).toUpperCase();
      await createInviteCode(code, ctx.user!.id);
      return { code };
    }),

    listInviteCodes: adminProcedure.query(async () => {
      return await getAllInviteCodes();
    }),

    revokeInviteCode: adminProcedure
      .input(z.object({ codeId: z.number().int() }))
      .mutation(async ({ input }) => {
        await revokeInviteCode(input.codeId);
        return { success: true };
      }),

    listUsers: adminProcedure.query(async () => {
      return await getAllUsers();
    }),

    updateUserRole: adminProcedure
      .input(
        z.object({
          userId: z.number().int(),
          role: z.enum(["user", "admin"]),
        })
      )
      .mutation(async ({ input }) => {
        await updateUserRole(input.userId, input.role);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
