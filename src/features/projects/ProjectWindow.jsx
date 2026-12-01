'use client';

import Image from 'next/image';
import { Window } from '../../components/ui/stageshow/window';
import './project-window.css';

export default function ProjectWindow({ project, preload = false }) {
    const address = project.live ? new URL(project.live).hostname : undefined;

    return (
        <Window
            className="project-window"
            url={address}
            title={address ? undefined : project.title}
            urlShape="pill"
            lights="grey"
        >
            <div className="project-window__preview">
                {project.img ? (
                    <Image
                        src={project.img}
                        alt={`${project.title} screenshot`}
                        fill
                        preload={preload}
                        sizes="(max-width: 767px) calc(100vw - 64px), (max-width: 1000px) calc(50vw - 60px), 440px"
                    />
                ) : (
                    <span>{project.title}</span>
                )}
            </div>
        </Window>
    );
}
