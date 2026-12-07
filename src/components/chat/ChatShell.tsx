import React from "react";
import { ChatContainer } from "./ChatContainer";

export const ChatShell = () => {
  return (
    <div className="bg-background flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      <ChatContainer />
    </div>
  );
};
