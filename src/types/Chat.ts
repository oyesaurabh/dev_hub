import { User } from "./User";

export type ChatParticipant = Pick<
  User,
  "_id" | "fullName" | "username" | "profileImg" | "bio" | "isVerified"
>;

export interface ChatMessage {
  _id: string;
  chat: string;
  sender: ChatParticipant;
  content: string;
  messageType: "text";
  createdAt: string;
  updatedAt: string;
}

export interface ChatListItem {
  chatId: string | null;
  participant: ChatParticipant;
  lastMessage: {
    _id: string;
    content: string;
    sender: string;
    createdAt: string;
  } | null;
  updatedAt: string | null;
}

export interface GetChatsResponse {
  message: string;
  chats: ChatListItem[];
}

export interface GetMessagesResponse {
  message: string;
  chatId: string | null;
  participant: ChatParticipant;
  messages: ChatMessage[];
}

export interface SendMessageResponse {
  message: string;
  chatId: string;
  sentMessage: ChatMessage;
}

export interface ChatMessageEvent {
  chatId: string;
  senderId: string;
  recipientId: string;
  message: ChatMessage;
}
