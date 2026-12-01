'use client';

import { motion } from 'motion/react';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import { AboutMascots } from '../../vendor/akoder/components/landing/about-mascots';
import TimelineAccordion from '../../components/ui/TimelineAccordion';
import { studies } from '@/data/education';

const entries = studies.map(({ school, course, ...details }) => ({
    ...details,
    title: school,
    subtitle: course,
}));

export default function Education() {
    const entranceReady = useCurtainReady();
    return (
        <section className="mx-auto max-w-4xl" aria-labelledby="education-heading">
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={entranceReady ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mb-6 flex items-end justify-between gap-3 border-b border-black/5 pb-5 sm:mb-8 sm:pb-6 dark:border-white/5"
            >
                <h2 id="education-heading" className="font-instrument text-4xl font-normal italic tracking-tight text-gray-900 md:text-5xl dark:text-white">
                    Education
                </h2>
                <AboutMascots side="right" />
            </motion.div>
            <TimelineAccordion entries={entries} />
        </section>
    );
}
