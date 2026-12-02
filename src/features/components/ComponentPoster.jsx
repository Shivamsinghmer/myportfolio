import Image from 'next/image';
import { ArrowUpRight, ChevronDown, FolderOpen, House, Mail, UserRound } from 'lucide-react';
import knorvex from '@/assets/knorvex.png';
import linkedin from '@/assets/linkedin.png';

const chartLevels = ['bg-[#253139]', 'bg-[#0e4429]', 'bg-[#006d32]', 'bg-[#26a641]', 'bg-[#39d353]'];

export default function ComponentPoster({ slug, poster }) {
    switch (slug) {
        case 'project-card':
            return <Image src={knorvex} alt="" sizes="(max-width: 520px) 90vw, 420px" className="h-36 w-full object-cover object-top" />;
        case 'magnetic-dock':
            return (
                <div className="flex gap-2 rounded-2xl border border-zinc-200 bg-zinc-100 p-2 text-zinc-700 dark:border-white/20 dark:bg-white/8 dark:text-zinc-100">
                    {[House, FolderOpen, UserRound, Mail].map((Icon, index) => (
                        <span key={index} className={`grid size-9 place-items-center rounded-lg border border-zinc-200 bg-linear-to-b from-white to-zinc-100 dark:border-white/12 dark:from-white/18 dark:to-black/40 ${index === 1 ? 'text-violet-700 dark:text-violet-200' : ''}`}><Icon size={16} /></span>
                    ))}
                </div>
            );
        case 'timeline-dropdown':
            return (
                <div className="grid w-3/4 max-w-56 gap-3 border-l border-zinc-600 pl-3">
                    {['w-24', 'w-32', 'w-20'].map((width) => (
                        <div key={width} className="relative flex items-center justify-between gap-3 text-zinc-400 before:absolute before:-left-[16px] before:size-1.5 before:rounded-full before:bg-zinc-500">
                            <span className={`h-2 rounded-full bg-zinc-600 ${width}`} /><ChevronDown size={12} />
                        </div>
                    ))}
                </div>
            );
        case 'dither-background':
        case 'dither-globe':
            return <div className={`absolute inset-0 [background-size:6px_6px] ${slug === 'dither-globe' ? 'bg-[radial-gradient(circle,#9ddfff_27%,transparent_29%)] [mask-image:radial-gradient(ellipse_57%_100%_at_50%_114%,black_40%,transparent_98%)]' : 'bg-[radial-gradient(circle,#ed9067_27%,transparent_29%)] [mask-image:radial-gradient(ellipse_70%_85%_at_38%_8%,black_30%,transparent_90%)]'}`} />;
        case 'github-stats':
            return (
                <div className="grid grid-flow-col grid-rows-5 gap-0.5 rounded-xl border border-zinc-200 bg-white p-3 dark:border-white/12 dark:bg-black/30">
                    {Array.from({ length: 145 }, (_, index) => <span key={index} className={`size-1.5 rounded-[1px] ${chartLevels[(index * 7 + Math.floor(index / 11)) % 5]}`} />)}
                </div>
            );
        case 'hover-button':
            return (
                <div className="grid justify-items-center gap-2">
                    <Image src={linkedin} alt="" sizes="130px" className="h-16 w-32 rounded-md border border-white/15 object-cover object-top" />
                    <span className="rounded-md border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-900 dark:border-white/20 dark:bg-white/8 dark:text-white">LinkedIn</span>
                </div>
            );
        case 'rim-button':
            return <div className="dh-rim-button pointer-events-none">See all projects <ArrowUpRight size={14} /></div>;
        default:
            return <span>{poster}</span>;
    }
}
