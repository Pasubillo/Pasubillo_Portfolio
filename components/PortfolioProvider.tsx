"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { defaultContent, normalizePortfolioContent, PortfolioContent } from "@/lib/content";

const STORAGE_KEY = "rod-portfolio-content-v1";

type PortfolioContextValue = {
  content: PortfolioContent;
  saveContent: (content: PortfolioContent) => Promise<{ ok: boolean; message: string }>;
  hydrated: boolean;
  databaseConnected: boolean;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [content, updateContent] = useState(defaultContent);
  const [hydrated, setHydrated] = useState(false);
  const [databaseConnected, setDatabaseConnected] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5_000);

    const load = async () => {
      try {
        const response = await fetch("/api/content", { cache: "no-store", signal: controller.signal });
        if (response.ok) {
          const payload = await response.json() as { content: PortfolioContent; database: boolean };
          setDatabaseConnected(payload.database);
          if (payload.database) {
            updateContent(normalizePortfolioContent(payload.content));
            return;
          }
        }
      } catch {
        // The browser-local preview below remains usable when PostgreSQL is offline.
      } finally {
        window.clearTimeout(timeout);
      }

      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try { updateContent(normalizePortfolioContent(JSON.parse(saved))); }
        catch { window.localStorage.removeItem(STORAGE_KEY); }
      }
    };

    void load().finally(() => setHydrated(true));
    return () => { controller.abort(); window.clearTimeout(timeout); };
  }, []);

  const setContent = (next: PortfolioContent) => {
    updateContent(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const saveContent = async (next: PortfolioContent) => {
    if (!databaseConnected) {
      setContent(next);
      return { ok: true, message: "Draft saved in this browser. Connect PostgreSQL to publish it." };
    }
    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: next }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) return { ok: false, message: payload.error || "Unable to save changes." };
      updateContent(next);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setDatabaseConnected(true);
      return { ok: true, message: "Saved to PostgreSQL." };
    } catch {
      return { ok: false, message: "The database API is unavailable." };
    }
  };

  const value = { content, saveContent, hydrated, databaseConnected };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const value = useContext(PortfolioContext);
  if (!value) throw new Error("usePortfolio must be used inside PortfolioProvider");
  return value;
}
