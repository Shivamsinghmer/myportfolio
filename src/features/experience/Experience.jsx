'use client';

import { motion } from 'motion/react';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import TimelineAccordion from '../../components/ui/TimelineAccordion';
import { roles } from '@/data/experience';

const entries = roles.map(({ company, role, ...details }) => ({
    ...details,
    title: company,
    subtitle: role,
}));

export default function Experience() {
    const entranceReady = useCurtainReady();
    return (
        <section className="mx-auto max-w-4xl" aria-labelledby="experience-heading">
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={entranceReady ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mb-6 border-b border-black/5 pb-5 sm:mb-8 sm:pb-6 dark:border-white/5"
            >
                <h2 id="experience-heading" className="font-instrument text-4xl font-normal italic tracking-tight text-gray-900 md:text-5xl dark:text-white">
                    Where I’ve <span className="font-inter text-3xl font-light not-italic text-gray-500 md:text-4xl dark:text-zinc-400">worked</span>
                </h2>
            </motion.div>
            <TimelineAccordion entries={entries} />
        </section>
    );
}
