import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const heartbeat = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const existing = await ctx.db
      .query("presence")
      .withIndex("by_user", q => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        lastSeen: Date.now(),
      });
    } else {
      await ctx.db.insert("presence", {
        userId,
        lastSeen: Date.now(),
      });
    }
  },
});

export const getPresence = query({
  handler: async ctx => {
    return await ctx.db.query("presence").collect();
  },
});