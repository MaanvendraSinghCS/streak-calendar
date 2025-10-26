// convex/moods.ts
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Upsert today's mood (one per user+date)
export const setMood = mutation({
    args: {
        date: v.string(),                 // "YYYY-MM-DD"
        mood: v.number(),                 // 1..5
        note: v.optional(v.string()),
    },
    handler: async (ctx, { date, mood, note }) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");
        const userId = identity.subject;

        const existing = await ctx.db
            .query("moods")
            .withIndex("by_user_date", q => q.eq("userId", userId).eq("date", date))
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, { mood, note });
            return existing._id;
        }
        return await ctx.db.insert("moods", { userId, date, mood, note });
    },
});

// Last N days (default 30)
export const getRecent = query({
    args: { days: v.optional(v.number()) },
    handler: async (ctx, { days = 30 }) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];
        const userId = identity.subject;

        const since = new Date(Date.now() - days * 86400000)
            .toISOString()
            .slice(0, 10);

        return await ctx.db
            .query("moods")
            .withIndex("by_user_date", q => q.eq("userId", userId).gte("date", since))
            .order("desc")
            .collect();
    },
});
