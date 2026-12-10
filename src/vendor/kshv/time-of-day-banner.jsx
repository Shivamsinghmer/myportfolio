"use client";

import dynamic from "next/dynamic";
import RollingNumber from "@/components/motion/RollingNumber";
import { useEffect, useId, useRef, useState } from "react";
import { CrescentMoon, SunBurst } from "trazo-stickers";

const Scene = dynamic(() => import("./climb-scene"), { ssr: false });
const daylightCycle = (minute) => (1 - Math.cos(2 * Math.PI * (minute / 1440 - 13 / 24))) / 2;
const colors = ["#8bc6df", "#b3c7c1", "#ffbb65", "#f38363", "#da5787", "#924896", "#3e347a", "#181e52"];

export default function TimeOfDayBanner({ entranceReady, children }) {
  const [minute, setMinute] = useState(1120);
  const [interactive, setInteractive] = useState(false);
  const [ready, setReady] = useState(false);
  const time = useRef(daylightCycle(1120));
  const adjusted = useRef(false);
  const light = daylightCycle(minute);

  function update(value) {
    time.current = daylightCycle(value);
    setMinute(value);
  }

  useEffect(() => {
    const syncClock = () => {
      if (adjusted.current) return;
      const ist = new Date(Date.now() + 330 * 60000);
      update(ist.getUTCHours() * 60 + ist.getUTCMinutes());
    };
    syncClock();
    const interval = setInterval(syncClock, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!entranceReady) return;
    const task = setTimeout(() => {
      const probe = document.createElement("canvas").getContext("webgl2");
      if (probe) {
        probe.getExtension("WEBGL_lose_context")?.loseContext();
        setInteractive(true);
      }
    }, 150);
    return () => clearTimeout(task);
  }, [entranceReady]);

  const stamp = colors[Math.round(light * (colors.length - 1))];
  const clock = new Date((minute % 1440) * 60000).toISOString().slice(11, 16);
  const id = useId();
  const night = light > 0.7;
  const phase = light < 0.3 ? "day" : night ? "night" : "dusk";
  const position = `${minute / 1440 * 100}%`;
  return (
    <>
    <div className="profile-banner-art" data-entrance-ready={entranceReady}>
      <div role="img" aria-label="A halftone temple above a forest, with lighting controlled by the time dial"
        className="temple-print relative h-[clamp(155px,24vw,235px)] w-full overflow-hidden">
        {interactive && <div className="absolute inset-0"><Scene time={time} onReady={() => setReady(true)} festive={false} /></div>}
        <picture className="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none"
          style={{ opacity: ready ? 0 : 1 }}>
          <source media="(max-width: 639px)" srcSet={`/illustrations/the-climb/compact-${phase}.webp`} />
          <img src={`/illustrations/the-climb/wide-${phase}.webp`} alt="" fetchPriority="high"
            className="block size-full object-cover" />
        </picture>
      </div>
    </div>
    <div className="profile-banner-profile-row">
      {children}
      <label className="ml-auto flex w-36 max-w-full shrink-0 items-center gap-2 rounded-2xl border border-foreground/10 bg-background px-2.5 py-1.5 shadow-sm sm:w-48 sm:gap-3">
        <span aria-hidden="true" className="sky-stickers relative block size-[30px] shrink-0">
          <span data-visible={!night}><SunBurst size={30} /></span>
          <span data-visible={night}><CrescentMoon size={30} /></span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-1 text-[10px] font-medium text-muted-foreground">
            <span>Sky</span>
            <span aria-hidden="true" className="font-mono tabular-nums text-foreground"><RollingNumber value={clock} columns={5} /></span>
          </span>
          <span className="sky-slider relative block h-7">
            <input aria-label="Time of day in the temple scene" aria-valuetext={clock}
              type="range" min="0" max="1440" step="1" value={minute}
              className="peer absolute inset-0 z-10 m-0 size-full cursor-ew-resize opacity-0"
              onChange={event => { adjusted.current = true; update(Number(event.target.value)); }} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 inset-y-0 rounded peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
              <svg width="100%" height="28" className="overflow-visible">
                <defs>
                  <linearGradient id={`${id}-sky`}>
                    {[...colors.slice(1).reverse(), ...colors].map((color, i) => <stop key={i} offset={i / (2 * colors.length - 2)} stopColor={color} />)}
                  </linearGradient>
                  <filter id={`${id}-goo`} x="-35%" y="-50%" width="170%" height="200%" colorInterpolationFilters="sRGB">
                    <feGaussianBlur stdDeviation="1.7" />
                    <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" />
                  </filter>
                </defs>
                <rect y="12" width="100%" height="4" rx="2" fill={`url(#${id}-sky)`} />
                <g fill={stamp} filter={`url(#${id}-goo)`}>
                  <circle className="sky-drop-tail" style={{ cx: position }} cy="14" r="5" />
                  <circle cx={position} cy="14" r="7" />
                </g>
                <circle cx={position} cy="14" r="2.25" fill="white" />
              </svg>
            </span>
          </span>
        </span>
      </label>
    </div>
    </>
  );
}
