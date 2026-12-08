// Shared content types. Keep these in sync with lib/data/*.ts — pages and
// components import types from here, never redefine shapes inline.

import type { LucideIcon } from "lucide-react";
import type { ModelId } from "@/lib/data/models";
import type { SourceLink } from "@/lib/chat-events";

export interface NavLink {
  label: string;
  href: string;
}

export interface Action {
  label: string;
  href: string;
  variant?: "primary" | "outline";
}

export interface Feature {
  title: string;
  body: string;
  icon: LucideIcon;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface InfoCard {
  title: string;
  body: string;
}

export interface ContactChannel {
  label: string;
  value: string;
  href: string;
}

export type FormStatus = "idle" | "submitting" | "success" | "error";

export type Density = "comfortable" | "compact";

export interface NotifPrefs {
  email: boolean;
  sound: boolean;
}

export interface SettingsTabDef {
  id: "general" | "notifications" | "appearance" | "account";
  label: string;
}

export interface AvatarUploadError {
  message: string;
}

export interface ChatAttachment {
  id: string;
  name: string;
  type: string;
  previewUrl?: string; // only set for images
}

export interface ChatArtifact {
  runId: string;
  title: string;
  url: string; // live preview URL from the sandbox
  files: Record<string, string>; // path -> file content
}

// One line of build activity (create sandbox, write a file, ...)
export interface BuildStep {
  id: number;
  label: string;
  detail: string | null; // command output, file code, or error text
  status: "running" | "done" | "error";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
  status?: "working" | "done" | "error"; // assistant messages only
  kind?: "chat" | "build"; // what the assistant is doing (known once the server decides)
  modelId?: ModelId; // which model answered
  artifact?: ChatArtifact; // the app the agent built
  thought?: string; // the model's thinking (not sent back to the model)
  thoughtSeconds?: number; // how long it thought
  steps?: BuildStep[]; // build activity
  buildSeconds?: number; // how long the build took
  stopped?: boolean; // the user pressed stop
  searchQuery?: string; // what we searched the web for (or the link we read)
  searchKind?: "search" | "read";
  sources?: SourceLink[]; // web pages the answer is based on
  createdAt: number;
}

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};
