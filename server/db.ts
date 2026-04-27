import { eq, and, isNull, desc, sql, gte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { getTableColumns } from "drizzle-orm";
import {
  InsertUser,
  users,
  inviteCodes,
  posts,
  comments,
  postVotes,
  commentVotes,
  rateLimitLog,
  InsertPost,
  InsertComment,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Invite code queries
export async function validateInviteCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(inviteCodes)
    .where(and(eq(inviteCodes.code, code), isNull(inviteCodes.revokedAt)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function incrementInviteCodeUsage(codeId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(inviteCodes)
    .set({ usageCount: sql`${inviteCodes.usageCount} + 1` })
    .where(eq(inviteCodes.id, codeId));
}

export async function getAllInviteCodes() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(inviteCodes);
}

export async function createInviteCode(code: string, createdBy: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(inviteCodes).values({ code, createdBy });
  return result;
}

export async function revokeInviteCode(codeId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(inviteCodes)
    .set({ revokedAt: new Date() })
    .where(eq(inviteCodes.id, codeId));
}

// Post queries
export async function createPost(post: InsertPost) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(posts).values(post);
  return result;
}

export async function getPostById(postId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, postId), isNull(posts.deletedAt)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getPostsWithScores(
  sortBy: "hot" | "new" | "top",
  limit: number,
  offset: number
) {
  const db = await getDb();
  if (!db) return [];
  
  let baseQuery = db
    .select()
    .from(posts)
    .where(isNull(posts.deletedAt));

  let query;
  if (sortBy === "hot") {
    query = baseQuery
      .orderBy(
        desc(sql`${posts.score} + (DATEDIFF(NOW(), ${posts.createdAt}) * -0.1)`),
        desc(posts.createdAt)
      )
      .limit(limit)
      .offset(offset);
  } else if (sortBy === "new") {
    query = baseQuery
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  } else if (sortBy === "top") {
    query = baseQuery
      .orderBy(desc(posts.score))
      .limit(limit)
      .offset(offset);
  } else {
    query = baseQuery.limit(limit).offset(offset);
  }

  return await query;
}

export async function deletePost(postId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(posts)
    .set({ deletedAt: new Date() })
    .where(eq(posts.id, postId));
}

// Comment queries
export async function createComment(comment: InsertComment) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(comments).values(comment);
  return result;
}

export async function getCommentsByPostId(postId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(comments)
    .where(and(eq(comments.postId, postId), isNull(comments.deletedAt)))
    .orderBy(desc(comments.createdAt));
}

export async function getCommentById(commentId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(comments)
    .where(and(eq(comments.id, commentId), isNull(comments.deletedAt)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function deleteComment(commentId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(comments)
    .set({ deletedAt: new Date() })
    .where(eq(comments.id, commentId));
}

// Vote queries
export async function getPostVote(postId: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(postVotes)
    .where(and(eq(postVotes.postId, postId), eq(postVotes.userId, userId)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function upsertPostVote(
  postId: number,
  userId: number,
  value: number
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .insert(postVotes)
    .values({ postId, userId, value })
    .onDuplicateKeyUpdate({
      set: { value, updatedAt: new Date() },
    });
  return result;
}

export async function getCommentVote(commentId: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(commentVotes)
    .where(and(eq(commentVotes.commentId, commentId), eq(commentVotes.userId, userId)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function upsertCommentVote(
  commentId: number,
  userId: number,
  value: number
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .insert(commentVotes)
    .values({ commentId, userId, value })
    .onDuplicateKeyUpdate({
      set: { value, updatedAt: new Date() },
    });
  return result;
}

// Rate limiting queries
export async function logAction(userId: number, action: string) {
  const db = await getDb();
  if (!db) return;
  await db.insert(rateLimitLog).values({ userId, action });
}

export async function getRecentActions(
  userId: number,
  action: string,
  withinSeconds: number
) {
  const db = await getDb();
  if (!db) return [];
  const cutoff = new Date(Date.now() - withinSeconds * 1000);
  return await db
    .select()
    .from(rateLimitLog)
    .where(
      and(
        eq(rateLimitLog.userId, userId),
        eq(rateLimitLog.action, action),
        gte(rateLimitLog.createdAt, cutoff)
      )
    );
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users);
}

export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role }).where(eq(users.id, userId));
}


