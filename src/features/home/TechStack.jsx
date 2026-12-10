'use client';

import { useEffect, useRef, useState } from 'react';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import { motion, useInView } from 'framer-motion';
import { techStack } from '@/data/tech-stack';
import { AboutMascots } from '../../vendor/akoder/components/landing/about-mascots';

function LogoRow({ items, reverse = false, animate }) {
    const entranceReady = useCurtainReady();
    const row = useRef(null);
    const inView = useInView(row);

    return (
        <div className="tech-logo-row group/row min-w-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] group-has-[a:focus-visible]/logos:overflow-visible group-has-[a:focus-visible]/logos:mask-none motion-reduce:overflow-visible motion-reduce:mask-none" ref={row} data-running={entranceReady && inView} data-reverse={reverse || undefined}>
            <div className="tech-logo-track flex w-max animate-[tech-logo-loop_65s_linear_infinite_paused] group-data-[running=true]/row:[animation-play-state:running] group-data-reverse/row:[animation-direction:reverse] group-hover/row:[animation-play-state:paused]! group-has-[a:focus-visible]/logos:w-full group-has-[a:focus-visible]/logos:animate-none motion-reduce:w-full motion-reduce:animate-none">
                {(animate ? [false, true] : [false]).map((duplicate) => (
                    <ul className="flex flex-none gap-(--logo-gap) py-[7px] pe-(--logo-gap) group-has-[a:focus-visible]/logos:flex-auto group-has-[a:focus-visible]/logos:flex-wrap group-has-[a:focus-visible]/logos:pe-0 group-has-[a:focus-visible]/logos:aria-hidden:hidden motion-reduce:flex-auto motion-reduce:flex-wrap motion-reduce:pe-0 motion-reduce:aria-hidden:hidden" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                        {items.map(({ name, url, icon, invertDark }) => (
                            <li key={name} className="w-20">
                                <a href={url} target="_blank" rel="noopener noreferrer" tabIndex={duplicate ? -1 : undefined} className="grid justify-items-center gap-[7px] rounded-lg px-[3px] py-2 text-center text-[11px]/[1.25] text-muted-foreground hover:bg-muted hover:text-foreground">
                                    <img
                                        src={icon}
                                        alt=""
                                        width={36}
                                        height={36}
                                        loading="lazy"
                                        decoding="async"
                                        className={`size-9 object-contain ${invertDark ? 'dark:invert' : ''}`}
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
    const [animate, setAnimate] = useState(false);
    useEffect(() => setAnimate(true), []);
    return (
        <section className="w-full" aria-labelledby="tech-stack-heading">
            <div className="mx-auto mb-8 max-w-6xl px-2">
                <motion.div
                    data-content-entrance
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

            <div className="group/logos grid min-w-0 gap-2 [--logo-gap:clamp(10px,1.8vw,23px)]">
                <LogoRow items={techStack.slice(0, midpoint)} animate={animate} />
                <LogoRow items={techStack.slice(midpoint)} animate={animate} reverse />
            </div>
        </section>
    );
}
