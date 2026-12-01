'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Volume2, VolumeX, Zap } from 'lucide-react';
const styles = `
.profile-switcher {
  display: flex; align-items: flex-end;
  gap: 8px;
}

.profile-banner-portrait-crop {
  position: absolute; inset: 0; overflow: hidden; isolation: isolate;
  border-radius: inherit;
  background: var(--background, Canvas);
}

.profile-banner-profile-image {
  object-fit: cover;
}

.profile-banner-profile-image[data-active] {
  opacity: 0;
}

.profile-banner-profile-image[data-active="true"] {
  opacity: 1;
}

.profile-banner-glitch-layer {
  position: absolute; inset: 0; pointer-events: none; overflow: hidden;
  border-radius: inherit;
  mix-blend-mode: screen;
}

.profile-banner-electric-rim {
  position: absolute; inset: 0; pointer-events: none;
  border-radius: inherit;
  border: 3px solid white;
}

.profile-banner-controls {
  display: flex; align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.profile-banner-control {
  display: inline-flex;
  width: 40px;
  height: 40px;
  align-items: center; justify-content: center;
  border: 1px solid var(--border, #8885);
  border-radius: 50%;
  background: var(--background, Canvas);
  color: var(--muted-foreground, CanvasText);
  cursor: pointer;
  transition: color 180ms ease, border-color 180ms ease, transform 180ms ease;
}

.profile-banner-control:hover {
  transform: translateY(-1px);
  color: var(--foreground, CanvasText);
}

.profile-banner-avatar-control {
  position: relative;
}

.profile-banner-avatar-message {
  position: absolute;
  z-index: 1;
  left: 0;
  bottom: calc(100% + 8px);
  padding: 4px 8px;
  border: 1px solid var(--border, #8885);
  border-radius: 11px;
  background: var(--background, Canvas);
  color: var(--foreground, CanvasText);
  box-shadow: 0 4px 12px rgb(0 0 0 / 14%);
  font-size: 11px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap; pointer-events: none;
}

.profile-banner-avatar-message::after {
  position: absolute;
  left: 15px;
  bottom: -4px;
  width: 7px;
  height: 7px;
  border-right: 1px solid var(--border, #8885);
  border-bottom: 1px solid var(--border, #8885);
  background: var(--background, Canvas);
  transform: rotate(45deg);
  content: "";
}

.profile-banner-control[data-sound="true"] {
  border-color: color-mix(in oklab, #38bdf8 55%, var(--border, #8885));
  color: #38bdf8;
}

.profile-switcher .profile-banner-control:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.profile-switcher .profile-banner-control:disabled { cursor: default; opacity: .5; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .profile-banner-glitch-layer, .profile-banner-electric-rim { display: none; }
  .profile-banner-control { transition: none; }
}
`;

const glitchLayers = [[-6, 6, -3, 0], [6, -6, 3, 0]];
const glitchTransition = { duration: 0.3 };

export default function ProfileSwitcher({ portraits = [], profileAlt = 'Profile portrait', className = '', soundSrc, soundControls }) {
    const [portraitIndex, setPortraitIndex] = useState(0);
    const [glitching, setGlitching] = useState(false);
    const [localSound, setLocalSound] = useState(true);
    const sound = soundControls?.enabled ?? localSound;
    const audio = useRef(null);
    const reduceMotion = useReducedMotion();
    const id = useId();
    const swapTimer = useRef(null);
    const endTimer = useRef(null);

    useEffect(() => () => {
        if (swapTimer.current !== null) window.clearTimeout(swapTimer.current);
        if (endTimer.current !== null) window.clearTimeout(endTimer.current);
    }, []);

    function switchPortrait() {
        if (endTimer.current !== null) return;

        if (sound && soundControls) {
            void soundControls.play();
        } else if (sound && audio.current) {
            audio.current.currentTime = 0;
            void audio.current.play().catch(() => {});
        }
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
        if (soundControls) {
            soundControls.setEnabled(!sound);
        } else {
            if (sound) audio.current?.pause();
            setLocalSound(!sound);
        }
    }

    const portraitId = `${id}-portrait`;
    const messageId = `${id}-message`;
    const activeIndex = portraitIndex % portraits.length;

    if (!portraits.length) return null;

    return (
        <div className={`profile-switcher ${className}`.trim()}>
            <style href="profile-switcher-styles" precedence="default">{styles}</style>
            {soundSrc && !soundControls && <audio ref={audio} src={soundSrc} preload="none" />}
            <div className="profile-banner-profile relative isolate aspect-square w-[var(--profile-portrait-size,76px)] flex-none rounded-full border-[3px] border-[var(--background,#fff)] shadow-[0_2px_14px_#0005] sm:w-[var(--profile-portrait-size,104px)]" id={portraitId}>
                <div className="profile-banner-portrait-crop">
                    {portraits.map(({ src, alt }, index) => (
                        <Image
                            key={src}
                            src={src}
                            alt={index === activeIndex ? (alt ?? profileAlt) : ''}
                            aria-hidden={index !== activeIndex}
                            fill
                            unoptimized
                            loading="eager"
                            fetchPriority={index === 0 ? 'high' : 'low'}
                            className="profile-banner-profile-image"
                            data-active={index === activeIndex}
                        />
                    ))}
                </div>
                <AnimatePresence>
                    {glitching && glitchLayers.map((offsets, layerIndex) => (
                        <motion.div
                            key={layerIndex}
                            className="profile-banner-glitch-layer"
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1, x: offsets }}
                            exit={{ opacity: 0 }}
                            transition={glitchTransition}
                        >
                            <Image src={portraits[activeIndex].src} alt="" fill unoptimized className="object-cover" />
                        </motion.div>
                    ))}
                    {glitching && (
                        <motion.span
                            key="rim"
                            className="profile-banner-electric-rim"
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, 1, 0], rotate: [0, 1, -1, 0] }}
                            transition={glitchTransition}
                        />
                    )}
                </AnimatePresence>
            </div>
            <div className="profile-banner-controls">
                <button
                    type="button"
                    className="profile-banner-control profile-banner-avatar-control"
                    aria-label="Switch avatar"
                    aria-controls={portraitId}
                    disabled={portraits.length < 2}
                    aria-describedby={portraits[activeIndex].message ? messageId : undefined}
                    onPointerEnter={(event) => {
                        if (event.pointerType === 'mouse') soundControls?.prepare?.();
                    }}
                    onPointerDown={soundControls?.prepare}
                    onFocus={soundControls?.prepare}
                    onClick={switchPortrait}
                >
                    <Zap size={16} aria-hidden="true" />
                    {portraits[activeIndex].message && <span id={messageId} className="profile-banner-avatar-message">
                        <motion.span key={activeIndex} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="block">{portraits[activeIndex].message}</motion.span>
                    </span>}
                </button>
                {(soundSrc || soundControls) && <button
                    type="button"
                    className="profile-banner-control"
                    data-sound={sound}
                    aria-label={sound ? 'Disable sound effects' : 'Enable sound effects'}
                    aria-pressed={sound}
                    title={sound ? 'Disable sound effects' : 'Enable sound effects'}
                    onClick={toggleSound}
                >
                    {sound ? (
                        <Volume2 size={16} aria-hidden="true" />
                    ) : (
                        <VolumeX size={16} aria-hidden="true" />
                    )}
                </button>}
            </div>
            <span className="sr-only" aria-live="polite">
                Portrait {activeIndex + 1} of {portraits.length}
            </span>
        </div>
    );
}
