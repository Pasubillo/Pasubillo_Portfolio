"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "@/components/LogoMark";

const SESSION_KEY = "rod-portfolio-intro-seen-v1";

export function LoadingScreen() {
  const [phase, setPhase] = useState<"visible" | "leaving" | "hidden">("visible");

  useEffect(() => {
    let alreadySeen = false;
    try { alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "true"; }
    catch { /* The timed fail-open path below remains available when storage is blocked. */ }

    if (alreadySeen) {
      const hideFrame = window.requestAnimationFrame(() => {
        document.documentElement.dataset.introSeen = "true";
        setPhase("hidden");
      });
      return () => window.cancelAnimationFrame(hideFrame);
    }

    try { window.sessionStorage.setItem(SESSION_KEY, "true"); }
    catch { /* Continue with a normal one-time display for this page load. */ }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startedAt = performance.now();
    const minimumDisplay = reducedMotion ? 180 : 950;
    let leaveTimer = 0;
    let hideTimer = 0;

    const beginExit = () => {
      const remaining = Math.max(0, minimumDisplay - (performance.now() - startedAt));
      leaveTimer = window.setTimeout(() => {
        if (reducedMotion) {
          document.documentElement.dataset.introSeen = "true";
          setPhase("hidden");
          return;
        }
        setPhase("leaving");
        hideTimer = window.setTimeout(() => {
          document.documentElement.dataset.introSeen = "true";
          setPhase("hidden");
        }, 480);
      }, remaining);
    };

    beginExit();

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div className={`loading-screen${phase === "leaving" ? " is-leaving" : ""}`} role="status" aria-live="polite" aria-label="Loading Rod Ian Pasubillo's portfolio">
      <div className="loader-edition">PORTFOLIO / 2026</div>
      <div className="loader-lockup">
        <div className="loader-logo-frame"><LogoMark className="loader-logo" title="Rod logo" /></div>
        <div className="loader-name"><strong>ROD</strong><span>IAN PASUBILLO</span></div>
      </div>
      <div className="loader-progress" aria-hidden="true"><i /></div>
      <div className="loader-status">LOADING SELECTED WORK</div>
    </div>
  );
}
