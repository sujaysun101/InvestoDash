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
  consumeOne: () => void;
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

  return (
    <UsageContext.Provider value={{ usage, consumeOne }}>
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