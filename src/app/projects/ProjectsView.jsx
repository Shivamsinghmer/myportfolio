'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RimLink } from '../../components/ui/rim-button';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import ProjectCard from '../../components/features/projects/ProjectCard';
import { projectFragment } from '../../lib/site-metadata';

export default function ProjectsView({ projects }) {
    const entranceReady = useCurtainReady();
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
        }
    };

    return (
        <main className="pt-5">
            <div className="max-w-4xl mx-auto px-6">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-24 border-b border-black/5 dark:border-white/5 pb-10">
                    <div className="space-y-4 max-w-2xl">
                        <Link
                            href="/"
                            className="group inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors text-sm font-medium mb-4"
                        >
                            <span className="p-1 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700 transition-colors">
                                <ArrowLeft size={14} />
                            </span>
                            Back to Home
                        </Link>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={entranceReady ? { opacity: 1, y: 0 } : undefined}
                            transition={{ duration: 0.7 }}
                        >
                            <h1 className="text-5xl md:text-7xl font-instrument italic font-normal text-zinc-900 dark:text-white tracking-tight leading-[1.1]">
                                All <span className="font-inter not-italic font-bold text-zinc-500 dark:text-zinc-400">Projects</span>
                            </h1>
                        </motion.div>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={entranceReady ? { opacity: 1, y: 0 } : undefined}
                            transition={{ delay: 0.1, duration: 0.7 }}
                            className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed font-light"
                        >
                            Web apps I’ve shipped, ideas I’ve tested, and the side projects I keep coming back to.
                        </motion.p>
                    </div>
                </div>

                {/* Projects Grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate={entranceReady ? 'visible' : 'hidden'}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-x-8 gap-y-16 md:gap-y-24"
                >
                    {projects.map((project, index) => (
                        <motion.div key={project.id} id={projectFragment(project.id)} variants={itemVariants}>
                            <ProjectCard project={project} index={index} />
                        </motion.div>
                    ))}
                </motion.div>

                {/* See More Projects Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={entranceReady ? { opacity: 1, y: 0 } : undefined}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    className="mt-16 flex justify-center pb-(--section-block-padding)"
                >
                    <RimLink
                        href="https://github.com/Shivamsinghmer?tab=repositories"
                        target="_blank"
                        rel="noopener noreferrer"
                        withArrow
                    >
                        More on GitHub
                    </RimLink>
                </motion.div>

            </div>
        </main>
    );
}
