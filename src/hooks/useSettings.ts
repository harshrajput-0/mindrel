"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useTheme } from "./useTheme";
import { useSession, updateUser } from "@/lib/auth/auth-client";
import type { Density, NotifPrefs, SettingsTabDef } from "@/lib/types";

const initialNotifPrefs: NotifPrefs = { email: true, sound: false };

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5MB

const ACCENT_KEY = "accent";
const DEFAULT_ACCENT = "#0070F3";

export function useSettings() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTabDef["id"]>("general");
  const { data: session } = useSession();
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [density, setDensity] = useState<Density>("comfortable");
  const [notifPrefs, setNotifPrefs] = useState<NotifPrefs>(initialNotifPrefs);
  const [accent, setAccentState] = useState(DEFAULT_ACCENT);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [liveSandbox, setLiveSandbox] = useState(false);
  const [liveSandboxError, setLiveSandboxError] = useState<string | null>(null);
  const theme = useTheme();

  // Load the saved accent colour. It is also the colour of the voice indicator (see globals.css).
  useEffect(() => {
    const saved = localStorage.getItem(ACCENT_KEY);
    if (saved && /^#[0-9a-fA-F]{6}$/.test(saved)) {
      document.documentElement.style.setProperty("--voice-accent", saved);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAccentState(saved);
    }
  }, []);

  function setAccent(next: string) {
    setAccentState(next);
    document.documentElement.style.setProperty("--voice-accent", next);
    try {
      localStorage.setItem(ACCENT_KEY, next);
    } catch {
      // Storage can be blocked: the colour just is not remembered
    }
  }

  // The "Live sandbox" switch is saved on the server. Load it when Settings opens.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    fetch("/api/settings/live-sandbox")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setLiveSandbox(data.liveSandbox === true);
      })
      .catch(() => {}); // keep the current value if the server cannot be reached

    return () => {
      cancelled = true;
    };
  }, [open]);

  // Show the new value at once, then save it. If saving fails, go back to the old value.
  async function updateLiveSandbox(next: boolean) {
    setLiveSandbox(next);
    setLiveSandboxError(null);
    try {
      const res = await fetch("/api/settings/live-sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveSandbox: next }),
      });
      if (!res.ok) throw new Error("save failed");
    } catch {
      setLiveSandbox(!next);
      setLiveSandboxError("Could not save this setting. Please try again.");
    }
  }

  // Seed from the session once it loads; don't fight the user's typing on every refetch.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session?.user.name) setName(session.user.name);
  }, [session?.user.name]);

  function updateName(e: ChangeEvent<HTMLInputElement>) {
    setName(e.target.value);
  }

  async function saveName() {
    const trimmed = name.trim();
    if (!trimmed || trimmed === session?.user.name) return;
    const { error } = await updateUser({ name: trimmed });
    setNameError(error ? (error.message ?? "Could not update name") : null);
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
    saveName,
    nameError,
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
    liveSandbox,
    updateLiveSandbox,
    liveSandboxError,
    ...theme,
  };
}
