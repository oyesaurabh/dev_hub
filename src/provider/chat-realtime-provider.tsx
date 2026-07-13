"use client";

import { useGetMe } from "@/hooks/useAuth";
import { useChatRealtime } from "@/hooks/useChat";
import { createContext, useContext } from "react";

const ChatRealtimeContext = createContext(false);

const ChatRealtimeProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: currentUser } = useGetMe();
  const isConnected = useChatRealtime(currentUser?.user._id);

  return (
    <ChatRealtimeContext.Provider value={isConnected}>
      {children}
    </ChatRealtimeContext.Provider>
  );
};

const useChatRealtimeConnection = () => useContext(ChatRealtimeContext);

export { ChatRealtimeProvider, useChatRealtimeConnection };
