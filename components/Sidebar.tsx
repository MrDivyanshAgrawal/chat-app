"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useState, useEffect } from "react";
import OnlineIndicator from "./OnlineIndicator";

interface SidebarProps {
  onSelect: (conversationId: Id<"conversations">) => void;
  activeConversation?: Id<"conversations"> | null;
}

export default function Sidebar({ onSelect, activeConversation }: SidebarProps) {
  const { user } = useUser();
  const [search, setSearch] = useState("");

  const users = useQuery(api.users.getAllUsers);
  const presence = useQuery(api.presence.getPresence);
  const me = users?.find(u => u.clerkId === user?.id);

  const conversations = useQuery(
    api.conversations.getUserConversations,
    me ? { userId: me._id } : "skip"
  );

  const createConv = useMutation(api.conversations.createOrGetConversation);
  const heartbeat = useMutation(api.presence.heartbeat);

  useEffect(() => {
    if (!me) return;
    heartbeat({ userId: me._id });
    const id = setInterval(() => {
      heartbeat({ userId: me._id });
    }, 10000);
    return () => clearInterval(id);
  }, [me, heartbeat]);

  if (!users || !conversations || !me)
    return <div>Loading...</div>;

  const filteredUsers = users
    .filter(u => u._id !== me._id)
    .filter(u =>
      u.name?.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="p-4">
      <input
        className="w-full p-2 border rounded mb-3"
        placeholder="Search users or conversations..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {filteredUsers.length > 0 ? (
        filteredUsers.map(u => {
          const isOnline = presence?.find(
            p => p.userId === u._id && Date.now() - p.lastSeen < 10000
          );

          return (
            <div
              key={u._id}
              onClick={async () => {
                if (!me) return;
                const convId = (await createConv({
                  userA: me._id,
                  userB: u._id,
                })) as any;
                if (convId) {
                  const convStr = convId.toString ? convId.toString() : String(convId);
                  localStorage.setItem("activeConversation", convStr);
                  onSelect?.(convId);
                }
              }}
              className="p-3 border rounded mb-2 cursor-pointer"
            >
              <div className="flex justify-between items-center">
                {u.name}
                <OnlineIndicator online={!!isOnline} />
              </div>
            </div>
          );
        })
      ) : (
        <div className="text-gray-500 mb-2">No users found</div>
      )}

      <hr className="my-3" />

      {conversations.length === 0 && (
        <div className="text-gray-500 text-center">
          No conversations yet
        </div>
      )}
      {conversations
        .filter(c => {
          if (!c.isGroup) {
            const otherName = users.find(
              u => c.members.includes(u._id) && u._id !== me._id
            )?.name;
            if (!otherName) return false;
          }
          if (!search) return true;
          const title = c.isGroup
            ? c.title
            : users.find(
                u => c.members.includes(u._id) && u._id !== me._id
              )?.name;
          return title?.toLowerCase().includes(search.toLowerCase());
        })
        .map(c => {
        const title = c.isGroup
          ? c.title
          : users.find(
              u => c.members.includes(u._id) && u._id !== me._id
            )?.name;

        const isOnline = presence?.find(
          p =>
            c.members.includes(p.userId) &&
            Date.now() - p.lastSeen < 10000
        );

        const isActive = activeConversation === c._id;
        const unread = isActive ? 0 : ((c as any).unreadCount || 0);
        return (
          <div
            key={c._id}
            onClick={() => {
              localStorage.setItem("activeConversation", c._id);
              onSelect?.(c._id);
            }}
            className={`p-3 border rounded mb-2 cursor-pointer hover:bg-gray-100 ${
              isActive ? "bg-blue-100" : ""
            }`}
          >
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <span>{title}</span>
                <span className="text-xs text-gray-500">
                  {c.lastMessage || "No messages"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <OnlineIndicator online={!!isOnline} />
                {unread > 0 && (
                  <span className="bg-red-500 text-white rounded-full px-2 text-xs">
                    {unread}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}