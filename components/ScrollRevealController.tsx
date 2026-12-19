"use client";

import { useEffect } from "react";

export function ScrollRevealController() {
  useEffect(() => {
    const root = document.documentElement;
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | null = null;
    let sectionObserver: IntersectionObserver | null = null;
    let frame = 0;
    let scrollFrame = 0;
    let lastScrollY = window.scrollY;
    let scrollNavVisible = false;

    const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".classic-shell nav a[href^='#']"));
    const setActiveLink = (id: string) => {
      navLinks.forEach((link) => {
        const active = link.hash === `#${id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    };

    const updateScrollProgress = () => {
      scrollFrame = 0;
      const currentScrollY = window.scrollY;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, currentScrollY / scrollable)) : 0;
      root.style.setProperty("--scroll-progress", String(progress));
      root.dataset.backToTopVisible = String(currentScrollY > window.innerHeight * 0.75);
      if (currentScrollY < window.innerHeight * 0.7) setActiveLink("top");

      const beyondHeroIntro = currentScrollY > Math.max(280, window.innerHeight * 0.55);
      if (!beyondHeroIntro) scrollNavVisible = false;
      else if (currentScrollY < lastScrollY - 1) scrollNavVisible = true;
      else if (currentScrollY > lastScrollY + 1) scrollNavVisible = false;
      root.dataset.scrollNavVisible = String(scrollNavVisible);
      lastScrollY = currentScrollY;
    };

    const handleScroll = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollProgress);
    };

    const showEverything = () => {
      root.removeAttribute("data-reveal-ready");
      elements.forEach((element) => element.classList.add("is-revealed"));
    };

    const start = () => {
      if (reducedMotion.matches || !("IntersectionObserver" in window)) {
        showEverything();
        return;
      }

      root.dataset.revealReady = "true";
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer?.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -12%", threshold: 0.01 });

      frame = window.requestAnimationFrame(() => {
        elements.forEach((element) => observer?.observe(element));
      });

      const sectionIds = Array.from(new Set(navLinks.map((link) => link.hash.slice(1))));
      const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter((section): section is HTMLElement => Boolean(section));
      sectionObserver = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveLink(visible.target.id);
      }, { rootMargin: "-22% 0px -62%", threshold: [0, .2, .5] });
      sections.forEach((section) => sectionObserver?.observe(section));
    };

    const handlePreferenceChange = () => {
      observer?.disconnect();
      sectionObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      if (reducedMotion.matches) showEverything();
      else start();
    };

    start();
    updateScrollProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    reducedMotion.addEventListener("change", handlePreferenceChange);
    return () => {
      observer?.disconnect();
      sectionObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", handleScroll);
      reducedMotion.removeEventListener("change", handlePreferenceChange);
      root.removeAttribute("data-reveal-ready");
      root.removeAttribute("data-back-to-top-visible");
      root.removeAttribute("data-scroll-nav-visible");
      root.style.removeProperty("--scroll-progress");
    };
  }, []);

  return null;
}
