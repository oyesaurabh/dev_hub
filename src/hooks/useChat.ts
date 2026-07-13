import { axiosService } from "@/services";
import {
  GetChatsResponse,
  GetMessagesResponse,
  SendMessageResponse,
} from "@/types/Chat";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";

export const useGetChats = () => {
  return useQuery<GetChatsResponse, AxiosError>({
    queryKey: ["chats"],
    queryFn: () => axiosService.getChats(),
    refetchInterval: 5_000,
  });
};

export const useGetMessages = (participantId: string) => {
  return useQuery<GetMessagesResponse, AxiosError>({
    queryKey: ["chat-messages", participantId],
    queryFn: () => axiosService.getMessages(participantId),
    enabled: !!participantId,
    refetchInterval: participantId ? 2_500 : false,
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
        (current) =>
          current
            ? {
                ...current,
                chatId: data.chatId,
                messages: [...current.messages, data.sentMessage],
              }
            : current
      );
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send message.");
    },
  });
};
