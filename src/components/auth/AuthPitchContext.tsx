"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AuthPitchKey } from "@/lib/data";

interface AuthPitchValue {
  pitchKey: AuthPitchKey;
  setPitchKey: (key: AuthPitchKey) => void;
}

const AuthPitchContext = createContext<AuthPitchValue>({
  pitchKey: "default",
  setPitchKey: () => {},
});

// Wrap the auth layout in this so the side panel and the screens can talk to each other.
export function AuthPitchProvider({ children }: { children: ReactNode }) {
  const [pitchKey, setPitchKey] = useState<AuthPitchKey>("default");
  return (
    <AuthPitchContext.Provider value={{ pitchKey, setPitchKey }}>
      {children}
    </AuthPitchContext.Provider>
  );
}

/** Which line the side panel should show right now. */
export function useCurrentPitchKey() {
  return useContext(AuthPitchContext).pitchKey;
}

/** Call this in a screen to change the side panel text while that screen is showing. */
export function useAuthPitch(key?: AuthPitchKey) {
  const { setPitchKey } = useContext(AuthPitchContext);

  useEffect(() => {
    if (!key) return;
    setPitchKey(key);
    return () => setPitchKey("default"); // back to normal when the screen goes away
  }, [key, setPitchKey]);
}

/** For server pages: renders nothing, only sets the side panel text. */
export function SetAuthPitch({ pitch }: { pitch: AuthPitchKey }) {
  useAuthPitch(pitch);
  return null;
}
