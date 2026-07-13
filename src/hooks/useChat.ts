import { axiosService } from "@/services";
import { getChatSocket } from "@/services/socketService";
import {
  ChatMessageEvent,
  ChatPresenceEvent,
  ChatPresenceSnapshotEvent,
  ChatReactionEvent,
  ChatReadEvent,
  ChatTypingEvent,
  GetChatsResponse,
  GetMessagesResponse,
  GetUnreadChatCountResponse,
  MarkMessagesReadResponse,
  ReactToMessageResponse,
  SendMessageResponse,
} from "@/types/Chat";
import {
  InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { useCallback, useEffect, useRef, useState } from "react";

type ChatMessagesData = InfiniteData<GetMessagesResponse, string | null>;

const appendMessage = (
  current: ChatMessagesData | undefined,
  chatId: string,
  message: SendMessageResponse["sentMessage"]
) => {
  if (!current) return current;
  const messageExists = current.pages.some((page) =>
    page.messages.some((existingMessage) => existingMessage._id === message._id)
  );

  if (messageExists || current.pages.length === 0) return current;

  const pages = [...current.pages];
  pages[0] = {
    ...pages[0],
    chatId,
    messages: [...pages[0].messages, message],
  };

  return { ...current, pages };
};

const updateMessageReactions = (
  current: ChatMessagesData | undefined,
  messageId: string,
  reactions: ChatReactionEvent["reactions"]
) => {
  if (!current) return current;

  return {
    ...current,
    pages: current.pages.map((page) => ({
      ...page,
      messages: page.messages.map((message) =>
        message._id === messageId ? { ...message, reactions } : message
      ),
    })),
  };
};

export const useGetChats = () => {
  return useQuery<GetChatsResponse, AxiosError>({
    queryKey: ["chats"],
    queryFn: () => axiosService.getChats(),
    refetchInterval: 15_000,
  });
};

export const useGetMessages = (participantId: string) => {
  return useInfiniteQuery({
    queryKey: ["chat-messages", participantId],
    queryFn: ({ pageParam }) =>
      axiosService.getMessages(participantId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage: GetMessagesResponse) =>
      lastPage.pagination.nextCursor ?? undefined,
    enabled: !!participantId,
    refetchInterval: (query) => {
      const data = query.state.data as ChatMessagesData | undefined;
      return participantId && (!data || data.pages.length <= 1)
        ? 30_000
        : false;
    },
  });
};

export const useGetUnreadChatCount = () => {
  return useQuery<GetUnreadChatCountResponse, AxiosError>({
    queryKey: ["chat-unread-count"],
    queryFn: () => axiosService.getUnreadChatCount(),
    refetchInterval: 15_000,
  });
};

export const useMarkMessagesRead = () => {
  const queryClient = useQueryClient();

  return useMutation<MarkMessagesReadResponse, AxiosError, string>({
    mutationFn: (participantId) =>
      axiosService.markMessagesRead(participantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread-count"] });
    },
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SendMessageResponse,
    AxiosError,
    { participantId: string; content: string; replyToId?: string }
  >({
    mutationFn: ({ participantId, content, replyToId }) =>
      axiosService.sendMessage(participantId, content, replyToId),
    onSuccess: (data, { participantId }) => {
      queryClient.setQueryData<ChatMessagesData>(
        ["chat-messages", participantId],
        (current) => appendMessage(current, data.chatId, data.sentMessage)
      );
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send message.");
    },
  });
};

export const useReactToMessage = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ReactToMessageResponse,
    AxiosError,
    { participantId: string; messageId: string; emoji: string }
  >({
    mutationFn: ({ messageId, emoji }) =>
      axiosService.reactToMessage(messageId, emoji),
    onSuccess: (data, { participantId }) => {
      queryClient.setQueryData<ChatMessagesData>(
        ["chat-messages", participantId],
        (current) =>
          updateMessageReactions(current, data.messageId, data.reactions)
      );
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update reaction.");
    },
  });
};

export const useChatRealtime = (currentUserId?: string) => {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);
  const [typingUserIds, setTypingUserIds] = useState<Set<string>>(new Set());
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >(() =>
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "unsupported"
  );
  const typingTimeouts = useRef(new Map<string, number>());

  const sendTyping = useCallback(
    (recipientId: string, isTyping: boolean) => {
      const socket = getChatSocket();
      if (socket.connected) {
        socket.emit("chat:typing", { recipientId, isTyping });
      }
    },
    []
  );

  const requestNotifications = useCallback(async () => {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return "unsupported" as const;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    return permission;
  }, []);

  useEffect(() => {
    if (!currentUserId) return;

    const socket = getChatSocket();

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleMessage = (event: ChatMessageEvent) => {
      const participantId =
        event.senderId === currentUserId
          ? event.recipientId
          : event.senderId;

      queryClient.setQueryData<ChatMessagesData>(
        ["chat-messages", participantId],
        (current) => appendMessage(current, event.chatId, event.message)
      );
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread-count"] });

      if (
        event.recipientId === currentUserId &&
        document.hidden &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const notification = new Notification(event.message.sender.fullName, {
          body: event.message.content,
          icon: event.message.sender.profileImg,
          tag: `chat-${event.chatId}`,
        });
        notification.onclick = () => {
          window.focus();
          window.location.assign("/chat");
          notification.close();
        };
      }
    };

    const handleRead = (_event: ChatReadEvent) => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread-count"] });
    };

    const handleTyping = ({ senderId, isTyping }: ChatTypingEvent) => {
      const existingTimeout = typingTimeouts.current.get(senderId);
      if (existingTimeout) window.clearTimeout(existingTimeout);

      setTypingUserIds((current) => {
        const next = new Set(current);
        if (isTyping) next.add(senderId);
        else next.delete(senderId);
        return next;
      });

      if (isTyping) {
        const timeout = window.setTimeout(() => {
          setTypingUserIds((current) => {
            const next = new Set(current);
            next.delete(senderId);
            return next;
          });
          typingTimeouts.current.delete(senderId);
        }, 3_000);
        typingTimeouts.current.set(senderId, timeout);
      } else {
        typingTimeouts.current.delete(senderId);
      }
    };

    const handlePresenceSnapshot = ({
      onlineUserIds: onlineIds,
    }: ChatPresenceSnapshotEvent) => {
      setOnlineUserIds(new Set(onlineIds));
    };

    const handlePresence = ({ userId, isOnline }: ChatPresenceEvent) => {
      setOnlineUserIds((current) => {
        const next = new Set(current);
        if (isOnline) next.add(userId);
        else next.delete(userId);
        return next;
      });
    };

    const handleReaction = (event: ChatReactionEvent) => {
      queryClient.setQueriesData<ChatMessagesData>(
        { queryKey: ["chat-messages"] },
        (current) =>
          updateMessageReactions(current, event.messageId, event.reactions)
      );
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);
    socket.on("chat:message", handleMessage);
    socket.on("chat:read", handleRead);
    socket.on("chat:typing", handleTyping);
    socket.on("chat:presence-snapshot", handlePresenceSnapshot);
    socket.on("chat:presence", handlePresence);
    socket.on("chat:reaction", handleReaction);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);
      socket.off("chat:message", handleMessage);
      socket.off("chat:read", handleRead);
      socket.off("chat:typing", handleTyping);
      socket.off("chat:presence-snapshot", handlePresenceSnapshot);
      socket.off("chat:presence", handlePresence);
      socket.off("chat:reaction", handleReaction);
      socket.disconnect();
      for (const timeout of typingTimeouts.current.values()) {
        window.clearTimeout(timeout);
      }
      typingTimeouts.current.clear();
      setTypingUserIds(new Set());
      setOnlineUserIds(new Set());
      setIsConnected(false);
    };
  }, [currentUserId, queryClient]);

  return {
    isConnected,
    notificationPermission,
    onlineUserIds,
    requestNotifications,
    sendTyping,
    typingUserIds,
  };
};
