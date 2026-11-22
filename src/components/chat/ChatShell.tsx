import React from "react";
import { ChatContainer } from "./ChatContainer";

export const ChatShell = () => {
  return (
    <div className="flex min-h-[calc(100svh-3.25rem)] w-full flex-1 flex-col bg-background">
      <ChatContainer />
    </div>
  );
};
