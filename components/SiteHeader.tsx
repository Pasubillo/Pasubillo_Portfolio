"use client";

import Link from "next/link";
import { Menu, Settings2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MenuItem } from "@/lib/content";
import { LogoMark } from "@/components/LogoMark";

export function SiteHeader({ menu }: { menu: MenuItem[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuRendered, setMenuRendered] = useState(false);
  const [activeId, setActiveId] = useState("index");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const closeMenu = useCallback((restoreFocus = false) => {
    setMenuOpen(false);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200;
    closeTimerRef.current = window.setTimeout(() => setMenuRendered(false), delay);
    if (restoreFocus) window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  const toggleMenu = () => {
    if (menuOpen) {
      closeMenu();
      return;
    }
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setMenuRendered(true);
    setMenuOpen(true);
  };

  useEffect(() => () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
  }, []);

  useEffect(() => {
    const sectionLinks = menu.filter((item) => item.href.startsWith("#") && item.href.length > 1);
    let frame = 0;

    const updateActiveSection = () => {
      frame = 0;
      const readingLine = window.scrollY + window.innerHeight * 0.32;
      let currentId = sectionLinks[0]?.href.slice(1) || "index";

      for (const item of sectionLinks) {
        const section = document.getElementById(item.href.slice(1));
        if (section && section.offsetTop <= readingLine) currentId = section.id;
      }
      setActiveId((current) => current === currentId ? current : currentId);
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [menu]);

  useEffect(() => {
    if (!menuRendered) return;
    document.body.dataset.menuOpen = "true";
    return () => { delete document.body.dataset.menuOpen; };
  }, [menuRendered]);

  useEffect(() => {
    if (!menuOpen) return;
    firstLinkRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu(true);
      }
    };
    const desktopQuery = window.matchMedia("(min-width: 681px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => { if (event.matches) closeMenu(); };
    window.addEventListener("keydown", closeOnEscape);
    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      desktopQuery.removeEventListener("change", closeOnDesktop);
    };
  }, [closeMenu, menuOpen]);

  return (
    <header className="site-header">
      <a className="brand-mark" href="#index" aria-label="Rod Ian Pasubillo, home"><span><LogoMark /></span><small>ROD<br />PORTFOLIO / 26</small></a>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {menu.map((item) => <a className={activeId === item.href.slice(1) ? "is-active" : undefined} aria-current={activeId === item.href.slice(1) ? "location" : undefined} href={item.href} key={item.id} onClick={() => item.href.startsWith("#") && setActiveId(item.href.slice(1))}>{item.label}</a>)}
        <Link className="admin-trigger" href="/admin" aria-label="Open administration settings"><Settings2 size={17} /></Link>
      </nav>
      <button
        ref={triggerRef}
        className="menu-trigger"
        onClick={toggleMenu}
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
      {menuRendered && (
        <nav id="mobile-navigation" className={`mobile-nav-panel${menuOpen ? "" : " is-closing"}`} aria-label="Mobile navigation" aria-hidden={!menuOpen || undefined} inert={!menuOpen || undefined}>
          {menu.map((item, index) => (
            <a className={activeId === item.href.slice(1) ? "is-active" : undefined} aria-current={activeId === item.href.slice(1) ? "location" : undefined} ref={index === 0 ? firstLinkRef : undefined} href={item.href} key={item.id} onClick={() => { closeMenu(); if (item.href.startsWith("#")) setActiveId(item.href.slice(1)); }}>
              <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
            </a>
          ))}
          <Link href="/admin"><span>{String(menu.length + 1).padStart(2, "0")}</span>ADMIN</Link>
        </nav>
      )}
    </header>
  );
}

