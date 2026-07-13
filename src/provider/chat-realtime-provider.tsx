"use client";

import { useGetMe } from "@/hooks/useAuth";
import { useChatRealtime } from "@/hooks/useChat";
import { createContext, useContext } from "react";

interface ChatRealtimeContextValue {
  isConnected: boolean;
  notificationPermission: NotificationPermission | "unsupported";
  onlineUserIds: Set<string>;
  requestNotifications: () => Promise<
    NotificationPermission | "unsupported"
  >;
  sendTyping: (recipientId: string, isTyping: boolean) => void;
  typingUserIds: Set<string>;
}

const ChatRealtimeContext = createContext<ChatRealtimeContextValue>({
  isConnected: false,
  notificationPermission: "unsupported",
  onlineUserIds: new Set(),
  requestNotifications: async () => "unsupported",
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
