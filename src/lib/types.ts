import type { ProjectKind, PlanView } from "@/lib/project";
// Shared content types. Keep these in sync with lib/data/*.ts — pages and
// components import types from here, never redefine shapes inline.

import type { LucideIcon } from "lucide-react";
import type { ModelId } from "@/lib/models";
import type { FileKind, SourceLink, ResearchResult } from "@/lib/chat";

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

export interface DeveloperProfile {
  initial: string;
  name: string;
  role: string;
  chips: string[];
  links: { label: string; href: string }[];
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
  id: "account" | "appearance" | "billing";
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
  audioUrl?: string; // only set for a voice message from the mic button: the recording, so the chat can play it
  // Set when the file is sent to the server (see /api/upload)
  uploadStatus?: "uploading" | "ready" | "error";
  kind?: FileKind;
  fileUri?: string; // images, PDF, audio, video, Office: where Google stores the file
  fileId?: string; // the ChatFile row (Cloudinary) — links it to the message once sent, see saveExchange
  text?: string; // text and code files: the content
  uploadedAt?: number;
}

// "idle" = files only, not run yet. "running" = going live now.
export type LiveStatus = "idle" | "running" | "done" | "error";

export interface ChatArtifact {
  runId: string;
  kind: ProjectKind; // website, React app (both preview in the browser) or Next.js app (sandbox)
  title: string;
  files: Record<string, string>; // path -> file content
  liveStatus: LiveStatus; // phase 2: running the app in a sandbox
  liveUrl: string | null; // preview address, once the app is live
  liveError: string | null; // why going live failed
  liveSteps: BuildStep[]; // what going live is doing right now
  canManage: boolean; // false for old runs: they have no owner, so no .zip and no "go live"
  incomplete: boolean; // the build stopped before it finished (the files so far are saved)
  canContinue: boolean; // an incomplete build that can be continued
  progress: { done: number; total: number } | null; // plan files written so far
}

// One line of build activity (create sandbox, write a file, ...)
export interface BuildStep {
  id: number;
  label: string;
  detail: string | null; // command output, file code, or error text
  status: "running" | "done" | "error";
}

// A /research answer: Exa results shown as an inline feed
export interface ResearchData {
  query: string;
  similarTo?: string;
  results: ResearchResult[];
  ms: number;
  cost: number | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
  status?: "working" | "done" | "error" | "incomplete"; // assistant messages only ("incomplete" = stopped, can be continued)
  kind?: "chat" | "build" | "research"; // what the assistant is doing (known once the server decides)
  runId?: string; // set for builds loaded from the database
  modelId?: ModelId; // which model answered
  artifact?: ChatArtifact; // the app the agent built
  thought?: string; // the model's thinking (not sent back to the model)
  thoughtSeconds?: number; // how long it thought
  steps?: BuildStep[]; // build activity
  plan?: PlanView; // the agent's build plan and how far it is
  projectKind?: ProjectKind; // known once the build starts (the artifact only exists later)
  buildSeconds?: number; // how long the build took
  stopped?: boolean; // the user pressed stop
  liveQuestionHidden?: boolean; // the user pressed "Not now" on "Want to see it running live?"
  searchQuery?: string; // what we searched the web for (or the link we read)
  searchKind?: "search" | "read";
  research?: ResearchData; // /research results (no AI)
  sources?: SourceLink[]; // web pages the answer is based on
  createdAt: number;
}

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};
