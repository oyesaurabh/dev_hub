"use client";
import React, { useState } from "react";
import ChatList from "@/components/page-components/ChatList";
const chats = [
  {
    chatId: null,
    participant: {
      _id: "686d61c5f9e8b79f86cc3959",
      username: "admin",
      profileImg:
        "https://res.cloudinary.com/dzki76oln/image/upload/v1752871621/devhub/profile-images/e1u3mnkd5gx1mdrcqmda.avif",
    },
    lastMessage: "Please start the conversation!",
    lastMessageTime: null,
  },
  // add more chat items here
];

const ChatSidebar = () => {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);

  return (
    <div className="">
      <ChatList
        chats={chats}
        onSelectChat={(chatId, participant) => {
          setSelectedChat(chatId);
          console.log("Selected chat with:", participant.username);
        }}
      />
    </div>
  );
};

export default ChatSidebar;
