"use client";

import { SiteSticker } from "../shared/site-sticker";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { VerseText } from "../verse-text";
import { RoleLine } from "./role-line";
import { heroConfig, personalClientConfig } from "../../config/portfolio";
import { soundEnabled } from "../../../../lib/portfolio-sound";
import { useEffect, useRef, useState, type CSSProperties } from "react";


import styles from "./hero.module.css";

const locationTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: personalClientConfig.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function Hero({ entranceReady = true }: { entranceReady?: boolean }) {
  const vibrateAudio = useRef<HTMLAudioElement>(null);
  const [isLocationTooltipOpen, setIsLocationTooltipOpen] = useState(false);
  const [locationTime, setLocationTime] = useState<string | null>(null);

  const handleWaveAudio = (play: boolean) => {
    const audio = vibrateAudio.current;
    if (!audio) {
      return;
    }

    if (play) {
      if (!soundEnabled()) return;
      audio.currentTime = 0;
      audio.playbackRate = 1;
      audio.volume = 0.6;
      audio.play().catch(() => {});
      return;
    }

    audio.pause();
    audio.currentTime = 0;
  };

  useEffect(() => {
    if (!isLocationTooltipOpen) return;

    const updateLocationTime = () => {
      setLocationTime(locationTimeFormatter.format(new Date()));
    };

    updateLocationTime();
    const intervalId = window.setInterval(updateLocationTime, 1000);

    return () => window.clearInterval(intervalId);
  }, [isLocationTooltipOpen]);

  useEffect(() => {
    const vibrate = vibrateAudio.current;

    return () => {
      vibrate?.pause();
    };
  }, []);

  return (
    <section className="relative z-20 space-y-4 px-6 pt-0">
      <div className="flex flex-col items-start gap-2">
        <div className="w-full min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 max-sm:justify-between">
            <div className="flex min-w-0 items-center gap-1 text-xl  font-mono font-semibold tracking-wide sm:text-2xl">
            <VerseText
              text={heroConfig.greeting}
              autoplay={entranceReady}
              frame={entranceReady ? undefined : -1}
              className="font-serif"
              style={
                {
                  "--vt-ink": "var(--foreground)",
                  "--vt-blend": "var(--verse-text-blend, multiply)",
                  "--vt-leading": "inherit",
                } as CSSProperties
              }
            />
            <span className={`${styles.wave} no-js-visible flex items-center`}>
              <span
                className="inline-block text-xl leading-none"
                onMouseEnter={() => {
                  handleWaveAudio(true);
                }}
                onMouseLeave={() => handleWaveAudio(false)}
                onFocus={() => handleWaveAudio(true)}
                onBlur={() => handleWaveAudio(false)}
                onTouchStart={() => handleWaveAudio(true)}
                onTouchEnd={() => handleWaveAudio(false)}
              >
                {typeof heroConfig.waveEmoji === "string" ? (
                  <span
                    className="inline-block hover:animate-wave"
                    style={{ transformOrigin: "70% 70%" }}
                  >
                    {heroConfig.waveEmoji}
                  </span>
                ) : (
                  <heroConfig.waveEmoji
                    size="1em"
                    loading="eager"
                    style={{ display: "block" }}
                    className="transition-transform duration-200 ease-out motion-safe:hover:scale-110 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                )}
              </span>
            </span>
            </div>
            <span
              aria-hidden="true"
              className={`${styles.dot} no-js-visible size-2 rounded-full bg-muted ring-1 ring-inset ring-muted max-sm:hidden`}
            />
            <Tooltip onOpenChange={setIsLocationTooltipOpen}>
              <TooltipTrigger
                className="group micro-transition flex min-h-4 shrink-0 items-center whitespace-nowrap rounded-sm text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/20 hover:text-foreground sm:text-sm"
              >
                <span className={`${styles.location} no-js-visible flex items-center gap-1.5`}>
                  <SiteSticker
                    name="earth"
                    size={18}
                    loading="eager"
                    style={{ display: "block" }}
                    className="shrink-0 transition-transform duration-300 ease-out motion-safe:group-hover:rotate-12 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:rotate-12 motion-safe:group-focus-visible:scale-110 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                  <span className="inline-block font-sans">
                    {personalClientConfig.location.label}
                  </span>
                </span>
              </TooltipTrigger>
              <TooltipContent sideOffset={6}>
                <span className="font-sans text-xs tracking-wider">
                  {locationTime ?? "--:--:--"}
                </span>
              </TooltipContent>
            </Tooltip>
          </div>

          <RoleLine primary={heroConfig.primaryRole} roles={heroConfig.rotatingRoles} entranceReady={entranceReady} />

          <p
            className={`${styles.description} no-js-visible mt-2 text-sm text-muted-foreground max-sm:text-xs`}
          >
            {heroConfig.description}
          </p>

        </div>
      </div>

      <audio src="/akoder/vibration.mp3" ref={vibrateAudio} loop preload="none" />
    </section>
  );
}
