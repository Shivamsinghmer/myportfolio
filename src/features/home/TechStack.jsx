'use client';

import { useRef } from 'react';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import { motion, useInView } from 'framer-motion';
import { techStack } from '@/data/tech-stack';
import { AboutMascots } from '../../vendor/akoder/components/landing/about-mascots';
import './tech-stack.css';

function LogoRow({ items, reverse = false }) {
    const entranceReady = useCurtainReady();
    const row = useRef(null);
    const inView = useInView(row);

    return (
        <div className="tech-logo-row" ref={row} data-running={entranceReady && inView} data-reverse={reverse || undefined}>
            <div className="tech-logo-track">
                {[false, true].map((duplicate) => (
                    <ul className="tech-logo-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                        {items.map(({ name, url, icon, invertDark }) => (
                            <li key={name}>
                                <a href={url} target="_blank" rel="noopener noreferrer" tabIndex={duplicate ? -1 : undefined}>
                                    <img
                                        src={icon}
                                        alt=""
                                        width={36}
                                        height={36}
                                        loading="lazy"
                                        decoding="async"
                                        className={invertDark ? 'dark:invert' : undefined}
                                    />
                                    <span>{name}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                ))}
            </div>
        </div>
    );
}

const midpoint = Math.ceil(techStack.length / 2);

export default function TechStack() {
    const entranceReady = useCurtainReady();
    return (
        <section className="w-full" aria-labelledby="tech-stack-heading">
            <div className="mx-auto mb-8 max-w-6xl px-2">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={entranceReady ? { opacity: 1, y: 0 } : undefined}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-end justify-between gap-3 border-b border-black/5 pb-6 dark:border-white/5"
                >
                    <div className="space-y-1">
                        <h2 id="tech-stack-heading" className="font-instrument text-4xl font-normal italic tracking-tight text-gray-900 md:text-5xl dark:text-white">
                            What I <span className="font-inter text-3xl font-light not-italic text-gray-400 md:text-4xl dark:text-zinc-500">build with</span>
                        </h2>
                    </div>
                    <AboutMascots side="left" />
                </motion.div>
            </div>

            <div className="tech-logo-rows">
                <LogoRow items={techStack.slice(0, midpoint)} />
                <LogoRow items={techStack.slice(midpoint)} reverse />
            </div>
        </section>
    );
}
