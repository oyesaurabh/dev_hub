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
  replyTo: {
    _id: string;
    content: string;
    sender: ChatParticipant;
  } | null;
  reactions: Array<{
    user: string;
    emoji: string;
  }>;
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
  unreadCount: number;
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
  pagination: {
    hasMore: boolean;
    nextCursor: string | null;
  };
}

export interface SendMessageResponse {
  message: string;
  chatId: string;
  sentMessage: ChatMessage;
}

export interface GetUnreadChatCountResponse {
  message: string;
  count: number;
}

export interface MarkMessagesReadResponse {
  message: string;
  markedRead: number;
}

export interface ChatMessageEvent {
  chatId: string;
  senderId: string;
  recipientId: string;
  message: ChatMessage;
}

export interface ChatReadEvent {
  chatId: string;
  readerId: string;
  participantId: string;
}

export interface ChatTypingEvent {
  senderId: string;
  isTyping: boolean;
}

export interface ChatPresenceEvent {
  userId: string;
  isOnline: boolean;
}

export interface ChatPresenceSnapshotEvent {
  onlineUserIds: string[];
}

export interface ChatReactionEvent {
  chatId: string;
  messageId: string;
  reactions: ChatMessage["reactions"];
}

export interface ReactToMessageResponse {
  message: string;
  messageId: string;
  reactions: ChatMessage["reactions"];
}
