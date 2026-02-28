"use client";

import Sidebar from "@/components/Sidebar";
import ChatArea from "@/components/ChatArea";
import { useState, useEffect } from "react";
import { Id } from "@/convex/_generated/dataModel";

export default function ChatPage() {
  const [showChat, setShowChat] = useState(false);
  const [activeConversation, setActiveConversation] =
    useState<Id<"conversations"> | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("activeConversation");
    if (stored) {
      setActiveConversation(stored as Id<"conversations">);
      setShowChat(true);
    }
  }, []);

  const handleSelect = (conversationId: Id<"conversations">) => {
    setActiveConversation(conversationId);
    setShowChat(true);
  };

  return (
    <div className="flex h-screen">
      <div
        className={`${
          showChat ? "hidden md:block" : "block"
        } w-full md:w-1/3 border-r`}
      >
        <Sidebar
          onSelect={handleSelect}
          activeConversation={activeConversation}
        />
      </div>

      <div
        className={`${
          showChat ? "block" : "hidden md:block"
        } flex-1`}
      >
        <ChatArea
          conversationId={activeConversation}
          onBack={() => setShowChat(false)}
        />
      </div>
    </div>
  );
}