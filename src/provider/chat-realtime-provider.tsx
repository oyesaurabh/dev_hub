"use client";

import { useGetMe } from "@/hooks/useAuth";
import { useChatRealtime } from "@/hooks/useChat";
import { createContext, useContext } from "react";

interface ChatRealtimeContextValue {
  isConnected: boolean;
  sendTyping: (recipientId: string, isTyping: boolean) => void;
  typingUserIds: Set<string>;
}

const ChatRealtimeContext = createContext<ChatRealtimeContextValue>({
  isConnected: false,
  sendTyping: () => undefined,
  typingUserIds: new Set(),
});

const ChatRealtimeProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: currentUser } = useGetMe();
  const realtime = useChatRealtime(currentUser?.user._id);

  return (
    <ChatRealtimeContext.Provider value={realtime}>
      {children}
    </ChatRealtimeContext.Provider>
  );
};

const useChatRealtimeConnection = () => useContext(ChatRealtimeContext);

export { ChatRealtimeProvider, useChatRealtimeConnection };
