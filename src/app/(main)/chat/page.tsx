"use client";

import PageHead from "@/components/page-components/Pagehead";
import VerifiedBadge from "@/components/page-components/VerifiedBadge";
import { useGetMe } from "@/hooks/useAuth";
import {
  useGetChats,
  useGetMessages,
  useMarkMessagesRead,
  useReactToMessage,
  useSendMessage,
} from "@/hooks/useChat";
import MenuButton from "@/layout/MenuButton";
import { ChatMessage, ChatParticipant } from "@/types/Chat";
import { useChatRealtimeConnection } from "@/provider/chat-realtime-provider";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  BellOff,
  Loader2,
  MessageCircle,
  Reply,
  Search,
  Send,
  UsersRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const formatTime = (dateString: string) =>
  new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));

const formatListTime = (dateString: string) => {
  const date = new Date(dateString);
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();

  return isToday
    ? formatTime(dateString)
    : new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
      }).format(date);
};

const ListSkeleton = () => (
  <div className="flex animate-pulse items-center gap-3 px-4 py-3">
    <div className="size-11 shrink-0 rounded-xl bg-zinc-800" />
    <div className="flex-1 space-y-2">
      <div className="h-3.5 w-28 rounded bg-zinc-800" />
      <div className="h-3 w-36 rounded bg-zinc-800" />
    </div>
  </div>
);

export default function Chat() {
  const [selectedUser, setSelectedUser] = useState<ChatParticipant | null>(
    null
  );
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const previousScrollHeightRef = useRef<number | null>(null);
  const skipNextAutoScrollRef = useRef(false);
  const typingStopTimeoutRef = useRef<number | null>(null);
  const isSendingTypingRef = useRef(false);
  const { data: currentUser } = useGetMe();
  const {
    isConnected,
    notificationPermission,
    onlineUserIds,
    requestNotifications,
    sendTyping,
    typingUserIds,
  } = useChatRealtimeConnection();
  const {
    data: chatsData,
    isLoading: isChatsLoading,
    isError: isChatsError,
    refetch: refetchChats,
  } = useGetChats();
  const {
    data: messagesData,
    isLoading: isMessagesLoading,
    isError: isMessagesError,
    refetch: refetchMessages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetMessages(selectedUser?._id ?? "");
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const { mutate: markMessagesRead } = useMarkMessagesRead();
  const { mutate: reactToMessage } = useReactToMessage();

  const chats = chatsData?.chats ?? [];
  const selectedUnreadCount =
    chats.find((chat) => chat.participant._id === selectedUser?._id)
      ?.unreadCount ?? 0;
  const filteredChats = useMemo(() => {
    const query = filter.trim().toLowerCase().replace(/^@/, "");
    if (!query) return chats;

    return chats.filter(
      ({ participant }) =>
        participant.username.toLowerCase().includes(query) ||
        participant.fullName.toLowerCase().includes(query)
    );
  }, [chats, filter]);

  const messages = useMemo(() => {
    const messageMap = new Map<string, ChatMessage>();

    for (const page of [...(messagesData?.pages ?? [])].reverse()) {
      for (const chatMessage of page.messages) {
        messageMap.set(chatMessage._id, chatMessage);
      }
    }

    return Array.from(messageMap.values());
  }, [messagesData?.pages]);
  const isSelectedUserTyping = selectedUser
    ? typingUserIds.has(selectedUser._id)
    : false;
  const isSelectedUserOnline = selectedUser
    ? onlineUserIds.has(selectedUser._id)
    : false;

  useEffect(() => {
    if (!selectedUser || isMessagesLoading) return;

    if (skipNextAutoScrollRef.current) {
      skipNextAutoScrollRef.current = false;
      return;
    }

    const container = messagesContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (messages.length <= 30 || distanceFromBottom < 180) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isMessagesLoading, messages.length, selectedUser]);

  useLayoutEffect(() => {
    const container = messagesContainerRef.current;
    const previousHeight = previousScrollHeightRef.current;

    if (!container || previousHeight === null || isFetchingNextPage) return;

    container.scrollTop += container.scrollHeight - previousHeight;
    previousScrollHeightRef.current = null;
  }, [isFetchingNextPage, messages.length]);

  useEffect(() => {
    if (selectedUser && messagesData && selectedUnreadCount > 0) {
      markMessagesRead(selectedUser._id);
    }
  }, [
    markMessagesRead,
    messagesData?.pages[0]?.chatId,
    selectedUnreadCount,
    selectedUser,
  ]);

  const handleSend = (event?: FormEvent) => {
    event?.preventDefault();
    const content = message.trim();

    if (!selectedUser || !content || isSending) return;

    if (typingStopTimeoutRef.current) {
      window.clearTimeout(typingStopTimeoutRef.current);
      typingStopTimeoutRef.current = null;
    }
    if (isSendingTypingRef.current) {
      sendTyping(selectedUser._id, false);
      isSendingTypingRef.current = false;
    }

    sendMessage(
      {
        participantId: selectedUser._id,
        content,
        replyToId: replyingTo?._id,
      },
      {
        onSuccess: () => {
          setMessage("");
          setReplyingTo(null);
        },
      }
    );
  };

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value;
    setMessage(value);

    if (!selectedUser) return;
    if (typingStopTimeoutRef.current) {
      window.clearTimeout(typingStopTimeoutRef.current);
    }

    const isTyping = value.trim().length > 0;
    if (isTyping && !isSendingTypingRef.current) {
      sendTyping(selectedUser._id, true);
      isSendingTypingRef.current = true;
    } else if (!isTyping && isSendingTypingRef.current) {
      sendTyping(selectedUser._id, false);
      isSendingTypingRef.current = false;
    }

    if (isTyping) {
      typingStopTimeoutRef.current = window.setTimeout(() => {
        if (isSendingTypingRef.current) {
          sendTyping(selectedUser._id, false);
          isSendingTypingRef.current = false;
        }
        typingStopTimeoutRef.current = null;
      }, 1_500);
    }
  };

  const loadEarlierMessages = () => {
    const container = messagesContainerRef.current;
    if (
      !container ||
      !hasNextPage ||
      isFetchingNextPage
    ) {
      return;
    }

    previousScrollHeightRef.current = container.scrollHeight;
    skipNextAutoScrollRef.current = true;
    fetchNextPage();
  };

  const handleMessagesScroll = () => {
    const container = messagesContainerRef.current;
    if (container && container.scrollTop <= 80) {
      loadEarlierMessages();
    }
  };

  useEffect(() => {
    setReplyingTo(null);

    return () => {
      if (typingStopTimeoutRef.current) {
        window.clearTimeout(typingStopTimeoutRef.current);
        typingStopTimeoutRef.current = null;
      }
      if (selectedUser && isSendingTypingRef.current) {
        sendTyping(selectedUser._id, false);
        isSendingTypingRef.current = false;
      }
    };
  }, [selectedUser, sendTyping]);

  const handleComposerKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <PageHead
        title="Chat | Devhub"
        description="Chat with people in your Devhub network."
      />

      <main className="flex h-[calc(100dvh-57px)] overflow-hidden bg-black md:h-screen">
        <section
          aria-label="Chats"
          className={`${
            selectedUser ? "hidden md:flex" : "flex"
          } w-full shrink-0 flex-col border-zinc-800 md:w-[280px] lg:w-[320px] xl:w-[360px] md:border-r`}
        >
          <header className="border-b border-zinc-800 px-4 pb-3 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MenuButton />
                <div>
                  <h1 className="text-lg font-semibold text-zinc-100">Chats</h1>
                  <p className="text-xs text-zinc-500">
                    {chats.length} {chats.length === 1 ? "person" : "people"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => requestNotifications()}
                  disabled={
                    notificationPermission === "denied" ||
                    notificationPermission === "unsupported"
                  }
                  title={
                    notificationPermission === "granted"
                      ? "Browser notifications enabled"
                      : notificationPermission === "denied"
                        ? "Notifications are blocked in browser settings"
                        : "Enable browser notifications"
                  }
                  aria-label="Enable browser notifications"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {notificationPermission === "granted" ? (
                    <Bell className="size-4 text-emerald-400" />
                  ) : (
                    <BellOff className="size-4" />
                  )}
                </button>
                <div
                  title={
                    isConnected
                      ? "Real-time connected"
                      : "Reconnecting — fallback refresh is active"
                  }
                  aria-label={
                    isConnected
                      ? "Real-time connected"
                      : "Real-time reconnecting"
                  }
                  className="relative flex size-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-primary"
                >
                  <MessageCircle className="size-4" />
                  <span
                    className={`absolute right-1 top-1 size-2 rounded-full ring-2 ring-zinc-900 ${
                      isConnected ? "bg-emerald-400" : "bg-amber-400"
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <input
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Filter people"
                aria-label="Filter people"
                className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900 pl-9 pr-3 text-sm outline-none transition placeholder:text-zinc-600 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </header>

          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {isChatsLoading ? (
              [0, 1, 2, 3, 4].map((item) => <ListSkeleton key={item} />)
            ) : isChatsError ? (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <AlertCircle className="mb-3 size-7 text-zinc-600" />
                <p className="font-medium text-zinc-200">Couldn&apos;t load chats</p>
                <button
                  type="button"
                  onClick={() => refetchChats()}
                  className="mt-3 cursor-pointer rounded-xl bg-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-700"
                >
                  Try again
                </button>
              </div>
            ) : chats.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-500">
                  <UsersRound className="size-6" />
                </div>
                <h2 className="font-semibold text-zinc-100">No people yet</h2>
                <p className="mt-1.5 max-w-xs text-sm leading-6 text-zinc-500">
                  Follow someone, or wait for someone to follow you, to start a
                  conversation.
                </p>
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-zinc-500">
                No people match &ldquo;{filter}&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/70">
                {filteredChats.map((chat) => {
                  const isSelected = selectedUser?._id === chat.participant._id;
                  const isParticipantTyping = typingUserIds.has(
                    chat.participant._id
                  );
                  const isParticipantOnline = onlineUserIds.has(
                    chat.participant._id
                  );

                  return (
                    <button
                      type="button"
                      key={chat.participant._id}
                      onClick={() => setSelectedUser(chat.participant)}
                      className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                        isSelected ? "bg-zinc-900" : ""
                      }`}
                    >
                      <div className="relative shrink-0">
                        <Image
                          src={
                            chat.participant.profileImg ||
                            "/img/pfp/default.webp"
                          }
                          alt={`${chat.participant.fullName}'s profile picture`}
                          width={48}
                          height={48}
                          className="size-11 rounded-xl bg-white object-cover"
                        />
                        {isParticipantOnline && (
                          <span
                            className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-black bg-emerald-400"
                            aria-label="Online"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1">
                            <p className="truncate text-sm font-semibold text-zinc-100">
                              {chat.participant.fullName}
                            </p>
                            {chat.participant.isVerified && <VerifiedBadge />}
                          </div>
                          {chat.updatedAt && (
                            <time className="shrink-0 text-[10px] text-zinc-600">
                              {formatListTime(chat.updatedAt)}
                            </time>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`truncate text-xs ${
                              chat.unreadCount > 0
                                ? "font-medium text-zinc-200"
                                : "text-zinc-500"
                            }`}
                          >
                            {isParticipantTyping
                              ? "Typing…"
                              : chat.lastMessage?.content ||
                                `@${chat.participant.username}`}
                          </p>
                          {chat.unreadCount > 0 && (
                            <span className="flex min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {chat.unreadCount > 99
                                ? "99+"
                                : chat.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section
          aria-label={selectedUser ? `Chat with ${selectedUser.fullName}` : "Conversation"}
          className={`${
            selectedUser ? "flex" : "hidden md:flex"
          } min-w-0 flex-1 flex-col bg-black`}
        >
          {!selectedUser ? (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-primary">
                <MessageCircle className="size-7" />
              </div>
              <h2 className="font-semibold text-zinc-100">Your messages</h2>
              <p className="mt-1.5 max-w-xs text-sm leading-6 text-zinc-500">
                Select someone from your network to start chatting.
              </p>
            </div>
          ) : (
            <>
              <header className="flex h-[68px] shrink-0 items-center gap-3 border-b border-zinc-800 px-3 sm:px-4">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  aria-label="Back to chats"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-xl text-zinc-400 transition hover:bg-zinc-900 hover:text-white md:hidden"
                >
                  <ArrowLeft className="size-5" />
                </button>
                <Link
                  href={`/${selectedUser.username}`}
                  className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="relative shrink-0">
                    <Image
                      src={selectedUser.profileImg || "/img/pfp/default.webp"}
                      alt={`${selectedUser.fullName}'s profile picture`}
                      width={42}
                      height={42}
                      className="size-10 rounded-xl bg-white object-cover"
                    />
                    {isSelectedUserOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-black bg-emerald-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <h2 className="truncate text-sm font-semibold text-zinc-100 hover:underline">
                        {selectedUser.fullName}
                      </h2>
                      {selectedUser.isVerified && <VerifiedBadge />}
                    </div>
                    <p
                      className={`truncate text-xs ${
                        isSelectedUserOnline
                          ? "text-emerald-400"
                          : "text-zinc-500"
                      }`}
                    >
                      {isSelectedUserOnline
                        ? "Online"
                        : `@${selectedUser.username}`}
                    </p>
                  </div>
                </Link>
              </header>

              <div
                ref={messagesContainerRef}
                onScroll={handleMessagesScroll}
                className="flex-1 overflow-y-auto px-3 py-4 scrollbar-hide sm:px-4"
              >
                {isMessagesLoading ? (
                  <div className="flex h-full items-center justify-center">
                    <Loader2 className="size-5 animate-spin text-primary" />
                  </div>
                ) : isMessagesError ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-zinc-300">
                      Couldn&apos;t load messages
                    </p>
                    <button
                      type="button"
                      onClick={() => refetchMessages()}
                      className="mt-3 cursor-pointer rounded-xl bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700"
                    >
                      Try again
                    </button>
                  </div>
                ) : messages.length === 0 && !isSelectedUserTyping ? (
                  <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                    <Image
                      src={selectedUser.profileImg || "/img/pfp/default.webp"}
                      alt=""
                      width={72}
                      height={72}
                      className="mb-3 size-16 rounded-2xl bg-white object-cover"
                    />
                    <p className="font-semibold text-zinc-100">
                      Start chatting with {selectedUser.fullName}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      Send a message to begin the conversation.
                    </p>
                  </div>
                ) : (
                  <div className="flex min-h-full flex-col justify-end gap-2.5">
                    {hasNextPage && (
                      <button
                        type="button"
                        onClick={loadEarlierMessages}
                        disabled={isFetchingNextPage}
                        className="flex cursor-pointer justify-center py-2 text-xs text-zinc-600 transition hover:text-zinc-400 disabled:cursor-wait"
                      >
                        {isFetchingNextPage ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          "Scroll up for earlier messages"
                        )}
                      </button>
                    )}
                    {messages.map((chatMessage) => {
                      const isOwnMessage =
                        chatMessage.sender._id === currentUser?.user._id;
                      const reactionGroups = (chatMessage.reactions ?? []).reduce<
                        Record<string, string[]>
                      >((groups, reaction) => {
                        groups[reaction.emoji] = [
                          ...(groups[reaction.emoji] ?? []),
                          reaction.user,
                        ];
                        return groups;
                      }, {});

                      return (
                        <div
                          key={chatMessage._id}
                          className={`group flex flex-col ${
                            isOwnMessage ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`flex max-w-[88%] items-end gap-1.5 sm:max-w-[80%] ${
                              isOwnMessage ? "self-end" : "self-start"
                            }`}
                          >
                            {isOwnMessage && (
                              <div className="flex items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => setReplyingTo(chatMessage)}
                                  aria-label="Reply to message"
                                  className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white"
                                >
                                  <Reply className="size-3.5" />
                                </button>
                                {["👍", "❤️", "😂"].map((emoji) => (
                                  <button
                                    type="button"
                                    key={emoji}
                                    onClick={() =>
                                      selectedUser &&
                                      reactToMessage({
                                        participantId: selectedUser._id,
                                        messageId: chatMessage._id,
                                        emoji,
                                      })
                                    }
                                    className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-xs hover:bg-zinc-800"
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </div>
                            )}
                            <div
                              className={`rounded-2xl px-3.5 py-2.5 ${
                                isOwnMessage
                                  ? "rounded-br-md bg-primary text-white"
                                  : "rounded-bl-md bg-zinc-800 text-zinc-100"
                              }`}
                            >
                              {chatMessage.replyTo && (
                                <div
                                  className={`mb-2 rounded-lg border-l-2 px-2.5 py-1.5 text-xs ${
                                    isOwnMessage
                                      ? "border-white/50 bg-black/15 text-white/75"
                                      : "border-primary bg-black/20 text-zinc-400"
                                  }`}
                                >
                                  <p className="font-semibold">
                                    {chatMessage.replyTo.sender.fullName}
                                  </p>
                                  <p className="line-clamp-2">
                                    {chatMessage.replyTo.content}
                                  </p>
                                </div>
                              )}
                              <p className="whitespace-pre-wrap break-words text-sm leading-5">
                                {chatMessage.content}
                              </p>
                              <time
                                dateTime={chatMessage.createdAt}
                                className={`mt-1 block text-right text-[10px] ${
                                  isOwnMessage
                                    ? "text-white/65"
                                    : "text-zinc-500"
                                }`}
                              >
                                {formatTime(chatMessage.createdAt)}
                              </time>
                            </div>
                            {!isOwnMessage && (
                              <div className="flex items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => setReplyingTo(chatMessage)}
                                  aria-label="Reply to message"
                                  className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white"
                                >
                                  <Reply className="size-3.5" />
                                </button>
                                {["👍", "❤️", "😂"].map((emoji) => (
                                  <button
                                    type="button"
                                    key={emoji}
                                    onClick={() =>
                                      selectedUser &&
                                      reactToMessage({
                                        participantId: selectedUser._id,
                                        messageId: chatMessage._id,
                                        emoji,
                                      })
                                    }
                                    className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-xs hover:bg-zinc-800"
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                          {Object.keys(reactionGroups).length > 0 && (
                            <div
                              className={`mt-1 flex gap-1 ${
                                isOwnMessage ? "justify-end" : "justify-start"
                              }`}
                            >
                              {Object.entries(reactionGroups).map(
                                ([emoji, userIds]) => (
                                  <button
                                    type="button"
                                    key={emoji}
                                    onClick={() =>
                                      selectedUser &&
                                      reactToMessage({
                                        participantId: selectedUser._id,
                                        messageId: chatMessage._id,
                                        emoji,
                                      })
                                    }
                                    className={`cursor-pointer rounded-full border px-2 py-0.5 text-xs transition ${
                                      userIds.includes(
                                        currentUser?.user._id ?? ""
                                      )
                                        ? "border-primary bg-primary/15"
                                        : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                                    }`}
                                  >
                                    {emoji} {userIds.length}
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {isSelectedUserTyping && (
                      <div className="flex justify-start" aria-live="polite">
                        <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-zinc-800 px-3.5 py-3">
                          {[0, 1, 2].map((dot) => (
                            <span
                              key={dot}
                              className="size-1.5 animate-bounce rounded-full bg-zinc-400"
                              style={{ animationDelay: `${dot * 120}ms` }}
                            />
                          ))}
                          <span className="sr-only">
                            {selectedUser.fullName} is typing
                          </span>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSend}
                className="shrink-0 border-t border-zinc-800 bg-black p-3 sm:p-4"
              >
                {replyingTo && (
                  <div className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2">
                    <div className="min-w-0 border-l-2 border-primary pl-2.5">
                      <p className="text-xs font-semibold text-zinc-300">
                        Replying to {replyingTo.sender.fullName}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {replyingTo.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyingTo(null)}
                      aria-label="Cancel reply"
                      className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                )}
                <div className="flex items-end gap-2 rounded-2xl border border-zinc-700 bg-zinc-900 p-1.5 pl-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <textarea
                    value={message}
                    onChange={handleMessageChange}
                    onKeyDown={handleComposerKeyDown}
                    maxLength={2000}
                    rows={1}
                    placeholder={`Message @${selectedUser.username}`}
                    aria-label={`Message ${selectedUser.fullName}`}
                    className="max-h-28 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm leading-5 text-zinc-100 outline-none placeholder:text-zinc-600"
                  />
                  <button
                    type="submit"
                    disabled={!message.trim() || isSending}
                    aria-label="Send message"
                    className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isSending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 px-1 text-[10px] text-zinc-600">
                  Enter to send · Shift + Enter for a new line
                </p>
              </form>
            </>
          )}
        </section>
      </main>
    </>
  );
}
