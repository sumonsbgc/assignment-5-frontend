"use client";

import { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ContentRailProps {
  children: React.ReactNode;
  ariaLabel?: string;
}

/**
 * Horizontal scrollable rail with edge-fade and overlay chevron buttons.
 * Used for Netflix-style category rows on the home page.
 */
export function ContentRail({ children, ariaLabel }: ContentRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="relative group/rail" aria-label={ariaLabel}>
      {canScrollLeft && (
        <button
          type="button"
          aria-label="Scroll left"
          onClick={() => scrollBy(-1)}
          className="absolute left-0 top-0 bottom-6 z-20 w-12 flex items-center justify-center bg-linear-to-r from-bg via-bg/80 to-transparent opacity-0 group-hover/rail:opacity-100 transition-opacity"
        >
          <span className="flex items-center justify-center w-9 h-9 rounded-full bg-bg-secondary/90 border border-border text-text-primary hover:bg-accent hover:text-bg hover:border-accent transition-colors">
            <ChevronLeft size={20} />
          </span>
        </button>
      )}
      {canScrollRight && (
        <button
          type="button"
          aria-label="Scroll right"
          onClick={() => scrollBy(1)}
          className="absolute right-0 top-0 bottom-6 z-20 w-12 flex items-center justify-center bg-linear-to-l from-bg via-bg/80 to-transparent opacity-0 group-hover/rail:opacity-100 transition-opacity"
        >
          <span className="flex items-center justify-center w-9 h-9 rounded-full bg-bg-secondary/90 border border-border text-text-primary hover:bg-accent hover:text-bg hover:border-accent transition-colors">
            <ChevronRight size={20} />
          </span>
        </button>
      )}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {children}
      </div>
    </div>
  );
}
