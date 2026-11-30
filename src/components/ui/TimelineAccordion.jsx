'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCurtainReady } from '../layout/CurtainReady';
import { useSensoryUI } from './sensory-ui/config/provider';
import styles from './timeline-accordion.module.css';

const timeline = 'ml-1 flex flex-col gap-3 border-l border-(--frame-line) pl-3 sm:ml-4 sm:gap-5 sm:pl-6';
const metaText = 'text-[13px] font-medium text-gray-700 dark:text-zinc-200';
const smallText = 'font-mono text-[11px] text-gray-500 dark:text-zinc-400';

export default function TimelineAccordion({ entries }) {
    const accordionId = useId();
    const [openIndex, setOpenIndex] = useState(null);
    const entranceReady = useCurtainReady();
    const reduceMotion = useReducedMotion();
    const { playSound } = useSensoryUI();

    return (
        <div className={timeline}>
            {entries.map(({ title, subtitle, date, grade, description, skills }, index) => {
                const open = openIndex === index;
                const panelId = `${accordionId}-panel-${index}`;
                const titleId = `${accordionId}-title-${index}`;

                return (
                    <motion.div
                        key={title}
                        data-timeline-row=""
                        data-open={open}
                        className={styles.row}
                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                        whileInView={entranceReady ? { opacity: 1, y: 0 } : undefined}
                        transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                        viewport={{ once: true, amount: 0.15 }}
                    >
                        <h3>
                            <button
                                type="button"
                                className={styles.trigger}
                                aria-labelledby={titleId}
                                aria-expanded={open}
                                aria-controls={panelId}
                                onClick={() => {
                                    void playSound(open ? 'overlay.collapse' : 'overlay.expand');
                                    setOpenIndex(open ? null : index);
                                }}
                            >
                                <span className="grid min-w-0 gap-2">
                                    <span id={titleId} className="font-instrument text-2xl italic leading-tight sm:text-3xl">
                                        {title}
                                    </span>
                                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                        <span className={metaText}>{subtitle}</span>
                                        <span className={smallText}>{date}</span>
                                        {grade && (
                                            <span className="rounded-full border border-(--frame-line) px-2 py-1 text-xs font-medium">
                                                <span className="sr-only">Result </span>{grade}
                                            </span>
                                        )}
                                    </span>
                                </span>
                                <ChevronDown size={17} className={styles.chevron} aria-hidden="true" />
                            </button>
                        </h3>
                        <div id={panelId} aria-hidden={!open} className={styles.panel}>
                            <div className={styles.panelClip}>
                                <div className="grid gap-3 px-3 pb-4 sm:px-4">
                                    <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                                        {description}
                                    </p>
                                    {skills && (
                                        <ul className="flex flex-wrap gap-2">
                                            {skills.split('•').map((skill) => (
                                                <li key={skill} className="rounded-lg border border-(--frame-line) px-2 py-1 text-xs text-muted-foreground">
                                                    {skill.trim()}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
