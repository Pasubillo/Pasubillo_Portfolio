"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Certificate } from "@/lib/content";

export function CertificateCarousel({ certificates }: { certificates: Certificate[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollPrevious(track.scrollLeft > 1);
    setCanScrollNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateControls();
    track.addEventListener("scroll", updateControls, { passive: true });
    const observer = new ResizeObserver(updateControls);
    observer.observe(track);
    Array.from(track.children).forEach((child) => observer.observe(child));

    return () => {
      track.removeEventListener("scroll", updateControls);
      observer.disconnect();
    };
  }, [certificates.length, updateControls]);

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const firstSlide = track.firstElementChild as HTMLElement | null;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const distance = firstSlide ? firstSlide.offsetWidth + gap : track.clientWidth;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    track.scrollBy({ left: direction * distance, behavior });
  };

  return (
    <div className="certificate-carousel">
      <div className="certificate-carousel-controls">
        <span>{certificates.length} {certificates.length === 1 ? "certificate" : "certificates"}</span>
        <div>
          <button type="button" aria-label="Previous certificates" onClick={() => scroll(-1)} disabled={!canScrollPrevious}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next certificates" onClick={() => scroll(1)} disabled={!canScrollNext}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      {certificates.length ? (
        <div
          className={`certificate-carousel-track${certificates.length === 1 ? " is-single-slide" : ""}`}
          ref={trackRef}
          role="region"
          aria-label="Certificate gallery"
          tabIndex={0}
        >
          {certificates.map((certificate, index) => {
            const isBadge = Boolean(certificate.badgeUrl);
            const imageUrl = certificate.badgeUrl || certificate.imageUrl;
            return (
              <article
                className="certificate-slide"
                key={certificate.id}
                aria-label={`Certificate ${index + 1} of ${certificates.length}`}
              >
                {imageUrl && (
                  <div className={`certificate-slide-media${isBadge ? " is-badge" : ""}`}>
                    <Image
                      src={imageUrl}
                      alt={`${certificate.title} ${isBadge ? "badge" : "certificate"}`}
                      width={isBadge ? 72 : 320}
                      height={isBadge ? 72 : 180}
                      unoptimized
                    />
                  </div>
                )}
                <div className="certificate-slide-heading">
                  <span>{certificate.year}</span>
                  <h3>{certificate.title}</h3>
                </div>
                <strong>{certificate.issuer}</strong>
                {certificate.href ? (
                  <a href={certificate.href}>View credential <ChevronRight aria-hidden="true" /></a>
                ) : (
                  <p>Verification link can be added in Admin.</p>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="certificate-carousel-empty">No certificates published yet.</p>
      )}
    </div>
  );
}
