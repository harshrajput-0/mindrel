import type { NotifPrefs, SettingsTabDef } from "@/lib/types";

export const settingsTabs: SettingsTabDef[] = [
  { id: "general", label: "General" },
  { id: "notifications", label: "Notifications" },
  { id: "preferences", label: "Preferences" },
  { id: "account", label: "Account" },
];

export const notifRows: {
  key: keyof NotifPrefs;
  label: string;
  description: string;
}[] = [
  { key: "email", label: "Email updates", description: "Replies and weekly digest" },
  { key: "sound", label: "Sound effects", description: "Play a sound on new replies" },
];

export const accentSwatches = ["#000000", "#0070F3", "#4F9D69", "#7928CA"];

export const accountCopy = {
  signedInAs: "jordan@cocreate.studio",
  upgradeLabel: "Upgrade plan",
  logoutLabel: "Log out",
};
