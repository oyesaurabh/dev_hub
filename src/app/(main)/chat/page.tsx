"use client";

import PageHead from "@/components/page-components/Pagehead";
import VerifiedBadge from "@/components/page-components/VerifiedBadge";
import { useGetMe } from "@/hooks/useAuth";
import {
  useGetChats,
  useGetMessages,
  useMarkMessagesRead,
  useSendMessage,
} from "@/hooks/useChat";
import MenuButton from "@/layout/MenuButton";
import { ChatParticipant } from "@/types/Chat";
import { useChatRealtimeConnection } from "@/provider/chat-realtime-provider";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  MessageCircle,
  Search,
  Send,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { data: currentUser } = useGetMe();
  const isRealtimeConnected = useChatRealtimeConnection();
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
  } = useGetMessages(selectedUser?._id ?? "");
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const { mutate: markMessagesRead } = useMarkMessagesRead();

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

  const messages = messagesData?.messages ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedUser?._id]);

  useEffect(() => {
    if (selectedUser && messagesData && selectedUnreadCount > 0) {
      markMessagesRead(selectedUser._id);
    }
  }, [
    markMessagesRead,
    messagesData?.chatId,
    selectedUnreadCount,
    selectedUser,
  ]);

  const handleSend = (event?: FormEvent) => {
    event?.preventDefault();
    const content = message.trim();

    if (!selectedUser || !content || isSending) return;

    sendMessage(
      { participantId: selectedUser._id, content },
      { onSuccess: () => setMessage("") }
    );
  };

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
              <div
                title={
                  isRealtimeConnected
                    ? "Real-time connected"
                    : "Reconnecting — fallback refresh is active"
                }
                aria-label={
                  isRealtimeConnected
                    ? "Real-time connected"
                    : "Real-time reconnecting"
                }
                className="relative flex size-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-primary"
              >
                <MessageCircle className="size-4" />
                <span
                  className={`absolute right-1 top-1 size-2 rounded-full ring-2 ring-zinc-900 ${
                    isRealtimeConnected ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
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

                  return (
                    <button
                      type="button"
                      key={chat.participant._id}
                      onClick={() => setSelectedUser(chat.participant)}
                      className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                        isSelected ? "bg-zinc-900" : ""
                      }`}
                    >
                      <Image
                        src={
                          chat.participant.profileImg ||
                          "/img/pfp/default.webp"
                        }
                        alt={`${chat.participant.fullName}'s profile picture`}
                        width={48}
                        height={48}
                        className="size-11 shrink-0 rounded-xl bg-white object-cover"
                      />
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
                            {chat.lastMessage?.content ||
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
                  <Image
                    src={selectedUser.profileImg || "/img/pfp/default.webp"}
                    alt={`${selectedUser.fullName}'s profile picture`}
                    width={42}
                    height={42}
                    className="size-10 shrink-0 rounded-xl bg-white object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <h2 className="truncate text-sm font-semibold text-zinc-100 hover:underline">
                        {selectedUser.fullName}
                      </h2>
                      {selectedUser.isVerified && <VerifiedBadge />}
                    </div>
                    <p className="truncate text-xs text-zinc-500">
                      @{selectedUser.username}
                    </p>
                  </div>
                </Link>
              </header>

              <div className="flex-1 overflow-y-auto px-3 py-4 scrollbar-hide sm:px-4">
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
                ) : messages.length === 0 ? (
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
                    {messages.map((chatMessage) => {
                      const isOwnMessage =
                        chatMessage.sender._id === currentUser?.user._id;

                      return (
                        <div
                          key={chatMessage._id}
                          className={`flex ${
                            isOwnMessage ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 sm:max-w-[75%] ${
                              isOwnMessage
                                ? "rounded-br-md bg-primary text-white"
                                : "rounded-bl-md bg-zinc-800 text-zinc-100"
                            }`}
                          >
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
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSend}
                className="shrink-0 border-t border-zinc-800 bg-black p-3 sm:p-4"
              >
                <div className="flex items-end gap-2 rounded-2xl border border-zinc-700 bg-zinc-900 p-1.5 pl-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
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
