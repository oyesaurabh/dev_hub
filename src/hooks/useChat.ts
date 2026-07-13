import { axiosService } from "@/services";
import { getChatSocket } from "@/services/socketService";
import {
  ChatMessageEvent,
  ChatReadEvent,
  GetChatsResponse,
  GetMessagesResponse,
  GetUnreadChatCountResponse,
  MarkMessagesReadResponse,
  SendMessageResponse,
} from "@/types/Chat";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { useEffect, useState } from "react";

export const useGetChats = () => {
  return useQuery<GetChatsResponse, AxiosError>({
    queryKey: ["chats"],
    queryFn: () => axiosService.getChats(),
    refetchInterval: 15_000,
  });
};

export const useGetMessages = (participantId: string) => {
  return useQuery<GetMessagesResponse, AxiosError>({
    queryKey: ["chat-messages", participantId],
    queryFn: () => axiosService.getMessages(participantId),
    enabled: !!participantId,
    refetchInterval: participantId ? 10_000 : false,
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
    { participantId: string; content: string }
  >({
    mutationFn: ({ participantId, content }) =>
      axiosService.sendMessage(participantId, content),
    onSuccess: (data, { participantId }) => {
      queryClient.setQueryData<GetMessagesResponse>(
        ["chat-messages", participantId],
        (current) => {
          if (!current) return current;
          const messageExists = current.messages.some(
            (message) => message._id === data.sentMessage._id
          );

          return {
            ...current,
            chatId: data.chatId,
            messages: messageExists
              ? current.messages
              : [...current.messages, data.sentMessage],
          };
        }
      );
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send message.");
    },
  });
};

export const useChatRealtime = (currentUserId?: string) => {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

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

      queryClient.setQueryData<GetMessagesResponse>(
        ["chat-messages", participantId],
        (current) => {
          if (!current) return current;
          if (
            current.messages.some((message) => message._id === event.message._id)
          ) {
            return current;
          }

          return {
            ...current,
            chatId: event.chatId,
            messages: [...current.messages, event.message],
          };
        }
      );
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread-count"] });
    };

    const handleRead = (_event: ChatReadEvent) => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread-count"] });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);
    socket.on("chat:message", handleMessage);
    socket.on("chat:read", handleRead);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);
      socket.off("chat:message", handleMessage);
      socket.off("chat:read", handleRead);
      socket.disconnect();
      setIsConnected(false);
    };
  }, [currentUserId, queryClient]);

  return isConnected;
};
