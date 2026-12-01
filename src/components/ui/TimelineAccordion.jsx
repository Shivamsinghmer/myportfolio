'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCurtainReady } from '../layout/CurtainReady';
import { useSensoryUI } from './sensory-ui/config/provider';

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
                        className="group/row relative min-w-0 rounded-[14px] transition-colors duration-[160ms] ease-out before:pointer-events-none before:absolute before:top-[25px] before:-left-[17px] before:size-[9px] before:rounded-full before:bg-muted-foreground before:opacity-45 before:transition-[opacity,background-color] before:duration-[160ms] before:ease-out hover:bg-muted data-[open=true]:bg-muted data-[open=true]:before:bg-foreground data-[open=true]:before:opacity-100 sm:before:-left-[29px] motion-reduce:transition-none motion-reduce:before:transition-none"
                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                        whileInView={entranceReady ? { opacity: 1, y: 0 } : undefined}
                        transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                        viewport={{ once: true, amount: 0.15 }}
                    >
                        <h3>
                            <button
                                type="button"
                                className="grid min-h-12 w-full cursor-pointer touch-manipulation grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 rounded-[inherit] p-3 text-left text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground sm:px-4"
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
                                <ChevronDown size={17} className="text-muted-foreground transition-transform duration-[240ms] ease-[cubic-bezier(.45,0,.1,1)] group-data-[open=true]/row:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                            </button>
                        </h3>
                        <div id={panelId} aria-hidden={!open} className="invisible grid min-w-0 grid-rows-[0fr] opacity-0 [transition:grid-template-rows_300ms_cubic-bezier(.45,0,.1,1),opacity_170ms_ease-out,visibility_0s_linear_300ms] group-data-[open=true]/row:visible group-data-[open=true]/row:grid-rows-[1fr] group-data-[open=true]/row:opacity-100 group-data-[open=true]/row:[transition-delay:0s,45ms,0s] motion-reduce:transition-none">
                            <div className="min-h-0 min-w-0 overflow-hidden">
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
