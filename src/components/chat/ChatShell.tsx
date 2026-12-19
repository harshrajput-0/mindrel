import { ChatContainer } from "./ChatContainer";
import type { ChatMessage } from "@/lib/types";

export const ChatShell = ({
  chatId,
  initialMessages,
}: {
  chatId: string;
  initialMessages: ChatMessage[];
}) => (
  <div className="bg-background flex min-h-0 w-full flex-1 flex-col overflow-hidden">
    {/* key = a different chat is a brand new component (fresh state) */}
    <ChatContainer key={chatId} chatId={chatId} initialMessages={initialMessages} />
  </div>
);
