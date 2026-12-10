"use client";

import * as React from "react";
import { mount } from "@/lib/fabricui/mount";
import { Scrubber as ScrubberEngine } from "@/lib/fabricui/scrubber-engine";
import "./scrubber.css";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export type ScrubberItem = {
  id: string;
  /** The card's first line, and the tick's label for screen readers. */
  title: string;
  /** The card's second line (two lines at most). */
  detail?: string;
  /** 2 draws a longer tick: a landmark (a question in a thread, a chapter start). Default 1. */
  weight?: 1 | 2;
};

export type ScrubberProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> & {
  items: ScrubberItem[];
  /** The current item (marked, and where Tab lands). */
  value?: number;
  /** An item was picked: clicked, scrubbed to and let go, or Enter / Space. */
  onSelect?: (index: number) => void;
  /** A rail down the side (cards to its right) or along the bottom (cards above). Default vertical. */
  orientation?: "vertical" | "horizontal";
  /** The rail's accessible name. */
  label?: string;
};

/**
 * Scrubber. A rail of ticks, one per item, to run the pointer along. The
 * ticks are threads on springs, tied to their neighbours: the one under the
 * pointer is drawn out and the swell travels along the rail, overshoots a
 * touch and ripples back when you leave. The item's card drops in beside it
 * as cloth, then slides along and changes in place while you keep moving.
 *
 * Press and drag scrubs (letting go picks the item); a click picks one; the
 * arrow keys move along the rail, Enter or Space picks.
 */
export function Scrubber({ items, value, onSelect, orientation = "vertical", label = "Jump to", className, ...props }: ScrubberProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const engine = React.useRef<ScrubberEngine | null>(null);
  const select = React.useRef(onSelect);
  React.useEffect(() => { select.current = onSelect; });
  useIsoLayoutEffect(() => {
    const m = mount(() => new ScrubberEngine(root.current!, { orientation, onSelect: i => select.current?.(i) }));
    engine.current = m.instance;
    return () => { engine.current = null; m.dispose(); };
    // set once; the orientation is followed below
  }, []);
  useIsoLayoutEffect(() => { engine.current?.setOrientation(orientation); }, [orientation]);
  return (
    <div ref={root} className={`fui fui-scrubber scrub ${className ?? ""}`} data-orientation={orientation} {...props}>
      <ol className="scrub__rail" aria-label={label}>
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              className="scrub__tick"
              aria-label={it.detail ? `${it.title}${/[.!?]$/.test(it.title) ? "" : "."} ${it.detail}` : it.title}
              aria-current={i === value ? "true" : undefined}
              data-title={it.title}
              data-detail={it.detail}
              data-weight={it.weight ?? 1}
            >
              <span className="scrub__line" />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
