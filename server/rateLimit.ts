import { getRecentActions, logAction } from "./db";

const RATE_LIMITS = {
  post: { maxPerWindow: 3, windowSeconds: 3600 }, // 3 posts per hour
  comment: { maxPerWindow: 10, windowSeconds: 3600 }, // 10 comments per hour
  vote: { maxPerWindow: 50, windowSeconds: 3600 }, // 50 votes per hour
};

export async function checkRateLimit(
  userId: number,
  action: "post" | "comment" | "vote"
): Promise<boolean> {
  const limit = RATE_LIMITS[action];
  const recentActions = await getRecentActions(
    userId,
    action,
    limit.windowSeconds
  );

  return recentActions.length < limit.maxPerWindow;
}

export async function recordAction(
  userId: number,
  action: "post" | "comment" | "vote"
): Promise<void> {
  await logAction(userId, action);
}

export function getRateLimitInfo(action: "post" | "comment" | "vote") {
  return RATE_LIMITS[action];
}
