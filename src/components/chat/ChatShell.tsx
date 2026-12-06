import React from "react";
import { ChatContainer } from "./ChatContainer";

export const ChatShell = () => {
  return (
    <div className="flex h-[calc(100svh-3.25rem)] w-full flex-1 flex-col overflow-hidden bg-background">
      <ChatContainer />
    </div>
  );
};
