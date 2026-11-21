// Shared content types. Keep these in sync with lib/data/*.ts — pages and
// components import types from here, never redefine shapes inline.

import type { LucideIcon } from "lucide-react";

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

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
  createdAt: number;
}