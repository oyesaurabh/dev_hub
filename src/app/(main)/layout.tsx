"use client";
import AuthGuard from "@/components/AuthGuard";
import MainWrapper from "@/layout/MainWrapper";
import { ChatRealtimeProvider } from "@/provider/chat-realtime-provider";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthGuard>
      <ChatRealtimeProvider>
        <MainWrapper>{children}</MainWrapper>
      </ChatRealtimeProvider>
    </AuthGuard>
  );
}
