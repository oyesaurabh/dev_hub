import config from "@/config/config";
import { io, Socket } from "socket.io-client";

let chatSocket: Socket | null = null;

const getChatSocket = () => {
  if (!chatSocket) {
    chatSocket = io(config.socketUrl, {
      autoConnect: false,
      withCredentials: true,
      transports: ["websocket", "polling"],
    });
  }

  return chatSocket;
};

export { getChatSocket };
