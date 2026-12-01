"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useSensoryUI } from "../../../../components/ui/sensory-ui/config/provider";
import styles from "./hero.module.css";

const roleTransition = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

export function RoleLine({ primary, roles, entranceReady }: { primary: string; roles: string[]; entranceReady: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const inView = useInView(heading);
  const reduceMotion = useReducedMotion();
  const { playSound } = useSensoryUI();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!entranceReady || reduceMotion || paused || !inView || roles.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % roles.length), 3200);
    return () => window.clearInterval(timer);
  }, [entranceReady, inView, paused, reduceMotion, roles.length]);

  const role = roles[reduceMotion ? 0 : index] ?? roles[0];

  return (
    <div className={styles.roleLine}>
      <h1 ref={heading} className={styles.primaryRole}>
        <span className={styles.roleJoiner}>I’m a </span>
        <span className={styles.roleFrame}>{primary}</span>
        {roles[0] && <span className="sr-only"> and {roles[0]}</span>}
      </h1>
      {role && (
        <div className={styles.secondaryRole}>
          <span className={styles.roleJoiner} aria-hidden="true">&amp;</span>
          <button
            type="button"
            className={styles.roleButton}
            aria-label="Pause rotating titles"
            aria-pressed={paused}
            title={paused ? "Resume rotating titles" : "Pause rotating titles"}
            disabled={Boolean(reduceMotion) || roles.length < 2}
            onClick={() => {
              void playSound("interaction.toggle");
              setPaused((current) => !current);
            }}
          >
            <span className={styles.roleTrack} aria-hidden="true">
              {roles.map((title) => (
                <span key={title} className={styles.roleMeasure}>{title}</span>
              ))}
              <AnimatePresence initial={false}>
                <motion.span
                  key={role}
                  className={styles.roleWord}
                  initial={{ opacity: 0, y: "42%", filter: "blur(6px)", scaleX: 0.96 }}
                  animate={{ opacity: 1, y: "0%", filter: "blur(0px)", scaleX: 1 }}
                  exit={{ opacity: 0, y: "-42%", filter: "blur(6px)", scaleX: 1.04 }}
                  transition={reduceMotion ? { duration: 0 } : roleTransition}
                >
                  {role}
                </motion.span>
              </AnimatePresence>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
