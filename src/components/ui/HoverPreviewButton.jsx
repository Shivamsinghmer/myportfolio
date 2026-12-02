import { ArrowUpRight } from 'lucide-react';
import { RimButton } from './rim-button';

export default function HoverPreviewButton({ href, label, image, icon, external = false, centered = false }) {
    return (
        <span className="group/preview relative inline-block">
            {image && (
                <span aria-hidden="true" className={`pointer-events-none invisible absolute bottom-full z-10 mb-2 w-56 max-w-[calc(100vw-3rem)] overflow-hidden rounded-xl border border-zinc-200 bg-white opacity-0 shadow-xl dark:border-zinc-700 dark:bg-zinc-900 group-focus-within/preview:visible group-focus-within/preview:opacity-100 group-hover/preview:visible group-hover/preview:opacity-100 motion-safe:translate-y-1 motion-safe:transition-[translate,opacity] motion-safe:group-focus-within/preview:translate-y-0 motion-safe:group-hover/preview:translate-y-0 ${centered ? 'left-1/2 -translate-x-1/2' : 'left-0'}`}>
                    <img src={image} alt="" loading="lazy" className="block h-auto w-full" />
                    <span className="flex items-center justify-between px-3 py-2 text-xs font-medium text-zinc-900 dark:bg-zinc-950/90 dark:text-white">{label}<ArrowUpRight size={14} /></span>
                </span>
            )}
            <RimButton as="a" white href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
                {icon}{label}
            </RimButton>
        </span>
    );
}
