"use client";

import { useEffect, useState } from "react";
import { AUTH_STORAGE_KEY, hasStoredAuthSession } from "@/lib/auth-storage";

export function useStoredAuthSession() {
  const [hasSession, setHasSession] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function syncSession() {
      setHasSession(hasStoredAuthSession());
      setReady(true);
    }

    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener("worldcup-auth-change", syncSession);

    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("worldcup-auth-change", syncSession);
    };
  }, []);

  return { hasSession, ready, storageKey: AUTH_STORAGE_KEY };
}
