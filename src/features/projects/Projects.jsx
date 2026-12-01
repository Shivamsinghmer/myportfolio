'use client';

import { ChevronDown, FolderOpen } from 'lucide-react';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import { motion } from 'motion/react';
import { RimLink } from '../../components/ui/rim-button';
import ProjectCard from './ProjectCard';
import { projects } from '@/data/projects';
import { ShimmeringText } from '../../components/ui/ShimmeringText';

const featuredProjects = projects.slice(0, 4);

export default function Projects() {
    const entranceReady = useCurtainReady();
    return (
        <section className="relative overflow-hidden" aria-labelledby="featured-work">
            <div className="relative z-10 mx-auto max-w-6xl px-2">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={entranceReady ? { opacity: 1, y: 0 } : undefined}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-8 border-b border-dashed border-(--frame-line) pb-5"
                >
                    <h2 className="frame-heading" id="featured-work">
                        <FolderOpen size={22} aria-hidden="true" /> Selected projects
                    </h2>
                </motion.div>

                <details className="featured-projects" open>
                    <summary>Project previews <ChevronDown size={15} aria-hidden="true" /></summary>
                    <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
                        {featuredProjects.map((project, index) => (
                            <ProjectCard key={project.id} project={project} index={index} />
                        ))}
                    </div>
                </details>

                <div className="mt-12 flex justify-center">
                    <RimLink href="/projects" withArrow>See all projects</RimLink>
                </div>
            </div>

            <div className="pointer-events-none mt-6 select-none text-center opacity-50">
                <ShimmeringText text="More in the works." className="font-instrument text-[10vw] italic leading-tight tracking-tighter md:text-[4vw]" />
            </div>
        </section>
    );
}
