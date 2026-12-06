import React from "react";
import { ChatContainer } from "./ChatContainer";

export const ChatShell = () => {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-background">
      <ChatContainer />
    </div>
  );
};
