import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, bigint, boolean, uniqueIndex } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Invite codes for access control.
 * Each code can be used multiple times until revoked.
 */
export const inviteCodes = mysqlTable("inviteCodes", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 32 }).notNull().unique(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  revokedAt: timestamp("revokedAt"),
  usageCount: int("usageCount").default(0).notNull(),
});

export type InviteCode = typeof inviteCodes.$inferSelect;
export type InsertInviteCode = typeof inviteCodes.$inferInsert;

/**
 * Posts in the community.
 * Authors are anonymous; only the admin can see user associations.
 */
export const posts = mysqlTable("posts", {
  id: int("id").autoincrement().primaryKey(),
  authorId: int("authorId").notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  body: text("body").notNull(),
  url: varchar("url", { length: 2048 }),
  score: int("score").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deletedAt: timestamp("deletedAt"),
});

export type Post = typeof posts.$inferSelect;
export type InsertPost = typeof posts.$inferInsert;

/**
 * Comments on posts and nested replies.
 * parentCommentId is null for top-level comments, otherwise references another comment.
 */
export const comments = mysqlTable("comments", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  authorId: int("authorId").notNull(),
  parentCommentId: int("parentCommentId"),
  body: text("body").notNull(),
  score: int("score").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deletedAt: timestamp("deletedAt"),
});

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

/**
 * Votes on posts (one per user per post).
 * value: 1 for upvote, -1 for downvote, 0 for removed vote.
 */
export const postVotes = mysqlTable(
  "postVotes",
  {
    id: int("id").autoincrement().primaryKey(),
    postId: int("postId").notNull(),
    userId: int("userId").notNull(),
    value: int("value").notNull(), // 1 or -1
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [uniqueIndex("unique_post_user_vote").on(table.postId, table.userId)]
);

export type PostVote = typeof postVotes.$inferSelect;
export type InsertPostVote = typeof postVotes.$inferInsert;

/**
 * Votes on comments (one per user per comment).
 * value: 1 for upvote, -1 for downvote, 0 for removed vote.
 */
export const commentVotes = mysqlTable(
  "commentVotes",
  {
    id: int("id").autoincrement().primaryKey(),
    commentId: int("commentId").notNull(),
    userId: int("userId").notNull(),
    value: int("value").notNull(), // 1 or -1
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [uniqueIndex("unique_comment_user_vote").on(table.commentId, table.userId)]
);

export type CommentVote = typeof commentVotes.$inferSelect;
export type InsertCommentVote = typeof commentVotes.$inferInsert;

/**
 * Rate limiting tracking: posts, comments, votes per user.
 */
export const rateLimitLog = mysqlTable("rateLimitLog", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 32 }).notNull(), // 'post', 'comment', 'vote'
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RateLimitLog = typeof rateLimitLog.$inferSelect;
export type InsertRateLimitLog = typeof rateLimitLog.$inferInsert;