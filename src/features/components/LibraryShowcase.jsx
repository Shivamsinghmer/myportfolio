'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { FolderOpen, House, Mail, UserRound } from 'lucide-react';
import { RimButton } from '@/components/ui/rim-button';
import linkedin from '@/assets/linkedin.png';
import ComponentPlayground from './ComponentPlayground';
import { sampleActivity } from './sample-activity';

const ProjectCard = dynamic(() => import('./KnorvexDemo'));
const ProfileSwitcher = dynamic(() => import('@/components/ui/PortfolioProfileSwitcher'));
const MagneticDock = dynamic(() => import('@/components/ui/magnetic-dock').then((module) => module.MagneticDock));
const Timeline = dynamic(() => import('@/components/ui/TimelineAccordion'));
const Dither = dynamic(() => import('@/vendor/akoder/components/landing/hero-fluid-dither').then((module) => module.HeroFluidDither));
const Earth = dynamic(() => import('@/vendor/akoder/components/landing/footer-earth').then((module) => module.FooterEarth));
const Stats = dynamic(() => import('@/components/ui/GitHubStats'));
const HoverButton = dynamic(() => import('@/components/ui/HoverPreviewButton'));

const timeline = [
    { id: 'studio', title: 'Design studio', subtitle: 'Frontend engineer', date: '2025 – Present', description: 'Build and maintain reusable interfaces for client projects.', skills: 'React • Tailwind CSS' },
    { id: 'independent', title: 'Independent projects', subtitle: 'Full stack developer', date: '2024 – 2025', description: 'Turn early product ideas into working prototypes.' },
];
const dock = [
    { id: 'home', label: 'Home', Icon: House },
    { id: 'work', label: 'Projects', Icon: FolderOpen },
    { id: 'profile', label: 'Profile', Icon: UserRound },
    { id: 'contact', label: 'Contact', Icon: Mail },
];
function DockDemo({ compact }) {
    const [active, setActive] = useState('home');
    return (
        <div className={compact ? 'grid min-h-29 place-items-center gap-2 pt-5' : 'grid min-h-40 place-items-center gap-5 pt-8'}>
            <p className="text-sm text-muted-foreground" role="status">{dock.find(({ id }) => id === active).label}</p>
            <MagneticDock iconSize={compact ? 36 : 56} items={dock.map(({ id, label, Icon }) => ({ id, label, icon: <Icon aria-hidden="true" />, isActive: id === active, onClick: () => setActive(id) }))} />
        </div>
    );
}

function ButtonDemo() {
    const [activated, setActivated] = useState(false);
    return (
        <div className="flex min-h-32 flex-wrap items-center justify-center gap-3">
            <RimButton withArrow onClick={() => setActivated(true)}>See all projects</RimButton>
            <RimButton white onClick={() => setActivated(false)}>Reset</RimButton>
            <p role="status" className="w-full text-center text-xs text-muted-foreground">{activated ? 'Button pressed' : ' '}</p>
        </div>
    );
}

const demos = {
    'profile-switcher': () => <div className="grid min-h-36 place-items-center"><ProfileSwitcher /></div>,
    'project-card': ProjectCard,
    'magnetic-dock': DockDemo,
    'timeline-dropdown': () => <Timeline entries={timeline} />,
    'dither-background': ({ compact }) => (
        <div className={`relative overflow-hidden rounded-xl bg-zinc-950 ${compact ? 'h-32' : 'h-48'}`}>
            <Dither className="absolute inset-0 size-full" />
            <span className="absolute inset-x-0 bottom-5 text-center font-instrument text-3xl italic text-white">Dither background</span>
        </div>
    ),
    'github-stats': ({ compact }) => <Stats activity={sampleActivity} label="Sample GitHub contributions" compact={compact} />,
    'dither-globe': ({ compact }) => (
        <div className={`relative overflow-hidden rounded-xl bg-zinc-950 ${compact ? 'h-32' : 'h-44 sm:h-56'}`}>
            <Earth pixelSize={3} />
        </div>
    ),
    'hover-button': ({ compact }) => (
        <div className={`grid content-end justify-items-start gap-3 px-4 pb-2 ${compact ? 'min-h-32 [&_img]:h-13' : 'min-h-52 sm:justify-items-center sm:px-0'}`}>
            {!compact && <p className="text-xs text-muted-foreground">Hover or focus to preview the destination.</p>}
            <HoverButton href="https://linkedin.com/in/shivam-singh-mer02112006" image={linkedin.src} label="LinkedIn" external />
        </div>
    ),
    'rim-button': ButtonDemo,
};

export function ComponentDemo({ slug, compact = false }) {
    const Demo = demos[slug];
    return <Demo compact={compact} />;
}

export default function LibraryShowcase({ slug, sources }) {
    return (
        <ComponentPlayground sources={sources}>
            <ComponentDemo slug={slug} />
        </ComponentPlayground>
    );
}
