"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode, type RefObject } from "react";
import { Scrubber } from "@/components/fabricui/scrubber";
import { cn } from "../../../lib/utils";
import { scrollToSection } from "@/lib/scroll-to-section";
import { useTheme } from "@/context/ThemeContext";

export type RailItem = {
  id: string;
  label: string;
  href?: string;
  card?: { title: string; description?: string; icon?: ReactNode };
};

export type SectionRailProps = {
  items: RailItem[];
  activeId?: string;
  variant?: "viewport" | "contained";
  scrollRootRef?: RefObject<HTMLElement | null>;
  onSectionClick?: (targetSectionId: string, currentSectionId?: string) => void;
  className?: string;
};

export function SectionRail({
  items,
  activeId,
  variant = "viewport",
  scrollRootRef,
  onSectionClick,
  className,
}: SectionRailProps) {
  const router = useRouter();
  const { theme } = useTheme();
  const [tracked, setTracked] = useState(() => items[0]?.id ?? "");
  const active = activeId ?? tracked;
  const scrollIds = useMemo(
    () => items.filter((item) => !item.href).map((item) => item.id),
    [items],
  );

  useEffect(() => {
    if (activeId || scrollIds.length === 0) return;

    const root = scrollRootRef?.current ?? null;
    const targets = scrollIds
      .map((id) => document.getElementById(id))
      .filter((target): target is HTMLElement => target !== null && (!root || root.contains(target)));
    if (targets.length === 0) return;

    const scrollSource = root ?? window;
    const viewportRail = window.matchMedia("(width > 959px)");
    let frame = 0;
    let positions: number[] = [];
    let limit = 0;
    let activationOffset = 0;
    let needsMeasure = true;

    const track = () => {
      frame = 0;
      if (variant === "viewport" && !viewportRail.matches) return;

      const scrollTop = root?.scrollTop ?? window.scrollY;
      if (needsMeasure) {
        const rootTop = root?.getBoundingClientRect().top ?? 0;
        positions = targets.map((target) => target.getBoundingClientRect().top - rootTop + scrollTop);
        limit = root
          ? root.scrollHeight - root.clientHeight
          : document.documentElement.scrollHeight - window.innerHeight;
        activationOffset = root ? 24 : Math.min(window.innerHeight / 2, 110);
        needsMeasure = false;
      }
      let current = targets[0];
      positions.forEach((top, index) => {
        if (top <= scrollTop + activationOffset) current = targets[index];
      });
      setTracked((limit - scrollTop < 4 ? targets[targets.length - 1] : current).id);
    };

    const scheduleTrack = () => {
      if (variant === "viewport" && !viewportRail.matches) return;
      if (!frame) frame = window.requestAnimationFrame(track);
    };
    const scheduleMeasure = () => {
      needsMeasure = true;
      scheduleTrack();
    };
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(root ?? document.documentElement);
    for (const target of targets) observer.observe(target);
    scrollSource.addEventListener("scroll", scheduleTrack, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    viewportRail.addEventListener("change", scheduleMeasure);
    scheduleMeasure();

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      scrollSource.removeEventListener("scroll", scheduleTrack);
      window.removeEventListener("resize", scheduleMeasure);
      viewportRail.removeEventListener("change", scheduleMeasure);
    };
  }, [activeId, scrollIds, scrollRootRef, variant]);

  function goToSection(id: string) {
    const root = scrollRootRef?.current ?? null;
    const element = document.getElementById(id);
    if (!element || (root && !root.contains(element))) return;

    onSectionClick?.(id, active);
    if (!root) {
      scrollToSection(element);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.scrollTo({
      top: root.scrollTop + element.getBoundingClientRect().top - root.getBoundingClientRect().top,
      behavior: reduced ? "instant" : "smooth",
    });
  }

  const activeIndex = Math.max(0, items.findIndex((item) => item.id === active));

  return (
    <nav aria-label="Sections" className={cn("section-rail-rail", variant === "contained" ? "section-rail-contained" : "section-rail-viewport", className)}>
      <Scrubber
        data-theme={theme}
        label="Jump to section"
        items={items.map(({ id, label, card }) => ({
          id,
          title: card?.title ?? label,
          detail: card?.description,
        }))}
        value={activeIndex}
        onSelect={(index) => {
          const item = items[index];
          if (!item) return;
          if (item.href) router.push(item.href);
          else goToSection(item.id);
        }}
      />
    </nav>
  );
}
