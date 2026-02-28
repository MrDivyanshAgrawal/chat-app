import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createOrGetConversation = mutation({
  args: {
    userA: v.id("users"),
    userB: v.id("users"),
  },
  handler: async (ctx, { userA, userB }) => {
    const existing = await ctx.db.query("conversations").collect();

    const found = existing.find(
      c =>
        !c.isGroup &&
        c.members.length === 2 &&
        c.members.includes(userA) &&
        c.members.includes(userB)
    );

    if (found) return found._id;

    return await ctx.db.insert("conversations", {
      members: [userA, userB],
      isGroup: false,
      lastMessage: "",
      lastMessageTime: Date.now(),
    });
  },
});

export const createGroupConversation = mutation({
  args: {
    title: v.string(),
    members: v.array(v.id("users")),
    admin: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("conversations", {
      ...args,
      isGroup: true,
      lastMessage: "",
      lastMessageTime: Date.now(),
    });
  },
});

export const getUserConversations = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const conversations = await ctx.db.query("conversations").collect();
    const userConvs = conversations.filter(c => c.members.includes(userId));
    const results: any[] = [];
    for (const c of userConvs) {
      const messages = await ctx.db
        .query("messages")
        .withIndex("by_conversation", q =>
          q.eq("conversationId", c._id)
        )
        .collect();
      const unread = messages.filter(m => !m.readBy.includes(userId)).length;
      results.push({ ...c, unreadCount: unread });
    }
    return results;
  },
});