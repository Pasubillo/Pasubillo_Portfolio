"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/content";

export function ClassicMobileMenu({ menu }: { menu: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const enabledMenu = menu.filter((item) => item.enabled !== false);

  useEffect(() => {
    if (!open) return;
    document.body.dataset.menuOpen = "true";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      delete document.body.dataset.menuOpen;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 901px)");
    const closeAtDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener("change", closeAtDesktop);
    return () => query.removeEventListener("change", closeAtDesktop);
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <div className="classic-mobile-menu">
      <button
        ref={triggerRef}
        className="classic-mobile-menu-trigger"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="classic-mobile-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {open && (
        <>
          <button className="classic-mobile-menu-backdrop" type="button" aria-label="Close navigation" onClick={closeMenu} />
          <nav id="classic-mobile-navigation" className="classic-mobile-navigation" aria-label="Mobile navigation">
            <span className="classic-mobile-menu-label">Navigation</span>
            {enabledMenu.map((item, index) => (
              <a href={item.href} onClick={closeMenu} key={item.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {item.label}
              </a>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
