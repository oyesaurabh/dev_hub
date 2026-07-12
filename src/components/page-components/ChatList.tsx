"use client";

interface Participant {
  _id: string;
  username: string;
  profileImg: string;
}

interface ChatItem {
  chatId: string | null;
  participant: Participant;
  lastMessage: string;
  lastMessageTime: string | null;
}

interface ChatListProps {
  chats: ChatItem[];
  onSelectChat?: (chatId: string | null, participant: Participant) => void;
}

const ChatList: React.FC<ChatListProps> = ({ chats, onSelectChat }) => {
  return (
    <div className="flex flex-col divide-y divide-gray-200">
      {chats.map((chat) => (
        <div
          key={chat.participant._id}
          className="flex items-center p-3 cursor-pointer hover:bg-gray-50 transition"
          onClick={() => onSelectChat?.(chat.chatId, chat.participant)}
        >
          {/* Profile Image */}
          <img
            src={chat.participant.profileImg}
            alt={chat.participant.username}
            className="w-12 h-12 rounded-full object-cover mr-3"
          />

          {/* Name + Last Message */}
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-gray-900 truncate">
                {chat.participant.username}
              </h4>
              {chat.lastMessageTime && (
                <span className="text-xs text-gray-400">
                  {new Date(chat.lastMessageTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </div>
            <p className="text-gray-500 text-sm truncate">{chat.lastMessage}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatList;
