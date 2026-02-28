"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Id } from "@/convex/_generated/dataModel";

import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";

interface ChatAreaProps {
  conversationId?: Id<"conversations"> | null;
  onBack?: () => void;
}

export default function ChatArea({
  conversationId: propConversationId,
  onBack,
}: ChatAreaProps) {
  const { user } = useUser();

  const [conversationId, setConversationId] =
    useState<Id<"conversations"> | null>(
      propConversationId || null
    );

  useEffect(() => {
    if (propConversationId) {
      setConversationId(propConversationId);
    }
  }, [propConversationId]);

  useEffect(() => {
    if (conversationId) {
      localStorage.setItem("activeConversation", conversationId);
    }
  }, [conversationId]);

  const [text, setText] = useState("");

  const users = useQuery(api.users.getAllUsers);
  const syncUser = useMutation(api.users.syncUser);

  useEffect(() => {
    if (!user) return;

    syncUser({
      clerkId: user.id,
      name: user.fullName || "User",
      image: user.imageUrl,
    });
  }, [user, syncUser]);


  const messages = useQuery(
    api.messages.getMessages,
    conversationId ? { conversationId } : "skip"
  );

  const typing = useQuery(
    api.messages.getTyping,
    conversationId ? { conversationId } : "skip"
  );

  const sendMessage = useMutation(api.messages.sendMessage);
  const deleteMessage = useMutation(api.messages.deleteMessage);
  const addReaction = useMutation(api.messages.addReaction);
  const setTyping = useMutation(api.messages.setTyping);
  const markRead = useMutation(api.messages.markRead);

  const bottomRef = useRef<HTMLDivElement>(null);

  const me = users?.find((u) => u.clerkId === user?.id);

  useEffect(() => {
    if (conversationId && me) {
      markRead({ conversationId, userId: me._id });
    }
  }, [conversationId, me, markRead]);

  useEffect(() => {
    const container = bottomRef.current?.parentElement;
    if (!container) return;

    const nearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      100;

    if (nearBottom) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (!conversationId) {
    return (
      <div className="flex items-center justify-center h-full">
        Select a conversation
      </div>
    );
  }

  if (!users || !messages || !me) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      {onBack && (
        <button className="md:hidden p-2" onClick={onBack}>
          Back
        </button>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 && (
          <div className="text-center text-gray-500">
            No messages yet
          </div>
        )}

        {messages.map((m: typeof messages[number]) => {
          const sender = users.find((u) => u._id === m.senderId);

          return (
            <MessageBubble
              key={m._id}
              message={m}
              isMe={m.senderId === me._id}
              senderName={sender?.name}
              isGroup={false}
              onDelete={() =>
                deleteMessage({ messageId: m._id })
              }
              onReact={() =>
                addReaction({
                  messageId: m._id,
                  userId: me._id,
                  emoji: "👍",
                })
              }
            />
          );
        })}

        {typing?.some(
          (t: typeof typing[number]) => t.userId !== me._id
        ) && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>

      <div className="p-4 flex gap-2">
        <input
          className="flex-1 border rounded p-2"
          value={text}
          onChange={(e) => {
            setText(e.target.value);

            if (conversationId) {
              setTyping({
                conversationId,
                userId: me._id,
              });
            }
          }}
        />

        <button
          className="bg-blue-600 text-white px-4 rounded"
          onClick={async () => {
            if (!text.trim()) return;

            await sendMessage({
              conversationId,
              senderId: me._id,
              content: text,
            });

            setText("");
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}