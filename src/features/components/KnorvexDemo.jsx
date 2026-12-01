'use client';

import ProjectCard from '@/features/projects/ProjectCard';
import { projects } from '@/data/projects';

const knorvex = projects.find(({ id }) => id === 'Knorvex');

export default function KnorvexDemo() {
    return <div className="mx-auto w-full max-w-sm"><ProjectCard project={knorvex} index={0} /></div>;
}
