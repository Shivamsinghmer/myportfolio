'use client';

import { motion } from 'motion/react';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import Image from 'next/image';
import { Github, ArrowUpRight } from 'lucide-react';
import { techStack } from '@/data/tech-stack';
import { RimButton } from '../../components/ui/rim-button';
import ProjectWindow from './ProjectWindow';

const hoverBackgrounds = ['blue-ripples', 'orange-weave', 'color-clouds', 'red-fabric'];

const ProjectCard = ({ project, index = 0 }) => {
    const entranceReady = useCurtainReady();
    const background = hoverBackgrounds[index % hoverBackgrounds.length];
    const stackItems = project.stack.map(techName => {
        return techStack.find(t => t.name.toLowerCase() === techName.toLowerCase()) || { name: techName, icon: null };
    });

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={entranceReady ? { opacity: 1, scale: 1 } : undefined}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="project-card group relative flex flex-col"
        >
            <div
                className="project-card-preview"
                style={{
                    '--preview-background': `url("/project-hover/${background}.webp")`,
                    '--preview-background-scale': background === 'color-clouds' ? 1.26 : 1,
                }}
            >
                <ProjectWindow project={project} />
            </div>

            {/* Content Area - Premium Minimalist */}
            <div className="pt-8 px-2 space-y-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                        <h3 className="text-2xl md:text-3xl font-instrument italic text-zinc-900 dark:text-zinc-100 tracking-tight leading-none">
                            {project.title}
                        </h3>
                        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
                            {project.role}
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        {project.github && (
                            <RimButton
                                as="a"
                                white
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="dh-rim-button--icon"
                                aria-label="GitHub"
                            >
                                <Github size={16} strokeWidth={1.5} />
                            </RimButton>
                        )}
                        {project.live && (
                            <RimButton
                                as="a"
                                href={project.live}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="dh-rim-button--icon"
                                aria-label="Live Demo"
                            >
                                <ArrowUpRight size={16} strokeWidth={2.5} />
                            </RimButton>
                        )}
                    </div>
                </div>

                <p className="font-inter text-sm font-light leading-relaxed text-zinc-500 sm:line-clamp-2 dark:text-zinc-400">
                    {project.description}
                </p>

                {/* Expanding Tech Stack - Overlapping Design */}
                <div className="flex items-center mt-3 pl-2">
                    <div className="flex flex-wrap gap-y-1 -space-x-2 transition-all duration-300 sm:hover:space-x-1">
                        {stackItems.map((tech, i) => (
                            <TechCircle key={i} tech={tech} index={i} total={stackItems.length} />
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

// Clean Circular Stack Item
const TechCircle = ({ tech, index, total }) => {
    // Determine tooltip position alignment
    let tooltipPosClass = "left-1/2 -translate-x-1/2";
    let arrowPosClass = "left-1/2 -translate-x-1/2";

    if (index === 0) {
        // First item: Align Left
        tooltipPosClass = "left-0 translate-x-0";
        arrowPosClass = "left-4 -translate-x-1/2";
    } else if (index === total - 1) {
        // Last item: Align Right
        tooltipPosClass = "right-0 translate-x-0 left-auto";
        arrowPosClass = "right-4 translate-x-1/2"; // approximate arrow position
    }

    return (
        <div className="group/tech relative flex items-center justify-center w-9 h-9 rounded-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:z-20 transition-all duration-300 hover:scale-110 cursor-help shadow-xs">
            {tech.icon ? (
                <>
                    <img
                        src={typeof tech.icon === 'string' ? tech.icon : tech.icon.src}
                        alt={tech.name}
                        className={`w-5 h-5 object-contain ${tech.darkIcon ? 'dark:hidden' : (tech.invertDark ? 'dark:invert' : '')} opacity-80 group-hover/tech:opacity-100`}
                    />
                    {tech.darkIcon && (
                        <img
                            src={tech.darkIcon}
                            alt={tech.name}
                            className="w-4 h-4 object-contain hidden dark:block opacity-80 group-hover/tech:opacity-100"
                        />
                    )}
                </>
            ) : (
                <div className="w-3 h-3 rounded-full bg-zinc-300 dark:bg-zinc-600" />
            )}

            {/* Tooltip popping up */}
            <div className={`absolute bottom-full mb-2 px-2 py-1 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-900 text-[10px] font-bold rounded opacity-0 group-hover/tech:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-30 ${tooltipPosClass}`}>
                {tech.name}
                {/* Arrow */}
                <div className={`absolute top-full border-4 border-transparent border-t-zinc-900 dark:border-t-zinc-100 ${arrowPosClass}`} />
            </div>
        </div>
    );
};

export default ProjectCard;
