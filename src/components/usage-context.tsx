"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { UsageCounter } from "@/lib/types";

type UsageContextValue = {
  usage: UsageCounter;
  setUsage: (usage: UsageCounter) => void;
  consumeOne: () => void;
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

  const setUsageCounter = useCallback((next: UsageCounter) => {
    setUsage(next);
  }, []);

  const consumeOne = useCallback(() => {
    setUsage((current) => {
      const used = Math.min(current.limit, current.used + 1);
      return {
        used,
        limit: current.limit,
        remaining: Math.max(0, current.limit - used),
      };
    });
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

  return (
    <UsageContext.Provider
      value={{ usage, setUsage: setUsageCounter, consumeOne, refreshUsage }}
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