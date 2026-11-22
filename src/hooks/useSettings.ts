"use client";

import { useState, type ChangeEvent } from "react";
import { useTheme } from "./useTheme";
import type { Density, NotifPrefs, SettingsTabDef } from "@/lib/types";

const initialNotifPrefs: NotifPrefs = { email: true, sound: false };

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5MB

export function useSettings() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTabDef["id"]>("general");
  const [name, setName] = useState("Jordan Lee");
  const [density, setDensity] = useState<Density>("comfortable");
  const [notifPrefs, setNotifPrefs] = useState<NotifPrefs>(initialNotifPrefs);
  const [accent, setAccent] = useState("#000000");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const theme = useTheme();

  function updateName(e: ChangeEvent<HTMLInputElement>) {
    setName(e.target.value);
  }

  function toggleNotif(key: keyof NotifPrefs) {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function updateAvatar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please choose an image file.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Image must be smaller than 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAvatarError(null);
      setAvatarUrl(reader.result as string);
    };
    reader.onerror = () => {
      setAvatarError("Couldn't read that file. Try another one.");
    };
    reader.readAsDataURL(file);
  }

  function removeAvatar() {
    setAvatarUrl(null);
    setAvatarError(null);
  }

  return {
    open,
    setOpen,
    activeTab,
    setActiveTab,
    name,
    updateName,
    density,
    setDensity,
    notifPrefs,
    toggleNotif,
    accent,
    setAccent,
    avatarUrl,
    updateAvatar,
    removeAvatar,
    avatarError,
    ...theme,
  };
}
