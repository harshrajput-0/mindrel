"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/auth-client";

interface SignInMethods {
  loading: boolean;
  /** Has an email + password login. False for people who only use Google. */
  hasPassword: boolean;
  hasGoogle: boolean;
}

// Asks Better Auth which ways this person can log in.
export function useSignInMethods(): SignInMethods {
  const [methods, setMethods] = useState<SignInMethods>({
    loading: true,
    hasPassword: false,
    hasGoogle: false,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data } = await authClient.listAccounts();
      if (cancelled) return;

      const providers = (data ?? []).map((account) => account.providerId);
      setMethods({
        loading: false,
        hasPassword: providers.includes("credential"),
        hasGoogle: providers.includes("google"),
      });
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return methods;
}
