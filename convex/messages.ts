import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("messages", {
      ...args,
      createdAt: Date.now(),
      deleted: false,
      readBy: [args.senderId],
    });

    await ctx.db.patch(args.conversationId, {
      lastMessage: args.content,
      lastMessageTime: Date.now(),
    });
  },
});

export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, { conversationId }) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_conversation", q =>
        q.eq("conversationId", conversationId)
      )
      .collect();
  },
});

export const deleteMessage = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, { messageId }) => {
    await ctx.db.patch(messageId, {
      deleted: true,
      content: "This message was deleted",
    });
  },
});

export const addReaction = mutation({
  args: {
    messageId: v.id("messages"),
    userId: v.id("users"),
    emoji: v.string(),
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message) return;

    const reactions = message.reactions || [];
    const filtered = reactions.filter(r => r.userId !== args.userId);

    await ctx.db.patch(args.messageId, {
      reactions: [...filtered, { userId: args.userId, emoji: args.emoji }],
    });
  },
});

export const setTyping = mutation({
  args: {
    conversationId: v.id("conversations"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("typing", {
      ...args,
      expiresAt: Date.now() + 2000,
    });
  },
});

export const getTyping = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, { conversationId }) => {
    const now = Date.now();
    return (
      await ctx.db
        .query("typing")
        .withIndex("by_conversation", q =>
          q.eq("conversationId", conversationId)
        )
        .collect()
    ).filter(t => t.expiresAt > now);
  },
});

export const markRead = mutation({
  args: {
    conversationId: v.id("conversations"),
    userId: v.id("users"),
  },
  handler: async (ctx, { conversationId, userId }) => {
    const msgs = await ctx.db
      .query("messages")
      .withIndex("by_conversation", q =>
        q.eq("conversationId", conversationId)
      )
      .collect();
    for (const m of msgs) {
      if (!m.readBy.includes(userId)) {
        await ctx.db.patch(m._id, {
          readBy: [...m.readBy, userId],
        });
      }
    }
  },
});