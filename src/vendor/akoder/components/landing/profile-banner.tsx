"use client";

import Image from "next/image";
import { Caveat } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX, Zap } from "lucide-react";

import { socialLinks } from '@/data/social-links';
import Logo from "../../../../components/ui/Logo";
import { profileBannerConfig } from "../../config/profile-banner";
import {
  playPortfolioSound,
  preparePortfolioSound,
  setSoundEnabled,
  soundEnabled,
  subscribeSoundEnabled,
} from "../../../../lib/portfolio-sound";
import { HeroFluidDither } from "./hero-fluid-dither";
import styles from "./profile-banner.module.css";

const caveat = Caveat({ subsets: ["latin"], weight: "400", preload: false });
const portraits = [
  { src: "/pfp1.webp", message: "Wake me up…" },
  { src: "/pfp2.webp", message: "Back to sleep?" },
];
const glitchLayers = [[-6, 6, -3, 0], [6, -6, 3, 0]];
const glitchTransition = { duration: 0.3 };

export function ProfileBanner({ entranceReady = true }: { entranceReady?: boolean }) {
  const [portraitIndex, setPortraitIndex] = useState(0);
  const [glitching, setGlitching] = useState(false);
  const [sound, setSound] = useState(false);
  const reduceMotion = useReducedMotion();
  const swapTimer = useRef<number | null>(null);
  const endTimer = useRef<number | null>(null);

  useEffect(() => {
    setSound(soundEnabled());
    return subscribeSoundEnabled(setSound);
  }, []);

  useEffect(() => () => {
    if (swapTimer.current !== null) window.clearTimeout(swapTimer.current);
    if (endTimer.current !== null) window.clearTimeout(endTimer.current);
  }, []);

  function switchPortrait() {
    if (endTimer.current !== null) return;

    void playPortfolioSound("avatar");

    const nextPortrait = () => setPortraitIndex((current) => (current + 1) % portraits.length);
    if (reduceMotion) {
      nextPortrait();
      return;
    }

    setGlitching(true);
    swapTimer.current = window.setTimeout(() => {
      nextPortrait();
      swapTimer.current = null;
    }, 120);
    endTimer.current = window.setTimeout(() => {
      setGlitching(false);
      endTimer.current = null;
    }, 350);
  }

  function toggleSound() {
    const enabled = !soundEnabled();
    setSoundEnabled(enabled);
    if (enabled) void playPortfolioSound("theme");
  }

  return (
    <div className={styles.banner}>
      <div
        className={styles.waveStage}
        role="img"
        aria-label={profileBannerConfig.label}
      >
        <HeroFluidDither className={styles.waveCanvas} entranceReady={entranceReady} />
      </div>
      <Logo className={styles.bannerLogo} />
      <div className={styles.profileRow}>
        <div className={styles.profile} id="hero-portrait">
          <div className={styles.portraitCrop}>
            {portraits.map(({ src }, index) => (
              <Image
                key={src}
                src={src}
                alt={index === portraitIndex ? profileBannerConfig.profileLabel : ""}
                aria-hidden={index !== portraitIndex}
                fill
                unoptimized
                loading="eager"
                fetchPriority={index === 0 ? "high" : "low"}
                className={styles.profileImage}
                data-active={index === portraitIndex}
              />
            ))}
          </div>
          <AnimatePresence>
            {glitching && glitchLayers.map((offsets, layerIndex) => (
              <motion.div
                key={layerIndex}
                className={styles.glitchLayer}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, x: offsets }}
                exit={{ opacity: 0 }}
                transition={glitchTransition}
              >
                <Image src={portraits[portraitIndex].src} alt="" fill unoptimized className={styles.profileImage} />
              </motion.div>
            ))}
            {glitching && (
              <motion.span
                key="rim"
                className={styles.electricRim}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0], rotate: [0, 1, -1, 0] }}
                transition={glitchTransition}
              />
            )}
          </AnimatePresence>
        </div>
        <div className={styles.controls}>
          <button
            type="button"
            className={`${styles.control} ${styles.avatarControl}`}
            aria-label="Switch avatar"
            aria-controls="hero-portrait"
            aria-describedby="hero-portrait-message"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") preparePortfolioSound("avatar");
            }}
            onPointerDown={() => preparePortfolioSound("avatar")}
            onFocus={() => preparePortfolioSound("avatar")}
            onClick={switchPortrait}
          >
            <Zap size={16} aria-hidden="true" />
            <span id="hero-portrait-message" className={styles.avatarMessage}>
              <span key={portraitIndex}>{portraits[portraitIndex].message}</span>
            </span>
          </button>
          <button
            type="button"
            className={styles.control}
            data-sound={sound}
            aria-label={sound ? "Disable sound effects" : "Enable sound effects"}
            aria-pressed={sound}
            title={sound ? "Disable sound effects" : "Enable sound effects"}
            onClick={toggleSound}
          >
            {sound ? (
              <Volume2 size={16} aria-hidden="true" />
            ) : (
              <VolumeX size={16} aria-hidden="true" />
            )}
          </button>
        </div>
        <a className={`${styles.hire} ${caveat.className}`} href={socialLinks.email}>
          <span className={styles.hireLabel}>HIRE ME</span>
          <span className={styles.hireArrow} aria-hidden="true" />
        </a>
        <span className="sr-only" aria-live="polite">
          Portrait {portraitIndex + 1} of {portraits.length}
        </span>
      </div>
    </div>
  );
}
