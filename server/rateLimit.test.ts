import { describe, expect, it, vi, beforeEach } from "vitest";
import { checkRateLimit, recordAction } from "./rateLimit";
import * as db from "./db";

vi.mock("./db");

describe("rateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows action when under limit", async () => {
    vi.mocked(db.getRecentActions).mockResolvedValue([]);

    const result = await checkRateLimit(1, "post");
    expect(result).toBe(true);
  });

  it("blocks action when at limit", async () => {
    const actions = Array(3).fill({ id: 1, userId: 1, action: "post", createdAt: new Date() });
    vi.mocked(db.getRecentActions).mockResolvedValue(actions as any);

    const result = await checkRateLimit(1, "post");
    expect(result).toBe(false);
  });

  it("records action correctly", async () => {
    await recordAction(1, "post");
    expect(db.logAction).toHaveBeenCalledWith(1, "post");
  });
});
