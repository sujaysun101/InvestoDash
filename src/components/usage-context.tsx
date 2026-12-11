"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { UsageCounter } from "@/lib/types";

type UsageContextValue = {
  usage: UsageCounter;
  setUsage: (usage: UsageCounter) => void;
  refreshUsage: () => Promise<void>;
};

const UsageContext = createContext<UsageContextValue | null>(null);

export function UsageProvider({
  initialUsage,
  children,
}: Readonly<{
  initialUsage: UsageCounter;
  children: ReactNode;
}>) {
  const [usage, setUsage] = useState(initialUsage);

  useEffect(() => {
    setUsage(initialUsage);
  }, [initialUsage]);

  const setUsageCounter = useCallback((next: UsageCounter) => {
    setUsage(next);
  }, []);

  const refreshUsage = useCallback(async () => {
    try {
      const response = await fetch("/api/usage");
      if (!response.ok) {
        return;
      }
      const next = (await response.json()) as UsageCounter;
      setUsage(next);
    } catch {
      // Sidebar quota is non-critical; keep the last known value.
    }
  }, []);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refreshUsage();
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [refreshUsage]);

  return (
    <UsageContext.Provider
      value={{ usage, setUsage: setUsageCounter, refreshUsage }}
    >
      {children}
    </UsageContext.Provider>
  );
}

export function useUsage() {
  const context = useContext(UsageContext);
  if (!context) {
    throw new Error("useUsage must be used within UsageProvider");
  }
  return context;
}